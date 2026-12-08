/* Hydra screensaver engine. Plain browser JS, no framework, so the site layer and the admin preview share it.

   Each clip is a "quad" MP4 (static/hydra/*.mp4): four 360 px panels in one frame.
     top left: colour   top right: transparency   bottom left: flash map   bottom right: flash halo
   Every frame, a canvas recombines them, so flash brightness, halo and nuclei strength can change live,
   and every browser (Safari included) sees exactly the same thing.

   Footage: Hanson et al. 2024, Scientific Reports, doi:10.1038/s41598-024-55608-2; Dryad, CC0. */

import { CLIP_IDS, normalize } from './settings.js';

const FLASH = [70, 255, 120]; // GCaMP green, brightened
const SIZES = [128, 192, 256, 360]; // internal drawing resolutions; the files are 360 per panel
const TAU = Math.PI * 2;

const CREDIT_HTML =
  '<b style="display:block;margin-bottom:4px">Real neurons from a living <i>Hydra vulgaris</i></b>' +
  'Hanson et al., 2024, <i>Scientific Reports</i> ' +
  '(<a href="https://doi.org/10.1038/s41598-024-55608-2" target="_blank" rel="noopener">doi:10.1038/s41598-024-55608-2</a>); ' +
  'data on Dryad (CC0). The loop plays forward and back.';

export class HydraEngine {
  /**
   * @param {object} o
   * @param {HTMLElement} o.container  positioned element the Hydra live in
   * @param {object} o.settings        see settings.js
   * @param {string} [o.assetBase]     where the quad MP4s are
   * @param {(n:number)=>void} [o.onCount]
   */
  constructor({ container, settings, assetBase = '/hydra/', onCount = () => {}, isDark = () => document.documentElement.getAttribute('data-theme') === 'dark' }) {
    this.isDark = isDark;
    this._dark = null;
    this.box = container;
    this.s = normalize(settings);
    this.base = assetBase;
    this.onCount = onCount;
    this.list = [];
    this.showOn = false;
    this.nextAt = 0;
    this.raf = 0;
    this.last = 0;
    this.pointer = null; // {x,y} in container coordinates
    this.work = {};
    this.dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    this._tick = (t) => this.tick(t);

    this.credit = document.createElement('div');
    this.credit.setAttribute('role', 'dialog');
    this.credit.setAttribute('aria-label', 'Where this Hydra comes from');
    Object.assign(this.credit.style, {
      position: 'absolute', zIndex: '1000', maxWidth: '300px', display: 'none', pointerEvents: 'auto',
      background: 'var(--fr-surface, #fff)', color: 'var(--fr-text, #111)', border: '1px solid var(--fr-border, #ddd)',
      borderRadius: '8px', padding: '12px 14px', font: '13px/1.45 var(--fd-face-text, system-ui, sans-serif)',
      boxShadow: '0 8px 28px rgba(0,0,0,.18)'
    });
    this.credit.innerHTML = CREDIT_HTML;
    this.box.appendChild(this.credit);
  }

  update(settings) {
    this.s = normalize(settings);
    for (const h of this.list) h.dirty = true;
  }

  size() {
    const r = this.box.getBoundingClientRect();
    return { W: r.width, H: r.height };
  }

  /* ---------- show control ---------- */
  start() {
    this.showOn = true;
    this.nextAt = performance.now();
    this.loop();
  }

  /** mode: 'fade' | 'scatter' | 'instant' */
  stop(mode = 'fade') {
    this.showOn = false;
    this.hideCredit();
    if (mode === 'instant') {
      for (const h of this.list) this.remove(h);
      this.list = [];
      this.onCount(0);
      return;
    }
    for (const h of this.list) {
      if (h.hover && mode !== 'scatter') continue;
      h.leaving = true;
      if (mode === 'scatter' && this.pointer) {
        const c = this.center(h);
        let dx = c.x - this.pointer.x, dy = c.y - this.pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = (260 + Math.random() * 180) * this.s.interact.fleeStrength;
        h.ovx += (dx / d) * k;
        h.ovy += (dy / d) * k;
        h.fadeRate = 0.75;
      }
    }
    this.loop();
  }

  pause() {
    for (const h of this.list) h.v.pause();
  }

  resume() {
    for (const h of this.list) h.v.play().catch(() => {});
    this.loop();
  }

  get running() {
    return this.showOn || this.list.length > 0;
  }

  /** pointer position in container coordinates (or null when it leaves) */
  setPointer(x, y) {
    this.pointer = x == null ? null : { x, y };
  }

  destroy() {
    this.stop('instant');
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.credit.remove();
  }

  /* ---------- spawning ---------- */
  pickClip() {
    const on = CLIP_IDS.filter((id) => this.s.clips[id].on && this.s.clips[id].weight > 0);
    if (!on.length) return null;
    const tot = on.reduce((a, id) => a + this.s.clips[id].weight, 0);
    let r = Math.random() * tot;
    for (const id of on) {
      r -= this.s.clips[id].weight;
      if (r <= 0) return id;
    }
    return on[0];
  }

  pickSize(W, H) {
    const { min, maxFrac, bias } = this.s.size;
    const max = Math.max(min + 20, Math.min(W * maxFrac, H * 0.7));
    const u = Math.random();
    let S;
    if (bias === 'small') S = Math.exp(Math.log(min) + u * (Math.log(max) - Math.log(min)));
    else if (bias === 'large') S = min + (max - min) * Math.sqrt(u);
    else S = min + (max - min) * u;
    return { S: Math.round(S), depth: (S - min) / Math.max(1, max - min) };
  }

  spawn() {
    const id = this.pickClip();
    if (!id) return;
    const { W, H } = this.size();
    if (W < 40 || H < 40) return;
    const { S, depth } = this.pickSize(W, H);
    const m = this.s.motion;

    const el = document.createElement('canvas');
    const P = SIZES.find((p) => p >= S * this.dpr) || 360;
    el.width = el.height = P;
    Object.assign(el.style, {
      position: 'absolute', left: '0', top: '0', width: S + 'px', height: S + 'px',
      pointerEvents: 'auto', cursor: 'help', opacity: '0', zIndex: String(10 + Math.round(depth * 100)),
      willChange: 'transform, opacity'
    });
    el.setAttribute('aria-hidden', 'true');

    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    Object.assign(v.style, { position: 'absolute', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none', left: '-10px', top: '-10px' });
    v.src = this.base + id + '.mp4';
    v.playbackRate = 1 + (Math.random() * 2 - 1) * m.rateVar;
    v.addEventListener('loadedmetadata', () => {
      try { v.currentTime = Math.random() * Math.max(0, (v.duration || 8) - 1); } catch (e) {}
    }, { once: true });
    v.play().catch(() => {});

    // path
    const pxPerSec = (14 + 22 * depth) * (0.8 + Math.random() * 0.4);
    const h = {
      id, el, v, S, P, depth, pxPerSec,
      t: 0, alpha: 0, fadeRate: 1 / 1.2, leaving: false, hover: false,
      ox: 0, oy: 0, ovx: 0, ovy: 0, boost: 0, lastTime: -1, dirty: true,
      mirror: m.mirror && Math.random() < 0.5 ? -1 : 1,
      rot: Math.random() * 360,
      vr: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 4) * (1.2 - depth * 0.6),
      bend: (Math.random() - 0.5) * 2 * m.curve * 0.5,
      mode: m.direction
    };
    this.planPath(h, W, H);

    el.addEventListener('pointerenter', () => { h.hover = true; });
    el.addEventListener('pointerleave', () => { h.hover = false; });
    el.addEventListener('click', (ev) => { ev.stopPropagation(); this.showCredit(ev); });

    this.box.appendChild(v);
    this.box.appendChild(el);
    this.list.push(h);
    this.place(h, W, H);
  }

  planPath(h, W, H) {
    const S = h.S, pad = S * 0.15;
    const rx = () => Math.random() * W - S / 2, ry = () => Math.random() * H - S / 2;
    let edge;
    if (h.mode === 'sideways') edge = Math.random() < 0.5 ? 0 : 1;
    else if (h.mode === 'rising') edge = 3;
    else edge = Math.floor(Math.random() * 4);
    let x0, y0, x1, y1;
    if (edge === 0) { x0 = -S - pad; y0 = ry(); x1 = W + pad; y1 = ry(); }
    else if (edge === 1) { x0 = W + pad; y0 = ry(); x1 = -S - pad; y1 = ry(); }
    else if (edge === 2) { x0 = rx(); y0 = -S - pad; x1 = rx(); y1 = H + pad; }
    else { x0 = rx(); y0 = H + pad; x1 = h.mode === 'rising' ? x0 + (Math.random() - 0.5) * W * 0.3 : rx(); y1 = -S - pad; }
    if (h.mode === 'sideways') y1 = y0 + (Math.random() - 0.5) * H * 0.25;
    Object.assign(h, { x0, y0, x1, y1, dur: Math.hypot(x1 - x0, y1 - y0) / h.pxPerSec });
    if (h.mode === 'rising') { h.vr *= 0.25; h.rot = -20 + Math.random() * 40; h.sway = Math.random() * TAU; }
    if (h.mode === 'wander') {
      h.wx = x0; h.wy = y0;
      h.heading = Math.atan2(H / 2 - (y0 + S / 2) + (Math.random() - 0.5) * H * 0.5, W / 2 - (x0 + S / 2) + (Math.random() - 0.5) * W * 0.5);
      h.turn = 0;
      h.life = (Math.hypot(W, H) * 1.4) / h.pxPerSec;
      h.wasInside = false;
    }
  }

  center(h) {
    return { x: h.cx + h.S / 2, y: h.cy + h.S / 2 };
  }

  place(h, W, H) {
    let x, y;
    if (h.mode === 'wander') {
      x = h.wx; y = h.wy;
    } else {
      const u = Math.min(1, h.t / h.dur);
      const dx = h.x1 - h.x0, dy = h.y1 - h.y0, L = Math.hypot(dx, dy) || 1;
      let off = Math.sin(u * Math.PI) * h.bend * L;
      if (h.mode === 'rising') off += Math.sin(h.t * 0.7 + h.sway) * h.S * 0.12;
      x = h.x0 + dx * u + (-dy / L) * off;
      y = h.y0 + dy * u + (dx / L) * off;
      if (u >= 1) h.done = true;
    }
    h.cx = x + h.ox;
    h.cy = y + h.oy;
    const rot = h.mode === 'rising' ? h.rot + Math.sin(h.t * 0.5 + (h.sway || 0)) * 12 : h.rot;
    h.el.style.transform = `translate(${h.cx}px,${h.cy}px) rotate(${rot}deg) scaleX(${h.mirror})`;
    // pushed fully off screen by the pointer: done
    if (h.cx > W + h.S || h.cx < -2 * h.S || h.cy > H + h.S || h.cy < -2 * h.S) h.done = true;
  }

  /* ---------- per frame ---------- */
  loop() {
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this._tick);
    }
  }

  tick(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const s = this.s;
    const { W, H } = this.size();
    const dark = this.isDark();
    if (dark !== this._dark) { this._dark = dark; for (const h of this.list) h.dirty = true; }

    if (this.showOn && now >= this.nextAt && !document.hidden) {
      if (this.list.filter((h) => !h.leaving).length < s.maxAtOnce) this.spawn();
      this.nextAt = now + (s.gapMin + Math.random() * (s.gapMax - s.gapMin)) * 1000;
    }

    // "they noticed each other": close pairs flash brighter
    const near = new Set();
    if (s.interact.notice) {
      for (let i = 0; i < this.list.length; i++) for (let j = i + 1; j < this.list.length; j++) {
        const a = this.list[i], b = this.list[j];
        const ca = this.center(a), cb = this.center(b);
        if (Math.hypot(ca.x - cb.x, ca.y - cb.y) < ((a.S + b.S) / 2) * 0.6 * s.interact.noticeDistance) { near.add(a); near.add(b); }
      }
    }

    for (const h of this.list) {
      const sp = s.motion.speed;
      if (!h.hover || h.leaving) {
        h.t += dt * sp;
        h.rot += h.vr * s.motion.spin * sp * dt;
        if (h.mode === 'wander') this.wander(h, dt * sp, W, H);
      }
      // drift away from the pointer
      if (s.interact.flee && this.pointer && !h.hover) {
        const c = this.center(h);
        const dx = c.x - this.pointer.x, dy = c.y - this.pointer.y, d = Math.hypot(dx, dy) || 1;
        const R = h.S * 0.6 + 120;
        if (d < R) {
          const k = 520 * s.interact.fleeStrength * (1 - d / R);
          h.ovx += (dx / d) * k * dt;
          h.ovy += (dy / d) * k * dt;
        }
      }
      const damp = Math.exp(-1.6 * dt);
      h.ovx *= damp; h.ovy *= damp;
      h.ox += h.ovx * dt; h.oy += h.ovy * dt;

      const target = near.has(h) ? 1 : 0;
      const prevBoost = h.boost;
      h.boost += (target - h.boost) * Math.min(1, dt * (target > h.boost ? 5 : 0.8));
      if (Math.abs(h.boost - prevBoost) > 0.004) h.dirty = true;

      // opacity: fade in, fade out when leaving, fainter when small
      const full = s.look.opacity * (1 - s.look.depthFade * (1 - h.depth));
      if (h.leaving) { h.alpha -= dt * (h.fadeRate || 0.9) * Math.max(full, 0.3); if (h.alpha <= 0) h.done = true; }
      else if (h.v.readyState >= 2) h.alpha = Math.min(full, h.alpha + dt * full / 1.2);
      h.el.style.opacity = String(Math.max(0, h.alpha));

      this.place(h, W, H);
      this.draw(h);
    }

    const before = this.list.length;
    this.list = this.list.filter((h) => { if (h.done) { this.remove(h); return false; } return true; });
    if (this.list.length !== before || this._lastCount !== this.list.length) { this._lastCount = this.list.length; this.onCount(this.list.length); }

    this.raf = this.running ? requestAnimationFrame(this._tick) : 0;
  }

  wander(h, dt, W, H) {
    h.turn += (Math.random() - 0.5) * 1.6 * dt;
    h.turn *= Math.exp(-0.6 * dt);
    h.turn = Math.max(-0.5, Math.min(0.5, h.turn));
    const c = { x: h.wx + h.S / 2, y: h.wy + h.S / 2 };
    const inside = c.x > 0 && c.x < W && c.y > 0 && c.y < H;
    if (inside) h.wasInside = true;
    let steer = 0;
    if (h.t < h.life) {
      // steer gently back toward the middle while its time is not up
      const toMid = Math.atan2(H / 2 - c.y, W / 2 - c.x);
      let diff = ((toMid - h.heading + Math.PI * 3) % TAU) - Math.PI;
      const edge = Math.min(c.x, W - c.x, c.y, H - c.y);
      if (h.wasInside && edge < h.S * 0.6) steer = diff * 0.9;
    }
    h.heading += (h.turn * (0.5 + this.s.motion.curve) + steer) * dt;
    h.wx += Math.cos(h.heading) * h.pxPerSec * dt;
    h.wy += Math.sin(h.heading) * h.pxPerSec * dt;
    if (h.wasInside && !inside && h.t >= h.life) {
      const out = c.x < -h.S || c.x > W + h.S || c.y < -h.S || c.y > H + h.S;
      if (out) h.done = true;
    }
    if (h.t > h.life * 2.5) h.leaving = true; // never linger forever
  }

  workFor(P) {
    if (!this.work[P]) {
      const c = document.createElement('canvas');
      c.width = c.height = P * 2;
      this.work[P] = c.getContext('2d', { willReadFrequently: true });
    }
    return this.work[P];
  }

  draw(h) {
    const v = h.v;
    if (v.readyState < 2) return;
    if (v.currentTime === h.lastTime && !h.dirty) return;
    h.lastTime = v.currentTime;
    h.dirty = false;
    const P = h.P, P2 = P * 2;
    const w = this.workFor(P);
    w.drawImage(v, 0, 0, P2, P2);
    const src = w.getImageData(0, 0, P2, P2).data;
    const ctx = h.ctx || (h.ctx = h.el.getContext('2d'));
    const out = h.img || (h.img = ctx.createImageData(P, P));
    const d = out.data;
    const L = this.s.look;
    const f = L.flash + h.boost * 1.3;
    const k = this.isDark() ? L.darkBoost : 1;
    const halo = L.halo, nuc = L.nuclei;
    const [FR, FG, FB] = FLASH;
    const row = P2 * 4, half = P * 4, lower = P * row;
    let o = 0;
    for (let y = 0; y < P; y++) {
      const r0 = y * row;
      for (let x = 0; x < P; x++, o += 4) {
        const ic = r0 + x * 4;
        const A = src[ic + half] - 8; // transparency panel, minus video black level
        const S = src[ic + lower] - 8;
        const Hh = src[ic + lower + half] - 8;
        if (A <= 0 && S <= 0 && Hh <= 0) { d[o + 3] = 0; continue; }
        let wf = (S > Hh * halo ? S : Hh * halo) / 247 * f;
        if (wf < 0) wf = 0; else if (wf > 1) wf = 1;
        let R = src[ic] * k, G = src[ic + 1] * k, B = src[ic + 2] * k;
        if (R > 255) R = 255; if (G > 255) G = 255; if (B > 255) B = 255;
        const an = A > 0 ? Math.min(255, A * 1.035 * nuc) : 0;
        d[o] = R + (FR - R) * wf;
        d[o + 1] = G + (FG - G) * wf;
        d[o + 2] = B + (FB - B) * wf;
        const fa = wf * 255;
        d[o + 3] = an > fa ? an : fa;
      }
    }
    ctx.putImageData(out, 0, 0);
  }

  remove(h) {
    try { h.v.pause(); h.v.removeAttribute('src'); h.v.load(); } catch (e) {}
    h.v.remove();
    h.el.remove();
  }

  /* ---------- credit ---------- */
  showCredit(ev) {
    const r = this.box.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    this.credit.style.display = 'block';
    const w = 300;
    this.credit.style.left = Math.max(8, Math.min(r.width - w - 16, x + 14)) + 'px';
    this.credit.style.top = Math.max(8, y - 90) + 'px';
  }

  hideCredit() {
    this.credit.style.display = 'none';
  }
}
