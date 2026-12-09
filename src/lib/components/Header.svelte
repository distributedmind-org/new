<script>
  import { page } from '$app/state';
  import { nav } from '$lib/data/site.js';
  import MoonJelly from './MoonJelly.svelte';
  import Arrow from './Arrow.svelte';
  let { onToggleTheme, mode = 'light', hasCustom = false } = $props();
  const NAMES = { light: 'light', dark: 'dark', custom: 'custom' };
  const next = $derived(mode === 'light' ? 'dark' : mode === 'dark' && hasCustom ? 'custom' : 'light');
  const label = $derived(`Look: ${NAMES[mode]}. Switch to ${NAMES[next]}`);
  const tip = $derived(hasCustom ? `Light, dark or custom (a moon jellyfish). Now ${NAMES[mode]}; next ${NAMES[next]}.` : 'Light or dark (a moon jellyfish)');
  let open = $state(false);
  const current = (href) => page.url.pathname === href || (href !== '/' && page.url.pathname.startsWith(href.split('/').slice(0, 2).join('/') + '/'));
</script>

<a class="skip fd-ui--button" href="#main">Skip to content</a>
<header style="border-bottom: 1px solid var(--fr-border); background: var(--fr-bg)">
  <div class="wrap" style="display: flex; align-items: center; justify-content: space-between; gap: 24px; padding-top: 14px; padding-bottom: 14px">
    <a href="/" aria-label="Distributed Mind, home" data-hydra-logo style="display: block; line-height: 0">
      <img class="lockup only-light" src="/brand/dm-horizontal-full-color.svg" alt="Distributed Mind" width="241" height="48" style="height: 48px; width: 241px" />
      <img class="lockup only-dark" src="/brand/dm-horizontal-full-color-on-dark.svg" alt="Distributed Mind" width="241" height="48" style="height: 48px; width: 241px" />
    </a>
    <nav aria-label="Main" class="nav nav-links fd-ui--nav" style="display: flex; align-items: center; gap: 28px">
      {#each nav as item}
        <a href={item.href} aria-current={current(item.href) ? 'page' : undefined}>{item.label}</a>
      {/each}
      <button type="button" class="icon-btn" aria-label={label} title={tip} onclick={onToggleTheme}><MoonJelly /></button>
    </nav>
    <div class="menu-btn" style="gap: 8px">
      <button type="button" class="icon-btn" aria-label={label} title={tip} onclick={onToggleTheme}><MoonJelly /></button>
      <button type="button" class="btn-quiet fd-ui--button" aria-expanded={open} aria-controls="mobile-menu" onclick={() => (open = !open)}>
        <Arrow kind={open ? 'close' : 'menu'} size={18} />Menu
      </button>
    </div>
  </div>
  {#if open}
    <nav id="mobile-menu" aria-label="Main" class="nav fd-ui--nav wrap" style="display: flex; flex-direction: column; padding-bottom: 12px">
      {#each nav as item}
        <a href={item.href} onclick={() => (open = false)} aria-current={current(item.href) ? 'page' : undefined} style="padding: 12px 0; border-top: 1px solid var(--fr-border)">{item.label}</a>
      {/each}
    </nav>
  {/if}
</header>
