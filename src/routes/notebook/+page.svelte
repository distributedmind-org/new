<script>
  import { site } from '$lib/data/site.js';
  import Arrow from '$lib/components/Arrow.svelte';
  let { data } = $props();

  const entries = $derived(data.entries);
  const featured = $derived(entries[0]);
  const allTags = $derived(['All', ...new Set(entries.flatMap((e) => e.tags))]);
  let tag = $state('All');
  const shown = $derived(entries.filter((e) => tag === 'All' || e.tags.includes(tag)));
  const groups = $derived.by(() => {
    const out = [];
    for (const e of shown) {
      let g = out.find((x) => x.month === e.month);
      if (!g) out.push((g = { month: e.month, items: [] }));
      g.items.push(e);
    }
    return out;
  });
</script>

<svelte:head>
  <title>Lab notebook · Distributed Mind</title>
  <meta name="description" content="Field notes, sketches, reading notes and progress on the Distributed Mind program. Every entry is published in full on Substack." />
  <meta property="og:title" content="Lab notebook · Distributed Mind" />
</svelte:head>

<section style="padding-top: clamp(40px, 6vw, 88px); padding-bottom: clamp(32px, 4vw, 56px); border-bottom: 1px solid var(--fr-border)">
  <div class="wrap" style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 32px">
    <div style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
      <p class="fd-eyebrow muted" style="margin: 0">Lab notebook</p>
      <h1 class="fd-heading-xl" style="margin: 0; max-width: 24ch">Field notes, written as the work happens.</h1>
      <p class="fd-body fd-prose muted" style="margin: 0">Sketches, reading notes, dead ends and progress on the program. Every entry is published in full on Substack; this page keeps the index.</p>
    </div>
    <div class="card" style="flex: 1 1 320px; padding: 24px; display: flex; flex-direction: column; gap: 12px">
      <p class="fd-heading-sm" style="margin: 0">Get each entry by email</p>
      <p class="fd-body-sm muted" style="margin: 0">New entries go out from Substack. You can also follow along in the Substack app.</p>
      <div style="padding-top: 4px"><a href={site.substack + 'subscribe'} class="btn fd-ui--button">Subscribe on Substack<Arrow kind="out" size={14} /></a></div>
    </div>
  </div>
</section>

{#if entries.length}
  <section aria-labelledby="latest" style="padding-top: clamp(40px, 5vw, 64px)">
    <div class="wrap" style="display: flex; flex-direction: column; gap: 16px">
      <h2 id="latest" class="fd-eyebrow muted" style="margin: 0">Latest entry</h2>
      <a href={featured.link} style="display: flex; flex-wrap: wrap; border: 1px solid var(--fr-border); border-radius: 6px; overflow: hidden; text-decoration: none; color: var(--fr-text); background: var(--fr-bg)">
        {#if featured.image}
          <img src={featured.image} alt="" loading="lazy" style="flex: 1 1 420px; min-width: 0; width: 420px; aspect-ratio: 1456 / 1048; object-fit: cover; display: block" />
        {/if}
        <span style="flex: 1 1 420px; min-width: 0; padding: clamp(24px, 3vw, 40px); display: flex; flex-direction: column; justify-content: center; gap: 14px">
          <span class="fd-eyebrow accent">Notebook · {featured.date}</span>
          <span class="fd-heading-lg">{featured.title}</span>
          {#if featured.excerpt}<span class="fd-body muted">{featured.excerpt}</span>{/if}
          {#if featured.tags.length}<span style="display: flex; flex-wrap: wrap; gap: 8px">{#each featured.tags as t}<span class="tag fd-ui-sm">{t}</span>{/each}</span>{/if}
          <span class="fd-ui accent" style="display: inline-flex; align-items: center; gap: 6px">Read on Substack<Arrow kind="out" size={14} /></span>
        </span>
      </a>
    </div>
  </section>

  <section aria-labelledby="all" style="padding-top: clamp(40px, 5vw, 64px); padding-bottom: clamp(56px, 7vw, 104px)">
    <div class="wrap" style="display: flex; flex-direction: column; gap: 24px">
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
        <h2 id="all" class="fd-heading-lg" style="margin: 0">All entries</h2>
        {#if allTags.length > 1}
          <div role="group" aria-label="Filter by tag" style="display: flex; flex-wrap: wrap; gap: 8px">
            {#each allTags as t}
              <button type="button" class="chip fd-ui-sm" aria-pressed={t === tag} onclick={() => (tag = t)}>{t}</button>
            {/each}
          </div>
        {/if}
      </div>
      <div style="display: flex; flex-direction: column; gap: 24px">
        {#each groups as g}
          <div style="display: flex; flex-direction: column">
            <h3 class="fd-eyebrow muted" style="margin: 0; padding-bottom: 8px; border-bottom: 1px solid var(--fr-border-strong)">{g.month}</h3>
            {#each g.items as e}
              <a href={e.link} class="entry-row" style="display: grid; grid-template-columns: 140px minmax(0, 1fr) auto; gap: 8px 24px; align-items: baseline; padding: 20px 0; border-bottom: 1px solid var(--fr-border); text-decoration: none; color: var(--fr-text)">
                <span class="fd-mono muted">{e.date}</span>
                <span style="display: flex; flex-direction: column; gap: 6px; min-width: 0">
                  <span class="fd-heading-sm">{e.title}</span>
                  {#if e.excerpt}<span class="fd-body-sm muted">{e.excerpt}</span>{/if}
                  {#if e.tags.length}<span style="display: flex; flex-wrap: wrap; gap: 8px; padding-top: 2px">{#each e.tags as t}<span class="tag fd-ui-sm">{t}</span>{/each}</span>{/if}
                </span>
                <span class="fd-ui-sm accent" style="white-space: nowrap; display: inline-flex; align-items: center; gap: 6px">Substack<Arrow kind="out" size={12} /></span>
              </a>
            {/each}
          </div>
        {/each}
      </div>
      {#if !shown.length}<p class="fd-body muted">No entries with this tag yet.</p>{/if}
      <a href={site.substack + 'archive'} class="btn-quiet fd-ui--button" style="align-self: flex-start">Browse the full archive on Substack<Arrow kind="out" size={14} /></a>
    </div>
  </section>
{:else}
  <section style="padding-top: clamp(56px, 8vw, 120px); padding-bottom: clamp(56px, 8vw, 120px)">
    <div class="wrap">
      <div style="border: 1px dashed var(--fr-border-strong); border-radius: 6px; padding: clamp(32px, 5vw, 64px); display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px">
        <img class="only-light" src="/brand/dm-symbol-full-color.svg" alt="" width="72" height="72" />
        <img class="only-dark" src="/brand/dm-symbol-full-color-on-dark.svg" alt="" width="72" height="72" />
        <p class="fd-eyebrow muted" style="margin: 0">Notebook · entry 001</p>
        <h2 class="fd-heading-md" style="margin: 0">The first entry is on its way.</h2>
        <p class="fd-body muted" style="margin: 0; max-width: 52ch">Subscribe on Substack and it will arrive by email the day it’s published.</p>
        <a href={site.substack + 'subscribe'} class="btn fd-ui--button">Subscribe on Substack<Arrow kind="out" size={14} /></a>
      </div>
    </div>
  </section>
{/if}
