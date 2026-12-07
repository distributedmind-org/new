<script>
  import { site } from '$lib/data/site.js';
  import { outputs, citation } from '$lib/data/outputs.js';
  import Arrow from '$lib/components/Arrow.svelte';

  const filters = ['All', 'Preregistrations', 'Datasets', 'Code', 'Preprints'];
  let filter = $state('All');
  let open = $state(outputs[0]?.id ?? '');
  let copied = $state('');
  const items = $derived(outputs.filter((o) => filter === 'All' || o.group === filter));
  const published = outputs.some((o) => o.status === 'Published');

  async function copy(o) {
    try { await navigator.clipboard.writeText(citation(o)); copied = o.id; } catch (e) { copied = ''; }
  }
</script>

<svelte:head>
  <title>Outputs · Distributed Mind</title>
  <meta name="description" content="Every citable output of the Distributed Mind program: preregistrations, datasets, code releases and preprints, each with its DOI and a citation to copy." />
  <meta property="og:title" content="Outputs · Distributed Mind" />
</svelte:head>

<section style="padding-top: clamp(40px, 6vw, 88px); padding-bottom: clamp(40px, 5vw, 56px); border-bottom: 1px solid var(--fr-border)">
  <div class="wrap" style="display: flex; flex-direction: column; gap: 16px">
    <p class="fd-eyebrow muted" style="margin: 0">Outputs</p>
    <h1 class="fd-heading-xl" style="margin: 0">Everything citable, in one place.</h1>
    <p class="fd-body fd-prose muted" style="margin: 0">Preregistrations, datasets, code releases and preprints, each with its DOI, its date and a citation you can copy.</p>
  </div>
</section>

<section aria-labelledby="list" style="padding-top: clamp(40px, 5vw, 64px); padding-bottom: clamp(56px, 7vw, 104px)">
  <div class="wrap" style="display: flex; flex-direction: column; gap: 24px">
    {#if !published}
      <p class="fd-body-sm note" style="margin: 0">Nothing is published yet. These are the outputs Hydra Part 1 will produce; each one gets its DOI and date the day it’s released.</p>
    {/if}
    <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
      <h2 id="list" class="fd-heading-lg" style="margin: 0">All outputs</h2>
      <div role="group" aria-label="Filter by type" style="display: flex; flex-wrap: wrap; gap: 8px">
        {#each filters as f}
          <button type="button" class="chip fd-ui-sm" aria-pressed={f === filter} onclick={() => (filter = f)}>{f}</button>
        {/each}
      </div>
    </div>
    <div style="display: flex; flex-direction: column; border-top: 1px solid var(--fr-border-strong)">
      {#each items as o (o.id)}
        <article style="display: flex; flex-direction: column; gap: 16px; padding: 22px 0; border-bottom: 1px solid var(--fr-border)">
          <div class="entry-row" style="display: grid; grid-template-columns: 160px minmax(0, 1fr) auto; gap: 8px 24px; align-items: baseline">
            <span class="fd-eyebrow muted">{o.type}</span>
            <span style="display: flex; flex-direction: column; gap: 4px; min-width: 0">
              <span class="fd-heading-sm">{o.title}</span>
              <span class="fd-body-sm muted">{o.venue} · {o.date || 'date on release'}</span>
              <span class="fd-mono muted">DOI {#if o.doi}<a href={'https://doi.org/' + o.doi}>{o.doi}</a>{:else}assigned on release{/if}</span>
            </span>
            <span style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
              <span class="pill fd-ui-sm" class:pill-published={o.status === 'Published'}><span class="dot"></span>{o.status}</span>
              <button type="button" class="btn-quiet fd-ui--button" aria-expanded={open === o.id} onclick={() => { open = open === o.id ? '' : o.id; copied = ''; }}>Cite this</button>
            </span>
          </div>
          {#if open === o.id}
            <div class="card" style="padding: 16px 18px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
              <p class="fd-mono" style="margin: 0; flex: 999 1 420px; min-width: 0; overflow-wrap: anywhere">{citation(o)}</p>
              <button type="button" class="btn fd-ui--button" onclick={() => copy(o)}><Arrow kind="copy" />{copied === o.id ? 'Copied' : 'Copy citation'}</button>
            </div>
          {/if}
        </article>
      {/each}
    </div>
    {#if !items.length}<p class="fd-body muted">Nothing of this type yet.</p>{/if}

    <h2 class="fd-eyebrow muted" style="margin: 0; padding-top: 24px">Data this program builds on</h2>
    <div style="border: 1px solid var(--fr-border); border-radius: 6px; padding: 20px 24px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px">
      <span style="display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 999 1 420px">
        <span class="fd-heading-sm"><em>Hydra</em> calcium-imaging and tracking recordings</span>
        <span class="fd-body-sm muted">Published by its original authors on Dryad. Please cite their dataset, not this site.</span>
      </span>
      <a href={site.dryad} class="fd-mono" style="overflow-wrap: anywhere">doi:10.5061/dryad.h9w0vt4q3</a>
    </div>
  </div>
</section>
