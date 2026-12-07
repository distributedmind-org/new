<script>
  import '../app.css';
  import { browser } from '$app/environment';
  import { mise } from '$lib/fournee/svelte/index.mjs';
  import { recipes, firstPaintHead, FONT_BASE } from '$lib/theme/theme.js';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';

  let { children } = $props();
  const head = firstPaintHead();

  function initialMode() {
    if (!browser) return 'light';
    const saved = document.documentElement.getAttribute('data-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  let mode = $state(initialMode());

  function toggleTheme() {
    mode = mode === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', mode);
    try { localStorage.setItem('dm-theme', mode); } catch (e) {}
  }
</script>

<svelte:head>{@html head}</svelte:head>

<div use:mise={{ recipe: recipes[mode], baseUrl: FONT_BASE }} style="display: flex; flex-direction: column; min-height: 100vh">
  <Header onToggleTheme={toggleTheme} {mode} />
  <main id="main" style="flex: 1">{@render children()}</main>
  <Footer />
</div>
