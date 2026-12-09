<script>
  /* The Hydra screensaver Easter egg. After the page sits idle, real Hydra drift across the screen.
     Settings come from /api/hydra (edited at /admin/hydra). Off when disabled, for reduced motion,
     on phones unless allowed, and on pages that are switched off. Nothing heavy loads until it fires. */
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { PAGES } from './settings.js';

  let layer;
  let settings = null;
  let engine = null;
  let idleAt = 0;
  let fired = false;

  const allowedHere = (path) => {
    if (!settings || path.startsWith('/admin')) return false;
    for (const [k, p] of Object.entries(PAGES)) if (p.match(path)) return !!settings.pages[k];
    return false;
  };

  $effect(() => {
    const path = page.url.pathname;
    if (engine && !allowedHere(path)) engine.stop('instant');
    idleAt = performance.now();
    fired = false;
  });

  onMount(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const touchOnly = matchMedia('(hover: none) and (pointer: coarse)').matches;
    let timer = 0, stopped = false;

    async function getEngine() {
      if (!engine) {
        const { HydraEngine } = await import('./engine.js');
        engine = new HydraEngine({ container: layer, settings });
      }
      return engine;
    }

    function inHydra(e) {
      const t = e.target;
      return t && t.closest && (t.closest('[data-hydra-layer] canvas') || t.closest('[data-hydra-layer] [role="dialog"]'));
    }

    function onInput(e) {
      if (!settings) return;
      const running = engine && engine.running;
      if (running && inHydra(e)) return; // pointing at or clicking a Hydra, or reading its credit
      if (e.target?.closest?.('[data-hydra-logo]') && e.type === 'pointerdown') return; // counting logo clicks
      if (running && e.type === 'pointermove' && performance.now() < ignoreMoveUntil) { engine.setPointer(e.clientX, e.clientY); return; }
      if (running) {
        if (e.type === 'pointermove' && e.pointerType === 'mouse') {
          engine.setPointer(e.clientX, e.clientY);
          const mode = settings.interact.onMove;
          if (mode === 'stay') return;
          engine.stop(mode === 'scatter' ? 'scatter' : 'fade');
        } else {
          engine.stop('fade');
        }
      } else if (e.type === 'pointermove' && engine) {
        engine.setPointer(e.clientX, e.clientY);
      }
      idleAt = performance.now();
      fired = false;
    }

    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'];
    const opts = { passive: true, capture: true };

    function onVisibility() {
      if (!engine) return;
      if (document.hidden) engine.pause();
      else { engine.resume(); idleAt = performance.now(); }
    }

    async function check() {
      if (stopped || document.hidden || !settings) return;
      if (reduce.matches) { if (engine) engine.stop('instant'); return; }
      if (tapOnly || fired || (engine && engine.running)) return;
      if (!allowedHere(location.pathname)) return;
      if ((performance.now() - idleAt) / 1000 >= settings.idleSeconds) {
        fired = true;
        (await getEngine()).start();
      }
    }

    // Five quick clicks on the logo start it right away (the setting decides when this works).
    let taps = [], ignoreMoveUntil = 0, tapOnly = false;
    function onLogoClick(e) {
      if (!e.target?.closest?.('[data-hydra-logo]') || reduce.matches) return;
      const t = performance.now();
      taps = taps.filter((x) => t - x < 2500);
      taps.push(t);
      if (taps.length > 1) e.preventDefault(); // stay put while counting
      if (taps.length >= 5) {
        taps = [];
        ignoreMoveUntil = performance.now() + 2500;
        fired = true;
        getEngine().then((en) => { en.stop('instant'); en.start(); });
      }
    }

    const boot = setTimeout(async () => {
      try {
        const r = await fetch('/api/hydra', { headers: { accept: 'application/json' } });
        if (!r.ok) return;
        const s = await r.json();
        if (!s || reduce.matches) return;
        const tap = s.logoTap === 'always' || (s.logoTap === 'whenOn' && s.enabled);
        const idle = s.enabled && !(touchOnly && !s.phones);
        if (!tap && !idle) return;
        settings = s;
        tapOnly = !idle;
        idleAt = performance.now();
        events.forEach((t) => addEventListener(t, onInput, opts));
        document.addEventListener('visibilitychange', onVisibility);
        if (tap) document.addEventListener('click', onLogoClick, true);
        if (idle) timer = setInterval(check, 1000);
      } catch (e) {}
    }, 1500);

    return () => {
      stopped = true;
      clearTimeout(boot);
      clearInterval(timer);
      events.forEach((t) => removeEventListener(t, onInput, opts));
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('click', onLogoClick, true);
      if (engine) engine.destroy();
      engine = null;
    };
  });
</script>

<div bind:this={layer} data-hydra-layer style="position: fixed; inset: 0; pointer-events: none; z-index: 40; overflow: hidden"></div>
