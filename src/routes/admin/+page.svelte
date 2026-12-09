<script>
  /* Distributed Mind command center. Behind Cloudflare Access (chromaglow@gmail.com).
     Project: the briefing · Screensaver: the Hydra Easter egg · top right: Fournee settings (the site's look). */
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import ProjectTab from '$lib/admin/ProjectTab.svelte';
  import FourneeSettings from '$lib/admin/FourneeSettings.svelte';
  import ScreensaverTab from '$lib/admin/ScreensaverTab.svelte';

  const TABS = [
    { id: 'project', label: 'Project' },
    { id: 'screensaver', label: 'Screensaver' }
  ];
  const tab = $derived(TABS.some((t) => t.id === page.url.searchParams.get('tab')) ? page.url.searchParams.get('tab') : 'project');

  function pick(id) {
    const u = new URL(page.url);
    if (id === 'project') u.searchParams.delete('tab'); else u.searchParams.set('tab', id);
    goto(u.pathname + u.search, { replaceState: true, noScroll: true, keepFocus: true });
  }
  function keys(e, i) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = TABS.at((i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length);
    pick(next.id);
    document.getElementById('tab-' + next.id)?.focus();
  }
</script>

<svelte:head>
  <title>Command center · Distributed Mind</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="wrap cc">
  <header class="cc-head">
    <div>
      <p class="fd-eyebrow" style="color: var(--fr-muted)">Admin</p>
      <h1 class="fd-heading-lg">Command center</h1>
    </div>
    <FourneeSettings />
  </header>
  <div class="cc-tabs" role="tablist" aria-label="Command center sections">
    {#each TABS as t, i}
      <button id={'tab-' + t.id} role="tab" class="fd-ui" aria-selected={tab === t.id} aria-controls={'panel-' + t.id} tabindex={tab === t.id ? 0 : -1} onclick={() => pick(t.id)} onkeydown={(e) => keys(e, i)}>{t.label}</button>
    {/each}
  </div>
  <div id={'panel-' + tab} role="tabpanel" aria-labelledby={'tab-' + tab} class="cc-panel">
    {#if tab === 'project'}<ProjectTab />{:else}<ScreensaverTab />{/if}
  </div>
</div>

<style>
  .cc { padding-top: clamp(28px, 4vw, 48px); }
  .cc-head { margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .cc-head h1 { margin: 4px 0 0; }
  .cc-tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--fr-border); margin-bottom: 28px; overflow-x: auto; }
  .cc-tabs button { background: none; border: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; padding: 10px 14px; color: var(--fr-muted); cursor: pointer; white-space: nowrap; }
  .cc-tabs button[aria-selected='true'] { color: var(--fr-text); border-bottom-color: var(--fr-accent); font-weight: 600; }
  .cc-tabs button:focus-visible { outline: 2px solid var(--fr-accent); outline-offset: 2px; }
</style>
