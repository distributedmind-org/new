/* Hydra screensaver settings: the one place that says what can be changed, its range and its default.
   Shared by the drifting layer (every page), the admin dashboard and the settings API.
   normalize() clamps anything sent in, so a bad value can never break the live site. */

export const CLIP_IDS = ['waving-glow', 'contraction-glow', 'waving-nuclei', 'contraction-nuclei'];

export const CLIP_INFO = {
  'waving-glow': { label: 'Waving, glow', glow: true },
  'contraction-glow': { label: 'Contraction, glow', glow: true },
  'waving-nuclei': { label: 'Waving, nuclei', glow: false },
  'contraction-nuclei': { label: 'Contraction, nuclei', glow: false }
};

export const PAGES = {
  home: { label: 'Home', match: (p) => p === '/' },
  program: { label: 'Program', match: (p) => p.startsWith('/program') },
  experiments: { label: 'Experiments', match: (p) => p.startsWith('/experiments') },
  notebook: { label: 'Notebook', match: (p) => p.startsWith('/notebook') },
  outputs: { label: 'Outputs', match: (p) => p.startsWith('/outputs') },
  about: { label: 'About', match: (p) => p.startsWith('/about') }
};

export const DEFAULTS = {
  version: 1,
  enabled: false,
  idleSeconds: 180,
  phones: false,
  logoTap: 'always', // five quick clicks on the logo start it now: always | whenOn | off
  pages: { home: true, program: true, experiments: true, notebook: true, outputs: true, about: true },
  maxAtOnce: 3,
  gapMin: 3,
  gapMax: 14,
  look: {
    flash: 1, // firing flashes: 0 natural, 1 brighter, 2 brightest
    halo: 1, // soft glow around each flash
    nuclei: 1, // nuclei strength
    opacity: 1, // overall
    depthFade: 0.45, // how much fainter the smallest ones are
    darkBoost: 2.5 // brightens the colours on dark backgrounds
  },
  clips: {
    'waving-glow': { on: true, weight: 3 },
    'contraction-glow': { on: true, weight: 2 },
    'waving-nuclei': { on: true, weight: 2 },
    'contraction-nuclei': { on: true, weight: 1 }
  },
  size: { min: 80, maxFrac: 0.33, bias: 'small' }, // bias: small | even | large
  motion: {
    speed: 1,
    direction: 'any', // any | sideways | rising | wander
    curve: 0.35,
    spin: 1,
    mirror: true,
    rateVar: 0.3 // playback speed varies by up to ±30 %
  },
  interact: {
    onMove: 'fade', // what moving the mouse does: fade | scatter | stay
    flee: false, // drift away from the pointer while on screen
    fleeStrength: 1,
    notice: true, // flash brighter when two get close
    noticeDistance: 1
  }
};

const ENUMS = {
  'size.bias': ['small', 'even', 'large'],
  'motion.direction': ['any', 'sideways', 'rising', 'wander'],
  'interact.onMove': ['fade', 'scatter', 'stay'],
  logoTap: ['always', 'whenOn', 'off']
};

/* [min, max] for every number; also drives the admin sliders */
export const RANGES = {
  idleSeconds: [5, 1800],
  maxAtOnce: [1, 8],
  gapMin: [0.5, 60],
  gapMax: [1, 120],
  'look.flash': [0, 2],
  'look.halo': [0, 2],
  'look.nuclei': [0.2, 2],
  'look.opacity': [0.1, 1],
  'look.depthFade': [0, 0.9],
  'look.darkBoost': [1, 5],
  'size.min': [30, 300],
  'size.maxFrac': [0.1, 0.5],
  'motion.speed': [0.2, 4],
  'motion.curve': [0, 1],
  'motion.spin': [0, 4],
  'motion.rateVar': [0, 0.6],
  'interact.fleeStrength': [0.2, 3],
  'interact.noticeDistance': [0.3, 2.5],
  clipWeight: [0, 10]
};

const clamp = (v, [lo, hi], d) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
const bool = (v, d) => (typeof v === 'boolean' ? v : d);
const pick = (v, list, d) => (list.includes(v) ? v : d);

export function normalize(input) {
  const s = input && typeof input === 'object' ? input : {};
  const D = DEFAULTS;
  const look = s.look || {}, size = s.size || {}, motion = s.motion || {}, interact = s.interact || {};
  const out = {
    version: 1,
    enabled: bool(s.enabled, D.enabled),
    idleSeconds: clamp(s.idleSeconds, RANGES.idleSeconds, D.idleSeconds),
    phones: bool(s.phones, D.phones),
    logoTap: pick(s.logoTap, ENUMS.logoTap, D.logoTap),
    pages: {},
    maxAtOnce: Math.round(clamp(s.maxAtOnce, RANGES.maxAtOnce, D.maxAtOnce)),
    gapMin: clamp(s.gapMin, RANGES.gapMin, D.gapMin),
    gapMax: clamp(s.gapMax, RANGES.gapMax, D.gapMax),
    look: {},
    clips: {},
    size: {
      min: clamp(size.min, RANGES['size.min'], D.size.min),
      maxFrac: clamp(size.maxFrac, RANGES['size.maxFrac'], D.size.maxFrac),
      bias: pick(size.bias, ENUMS['size.bias'], D.size.bias)
    },
    motion: {
      speed: clamp(motion.speed, RANGES['motion.speed'], D.motion.speed),
      direction: pick(motion.direction, ENUMS['motion.direction'], D.motion.direction),
      curve: clamp(motion.curve, RANGES['motion.curve'], D.motion.curve),
      spin: clamp(motion.spin, RANGES['motion.spin'], D.motion.spin),
      mirror: bool(motion.mirror, D.motion.mirror),
      rateVar: clamp(motion.rateVar, RANGES['motion.rateVar'], D.motion.rateVar)
    },
    interact: {
      onMove: pick(interact.onMove, ENUMS['interact.onMove'], D.interact.onMove),
      flee: bool(interact.flee, D.interact.flee),
      fleeStrength: clamp(interact.fleeStrength, RANGES['interact.fleeStrength'], D.interact.fleeStrength),
      notice: bool(interact.notice, D.interact.notice),
      noticeDistance: clamp(interact.noticeDistance, RANGES['interact.noticeDistance'], D.interact.noticeDistance)
    }
  };
  if (out.gapMax < out.gapMin) out.gapMax = out.gapMin;
  for (const k of Object.keys(D.look)) out.look[k] = clamp(look[k], RANGES['look.' + k], D.look[k]);
  for (const k of Object.keys(PAGES)) out.pages[k] = bool(s.pages?.[k], D.pages[k]);
  for (const id of CLIP_IDS) {
    const c = s.clips?.[id] || {};
    out.clips[id] = { on: bool(c.on, D.clips[id].on), weight: clamp(c.weight, RANGES.clipWeight, D.clips[id].weight) };
  }
  return out;
}

/* Starting points in the admin. Presets set the look and the motion, never "enabled". */
export const PRESETS = {
  Recommended: {},
  Calm: { maxAtOnce: 2, gapMin: 8, gapMax: 25, motion: { speed: 0.6, spin: 0.5, curve: 0.2 }, look: { flash: 0.6, halo: 0.6 }, size: { bias: 'small' } },
  Busy: { maxAtOnce: 6, gapMin: 1, gapMax: 5, motion: { speed: 1.4, direction: 'wander' }, size: { bias: 'even' }, interact: { notice: true, noticeDistance: 1.4 } },
  Natural: { look: { flash: 0, halo: 0, nuclei: 1 } },
  Bubbles: { motion: { direction: 'rising', curve: 0.15, spin: 0.4 }, size: { bias: 'small' }, maxAtOnce: 5, gapMin: 2, gapMax: 7 },
  Giants: { size: { min: 220, maxFrac: 0.45, bias: 'large' }, maxAtOnce: 2, motion: { speed: 0.6 } }
};

export function applyPreset(base, name) {
  const p = PRESETS[name] || {};
  const d = structuredClone(DEFAULTS);
  const merged = {
    ...d,
    ...p,
    enabled: base.enabled,
    idleSeconds: base.idleSeconds,
    phones: base.phones,
    logoTap: base.logoTap,
    pages: base.pages,
    look: { ...d.look, ...(p.look || {}) },
    size: { ...d.size, ...(p.size || {}) },
    motion: { ...d.motion, ...(p.motion || {}) },
    interact: { ...d.interact, ...(p.interact || {}) },
    clips: structuredClone(d.clips)
  };
  return normalize(merged);
}
