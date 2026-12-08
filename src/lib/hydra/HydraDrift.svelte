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
      if (fired || (engine && engine.running)) return;
      if (!allowedHere(location.pathname)) return;
      if ((performance.now() - idleAt) / 1000 >= settings.idleSeconds) {
        fired = true;
        (await getEngine()).start();
      }
    }

    const boot = setTimeout(async () => {
      try {
        const r = await fetch('/api/hydra', { headers: { accept: 'application/json' } });
        if (!r.ok) return;
        const s = await r.json();
        if (!s || !s.enabled || reduce.matches || (touchOnly && !s.phones)) return;
        settings = s;
        idleAt = performance.now();
        events.forEach((t) => addEventListener(t, onInput, opts));
        document.addEventListener('visibilitychange', onVisibility);
        timer = setInterval(check, 1000);
      } catch (e) {}
    }, 1500);

    return () => {
      stopped = true;
      clearTimeout(boot);
      clearInterval(timer);
      events.forEach((t) => removeEventListener(t, onInput, opts));
      document.removeEventListener('visibilitychange', onVisibility);
      if (engine) engine.destroy();
      engine = null;
    };
  });
</script>

<div bind:this={layer} data-hydra-layer style="position: fixed; inset: 0; pointer-events: none; z-index: 40; overflow: hidden"></div>
