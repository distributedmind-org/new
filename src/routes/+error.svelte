<script>
  import { page } from '$app/state';
  import JellyfishField from '$lib/components/JellyfishField.svelte';
  const missing = $derived(page.status === 404);
</script>

<svelte:head>
  <title>{missing ? 'Page not found' : 'Something went wrong'} · Distributed Mind</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<section style="position: relative; overflow: hidden; min-height: 680px; display: flex; align-items: center">
  <JellyfishField />
  <div class="wrap" style="position: relative; z-index: 1; width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 18px; padding-top: 64px; padding-bottom: 64px">
    <p class="fd-eyebrow muted" style="margin: 0">Error {page.status} · {missing ? 'page not found' : 'something went wrong'}</p>
    <p class="fd-display" aria-hidden="true" style="margin: 0; font-size: clamp(104px, 16vw, 200px); line-height: .9; letter-spacing: -0.04em">{page.status}</p>
    {#if missing}
      <h1 class="fd-heading-lg" style="margin: 0">This page drifted off.</h1>
      <p class="fd-body fd-prose muted" style="margin: 0; max-width: 44ch">Jellyfish get by just fine without a brain. This page, sadly, did not. It may have moved, or the link may have a typo.</p>
    {:else}
      <h1 class="fd-heading-lg" style="margin: 0">Something went wrong on our side.</h1>
      <p class="fd-body fd-prose muted" style="margin: 0; max-width: 44ch">Try again in a moment. If it keeps happening, email ezra@distributedmind.org.</p>
    {/if}
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; padding-top: 8px">
      <a href="/" class="btn fd-ui--button">Back to home</a>
      <a href="/experiments/hydra-part-1" class="fd-ui">Current experiment</a>
      <a href="/notebook" class="fd-ui">Lab notebook</a>
    </div>
  </div>
</section>
