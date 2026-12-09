<script>
  /* "Fournee settings": the button and drawer from Fournée's docs/app-reference.md, copied, not redesigned.
     One look for the whole site (publishFor 'everyone'). The panel (static/fournee/panel, copied by
     scripts/copy-fournee-panel.mjs) loads only when the drawer opens. The page changes live; nothing is kept
     until Publish; closing without publishing puts the published look back. */
  import { onDestroy } from 'svelte';
  import light from '$lib/theme/recipe-light.json';

  const BASE = '/fournee/panel/';
  const FONTS = '/fonts';
  const DEFAULT_W = 840, MIN_W = 560, STRIP = 48;

  let open = $state(false);
  let width = $state(DEFAULT_W);
  let status = $state('');
  let loading = $state(false);
  let failed = $state('');
  let published = $state(null);
  let host;
  let steps = null;
  let publishedSinceOpen = false;
  let downInside = false;

  const maxW = () => Math.max(MIN_W, (typeof window !== 'undefined' ? window.innerWidth : 1400) - STRIP);
  const clampW = (w) => Math.min(maxW(), Math.max(MIN_W, Math.round(w)));

  function loadCss(href) {
    if (document.querySelector(`link[data-fournee-panel="${href}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = BASE + href; l.dataset.fourneePanel = href;
    document.head.appendChild(l);
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      if (document.querySelector(`script[data-fournee-panel="${src}"]`)) return res();
      const s = document.createElement('script');
      s.src = BASE + src; s.async = false; s.dataset.fourneePanel = src;
      s.onload = () => res(); s.onerror = () => rej(new Error('could not load ' + src));
      document.head.appendChild(s);
    });
  }

  async function loadPanel() {
    const man = await (await fetch(BASE + 'manifest.json')).json();
    for (const c of [...man.styles, 'fontdant-fonts.css']) loadCss(c);
    for (const s of man.scripts) await loadScript(s);
  }

  async function refreshPublished() {
    try { const r = await fetch('/api/admin/fournee/publish', { credentials: 'same-origin' }); if (r.ok) published = await r.json(); } catch (e) {}
  }

  /* repaint the published look: bust the stylesheet's cache so a Publish shows at once */
  function repaintPublished() {
    const l = document.querySelector('link[href^="/fournee/look.css"]');
    if (l) l.href = '/fournee/look.css?t=' + Date.now();
  }

  /* close without Publish: take the draft off the page, then paint the published look again */
  function clearDraft() {
    const st = document.documentElement.style;
    for (const p of [...st]) if (p.startsWith('--fr-')) st.removeProperty(p);
    const live = document.getElementById('fontdant-live');
    if (live) live.textContent = '';
    repaintPublished();
  }

  function designColors() { return { ...window.FrostingTokens.light, ...(light.frosting?.colors || {}) }; }

  async function onPublished() {
    try {
      const recipe = steps.recipe();
      const clean = window.MiseApply.clean(recipe);
      const full = window.MiseApply.css(recipe, { baseUrl: FONTS });
      const type = window.FontdantEmit.css(clean.fontdant, { baseUrl: FONTS });
      let colors = full.endsWith(type) ? full.slice(0, full.length - type.length) : full;
      const scheme = clean.scheme === 'Dark' ? 'dark' : 'light';
      // light applies only in light mode, dark only when the visitor picked dark (the moon jellyfish switch)
      colors = colors.replace(':root:root:root {', scheme === 'dark' ? ':root:root:root[data-theme="dark"] {' : ':root:root:root:not([data-theme="dark"]) {');
      const r = await fetch('/api/admin/fournee/publish', { method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scheme, colors, type }) });
      if (!r.ok) throw new Error((await r.text()).slice(0, 160));
      publishedSinceOpen = true;
      status = `Published the ${scheme} look for the whole site. Visitors see it within a minute.`;
      repaintPublished();
      refreshPublished();
    } catch (e) { status = 'The panel saved it, but the site copy failed: ' + e.message; }
  }

  async function mountPanel() {
    if (steps || loading) return;
    loading = true; failed = '';
    try {
      await loadPanel();
      const W = window;
      const adapter = W.KitchenStore.httpAdapter('/api/admin/fournee/store');
      const spr = W.KitchenSprinkles.store(adapter);
      const target = document.documentElement;
      const plain = (colours, on) => {
        const P = W.KitchenSprinkles.plain(colours);
        Object.keys(P.changes).forEach((k) => target.style.setProperty('--fr-' + k, on ? colours[k] : P.colors[k]));
      };
      const fresh = (await adapter.get('theme')) == null;
      steps = W.KitchenSteps.mount(host, {
        colours: { store: W.FrostingStore.createStore(adapter, designColors()), target },
        type: { store: W.FontdantPanel.createStore(adapter), fontShelf: W.FontdantPanel.createShelf(adapter), client: 'Distributed Mind', domain: 'distributedmind.org', baseUrl: FONTS, metricsUrl: BASE + 'metrics.js' },
        sprinkles: spr, name: 'Distributed Mind', client: 'Distributed Mind', designColors,
        handoff: true, handoffName: 'Distributed Mind look',
        flash: (msg) => { status = msg; },
        onChange: (s) => { if (s.colours) plain(s.colours, s.sprinkles); },
        onPublished
      });
      // first time: start from the site's own light recipe, so the panel opens on the look visitors see today
      if (fresh && steps.ready && steps.load) Promise.resolve(steps.ready).then(() => steps.load(light)).catch(() => {});
    } catch (e) { failed = String(e.message || e); }
    finally { loading = false; }
  }

  function show() { open = true; publishedSinceOpen = false; status = ''; refreshPublished(); setTimeout(mountPanel, 0); }
  function close() {
    open = false;
    clearDraft();
    if (steps) { try { host.innerHTML = ''; } catch (e) {} steps = null; }
  }

  async function unpublish(which) {
    const r = await fetch('/api/admin/fournee/publish?scheme=' + which, { method: 'DELETE', credentials: 'same-origin' });
    status = r.ok ? (which === 'all' ? 'Removed the published look. The site is back on its built-in look.' : `Removed the published ${which} look.`) : 'Could not remove it.';
    repaintPublished(); refreshPublished();
  }

  // resizing the drawer by its left edge
  let drag = null;
  function edgeDown(e) { drag = { x: e.clientX, w: width }; e.currentTarget.setPointerCapture(e.pointerId); e.stopPropagation(); }
  function edgeMove(e) { if (drag) width = clampW(drag.w + (drag.x - e.clientX)); }
  function edgeUp() { drag = null; }
  function edgeKey(e) {
    const step = e.shiftKey ? 80 : 20;
    if (e.key === 'ArrowLeft') width = clampW(width + step);
    else if (e.key === 'ArrowRight') width = clampW(width - step);
    else if (e.key === 'Home') width = maxW();
    else if (e.key === 'End') width = MIN_W;
    else if (e.key === 'Enter') width = DEFAULT_W;
    else return;
    e.preventDefault();
  }
  function onKey(e) { if (open && e.key === 'Escape') close(); }
  function onResize() { if (open) width = clampW(width); }

  const when = (iso) => { try { return new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return iso; } };
  onDestroy(() => { if (open) clearDraft(); });
</script>

<svelte:window onkeydown={onKey} onresize={onResize} />

<button type="button" class="fs-btn" title="Fournee settings" aria-label="Fournee settings" aria-expanded={open} onclick={show}>
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" transform="rotate(-14 12 12)" d="M5.5 10.6C3.4 10.4 2.6 8 3.7 6.2 5 4.1 8.3 3 12 3s7 1.1 8.3 3.2c1.1 1.8.3 4.2-1.8 4.4v8.9a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5z"/></svg>
</button>

{#if open}
  <!-- a click on the dimmed page closes it; a drag that starts inside the drawer does not -->
  <div class="fs-scrim" role="presentation" onpointerdown={() => (downInside = false)} onclick={() => { if (!downInside) close(); }}></div>
  <aside class="fs-drawer" style="width: {width}px" role="dialog" aria-modal="true" aria-labelledby="fs-title" onpointerdown={() => (downInside = true)} onpointerup={() => setTimeout(() => (downInside = false), 0)}>
    <div class="fs-edge" role="separator" aria-orientation="vertical" aria-label="Resize the drawer" aria-valuenow={width} aria-valuemin={MIN_W} aria-valuemax={maxW()} tabindex="0"
      onpointerdown={edgeDown} onpointermove={edgeMove} onpointerup={edgeUp} ondblclick={() => (width = DEFAULT_W)} onkeydown={edgeKey}></div>
    <header class="fs-head">
      <h2 id="fs-title" class="fd-heading-sm">Fournee settings</h2>
      <button type="button" class="btn-quiet fs-close" onclick={close}>Close</button>
    </header>
    <div class="fs-body">
      <section aria-labelledby="fs-look">
        <h3 id="fs-look" class="fd-ui">Look</h3>
        {#if status}<p class="fd-body-sm fs-status" role="status">{status}</p>{/if}
        {#if loading}<p class="fd-body-sm" style="color: var(--fr-muted)">Loading the panel…</p>{/if}
        {#if failed}<p class="fd-body-sm fs-status">Couldn't load the panel: {failed}</p>{/if}
        <div bind:this={host} class="fs-panel"></div>
      </section>
      <section class="fs-more" aria-labelledby="fs-pub">
        <h3 id="fs-pub" class="fd-ui">What visitors see</h3>
        <p class="fd-body-sm" style="color: var(--fr-muted)">
          Light mode: {published?.light ? `published look, ${when(published.light.at)}` : 'the built-in look'}.
          Dark mode: {published?.dark ? `published look, ${when(published.dark.at)}` : 'the built-in look'}.
          {#if published?.type}Type comes from the {published.type.from} look published {when(published.type.at)}.{/if}
          To publish a dark look, build one with a dark background; it applies when visitors pick dark with the moon jellyfish.
        </p>
        {#if published?.light || published?.dark}
          <div class="fs-row">
            {#if published?.light}<button type="button" class="btn-quiet" onclick={() => unpublish('light')}>Remove the light look</button>{/if}
            {#if published?.dark}<button type="button" class="btn-quiet" onclick={() => unpublish('dark')}>Remove the dark look</button>{/if}
            <button type="button" class="btn-quiet" onclick={() => unpublish('all')}>Back to the built-in look</button>
          </div>
        {/if}
      </section>
    </div>
  </aside>
{/if}

<style>
  .fs-btn { width: 2rem; height: 2rem; display: inline-grid; place-items: center; border-radius: 6px; border: 1px solid var(--fr-control-border, var(--fr-border-strong)); background: transparent; color: var(--fr-text); cursor: pointer; }
  .fs-btn:hover { background: var(--fr-accent-faint, var(--fr-surface)); }
  .fs-btn:focus-visible { outline: 2px solid var(--fr-focus-ring, var(--fr-accent)); outline-offset: 2px; }
  .fs-scrim { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.32); z-index: 900; }
  .fs-drawer { position: fixed; top: 0; right: 0; bottom: 0; max-width: calc(100vw - 48px); min-width: min(560px, calc(100vw - 48px)); background: var(--fr-bg); color: var(--fr-text); border-left: 1px solid var(--fr-border-strong); z-index: 901; display: flex; flex-direction: column; box-shadow: -8px 0 28px rgba(0, 0, 0, 0.18); }
  .fs-edge { position: absolute; left: -4px; top: 0; bottom: 0; width: 8px; cursor: ew-resize; touch-action: none; }
  .fs-edge:hover, .fs-edge:focus-visible { background: var(--fr-accent-faint, var(--fr-border)); outline: none; }
  .fs-head { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; border-bottom: 1px solid var(--fr-border); }
  .fs-head h2 { margin: 0; }
  .fs-close { min-height: 34px; padding: 0 12px; }
  .fs-body { overflow: auto; padding: 16px 20px 40px; display: flex; flex-direction: column; gap: 24px; }
  .fs-body h3 { margin: 0 0 8px; }
  .fs-status { margin: 0 0 8px; color: var(--fr-text); }
  .fs-more p { margin: 0 0 10px; }
  .fs-row { display: flex; flex-wrap: wrap; gap: 8px; }
  .fs-row .btn-quiet { min-height: 34px; padding: 0 12px; font-size: 13px; }
</style>
