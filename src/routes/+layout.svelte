<script>
  import '../app.css';
  import { browser } from '$app/environment';
  import { mise } from '$lib/fournee/svelte/index.mjs';
  import { recipes, firstPaintHead, FONT_BASE } from '$lib/theme/theme.js';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import HydraDrift from '$lib/hydra/HydraDrift.svelte';

  let { children } = $props();
  const head = firstPaintHead();

  /* Three looks for visitors: light (where everyone starts), dark, and custom (the Fournée look published at
     /admin, only when one is published). The moon jellyfish cycles light → dark → custom → light. */
  function initialMode() {
    if (!browser) return 'light';
    const saved = document.documentElement.getAttribute('data-theme');
    return saved === 'dark' || saved === 'custom' ? saved : 'light';
  }
  let mode = $state(initialMode());
  let hasCustom = $state(false);

  function setMode(m) {
    mode = m;
    document.documentElement.setAttribute('data-theme', m);
    try { localStorage.setItem('dm-theme', m); } catch (e) {}
  }
  function toggleTheme() {
    setMode(mode === 'light' ? 'dark' : mode === 'dark' && hasCustom ? 'custom' : 'light');
  }

  $effect(() => {
    // /fournee/look.css marks a published custom look with --dm-custom: 1
    const check = () => {
      hasCustom = getComputedStyle(document.documentElement).getPropertyValue('--dm-custom').trim() === '1';
      if (!hasCustom && mode === 'custom') setMode('light');
    };
    const link = document.querySelector('link[href^="/fournee/look.css"]');
    if (link && !link.sheet) link.addEventListener('load', check, { once: true });
    check();
  });
</script>

<svelte:head>{@html head}<link rel="stylesheet" href="/fournee/look.css" /></svelte:head>

<div use:mise={{ recipe: recipes[mode === 'dark' ? 'dark' : 'light'], baseUrl: FONT_BASE }} style="display: flex; flex-direction: column; min-height: 100vh">
  <Header onToggleTheme={toggleTheme} {mode} {hasCustom} />
  <main id="main" style="flex: 1">{@render children()}</main>
  <Footer />
</div>
<HydraDrift />
