<script>
  import { site } from '$lib/data/site.js';
  import Arrow from '$lib/components/Arrow.svelte';
  let { data } = $props();
</script>

<svelte:head>
  <title>Distributed Mind · Intelligence without a center</title>
  <meta name="description" content="An independent, open research program asking how little central control a system can have and still behave adaptively. First up: the Hydra nerve net." />
  <meta property="og:title" content="Distributed Mind" />
  <meta property="og:description" content="An independent, open research program on decentralized control, starting with the Hydra nerve net." />
</svelte:head>

<section aria-labelledby="mission" style="padding-top: clamp(48px, 8vw, 112px); padding-bottom: clamp(48px, 6vw, 88px)">
<div class="wrap" style="display: flex; flex-wrap: wrap; align-items: center; gap: 48px">
<div style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 24px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">Independent · open research program</p>
<h1 id="mission" class="fd-display">Intelligence without a center.</h1>
<p class="fd-body fd-prose">Distributed Mind asks how little central control a system can have and still behave adaptively. I’ll test that with small, open models, each preregistered before its test data is opened, starting with an animal that has no brain at all.</p>
<p class="fd-body" style="color: var(--fr-muted); max-width: 64ch">What I’m studying: <em>Hydra</em> is a freshwater animal about a centimetre long. It has no brain, only a diffuse net of neurons, yet it contracts, stretches and feeds in coordinated ways. My first experiment tests a prediction the Yuste and Lichtman labs made in 2025: that part of that net runs on chemistry drifting between neurons rather than on contacts between them.</p>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px 24px; padding-top: 8px">
<a href="/experiments/hydra-part-1" class="btn fd-ui--button">Read the current experiment<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
<a href="/program" class="fd-ui">How the program works</a>
</div>
</div>
<div style="flex: 1 1 260px; display: flex; justify-content: center">
<img class="only-light hero-mark" src="/brand/dm-mark-bleed-in.svg" alt="" width="260" height="260" style="width: 260px; height: 260px" />
<img class="only-dark hero-mark" src="/brand/dm-mark-bleed-in-on-dark.svg" alt="" width="260" height="260" style="width: 260px; height: 260px" />
</div>
</div>
</section>

<section aria-labelledby="current" style="background: var(--fr-surface); border-top: 1px solid var(--fr-border); border-bottom: 1px solid var(--fr-border); padding-top: clamp(48px, 5vw, 72px); padding-bottom: clamp(48px, 5vw, 72px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 20px">
<h2 id="current" class="fd-eyebrow" style="color: var(--fr-muted)">Current experiment</h2>
<article style="background: var(--fr-bg); border: 1px solid var(--fr-border); border-radius: 6px; padding: clamp(24px, 3vw, 36px); display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-accent)">Experiment 01 · Part 1 of 2</p>
<span class="pill fd-ui-sm"><span class="dot"></span>Planned · in design</span>
</div>
<h3 class="fd-heading-lg"><a href="/experiments/hydra-part-1" style="color: var(--fr-text); text-decoration: none">Hydra Part 1: contacts or chemistry</a></h3>
<p class="fd-body" style="color: var(--fr-muted); max-width: 72ch">A statistical model of <em>Hydra</em>’s inner nerve net, grown from a 2025 electron-microscopy reconstruction, run with signals through contacts only and with neuropeptides drifting between cells. Both get scored against published calcium-imaging recordings.</p>
<ol class="steps" aria-label="Status timeline" style="list-style: none; margin: 8px 0 0; padding: 0">
<li aria-current="step" style="border-top: 4px solid var(--fr-progress-fill); padding-top: 12px; display: flex; flex-direction: column; gap: 4px">
<span class="fd-eyebrow" style="color: var(--fr-accent)">01 · Gather and check</span>
<span class="fd-body-sm" style="color: var(--fr-text)">Now</span>
</li>
<li style="border-top: 4px solid var(--fr-progress-track); padding-top: 12px; display: flex; flex-direction: column; gap: 4px">
<span class="fd-eyebrow" style="color: var(--fr-muted)">02 · Measure and grow</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Not started</span>
</li>
<li style="border-top: 4px solid var(--fr-progress-track); padding-top: 12px; display: flex; flex-direction: column; gap: 4px">
<span class="fd-eyebrow" style="color: var(--fr-muted)">03 · Preregister and run</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Not started</span>
</li>
<li style="border-top: 4px solid var(--fr-progress-track); padding-top: 12px; display: flex; flex-direction: column; gap: 4px">
<span class="fd-eyebrow" style="color: var(--fr-muted)">04 · Archive</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Not started</span>
</li>
<li style="border-top: 4px solid var(--fr-progress-track); padding-top: 12px; display: flex; flex-direction: column; gap: 4px">
<span class="fd-eyebrow" style="color: var(--fr-muted)">05 · Write-up</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Not started</span>
</li>
</ol>
<a href="/experiments/hydra-part-1" class="fd-ui" style="padding-top: 8px; display: inline-flex; align-items: center; gap: 8px; align-self: flex-start">Read the experiment<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
</article>
</div>
</section>

<section aria-labelledby="notebook" style="padding-top: clamp(48px, 6vw, 88px); padding-bottom: clamp(32px, 4vw, 48px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px">
<h2 id="notebook" class="fd-heading-lg">From the lab notebook</h2>
<a href="https://distmind.substack.com/" class="fd-ui" style="display: inline-flex; align-items: center; gap: 6px">All entries on Substack<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 11L11 5M6 5h5v5"/></svg></a>
</div>
{#if data.latest.length}
<div class="cols-3">
{#each data.latest as e}
<a href={e.link} style="display: flex; flex-direction: column; gap: 12px; padding: 24px; border: 1px solid var(--fr-border); border-radius: 6px; background: var(--fr-surface); text-decoration: none; color: var(--fr-text)">
<span class="fd-eyebrow" style="color: var(--fr-muted)">Notebook · {e.date}</span>
<span class="fd-heading-sm">{e.title}</span>
{#if e.excerpt}<span class="fd-body-sm" style="color: var(--fr-muted)">{e.excerpt}</span>{/if}
{#if e.tags.length}<span style="display: flex; flex-wrap: wrap; gap: 8px; padding-top: 4px">{#each e.tags.slice(0, 3) as t}<span class="tag fd-ui-sm">{t}</span>{/each}</span>{/if}
</a>
{/each}
</div>
{:else}
<div style="border: 1px dashed var(--fr-border-strong); border-radius: 6px; padding: 28px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
<span style="display: flex; flex-direction: column; gap: 6px"><span class="fd-heading-sm">The first entry is on its way.</span><span class="fd-body-sm" style="color: var(--fr-muted)">Subscribe on Substack and it will arrive by email the day it’s published.</span></span>
<a href={site.substack + 'subscribe'} class="btn fd-ui--button">Subscribe on Substack<Arrow kind="out" size={14} /></a>
</div>
{/if}
</div>
</section>

<section aria-labelledby="elsewhere" style="padding-top: clamp(32px, 4vw, 48px); padding-bottom: clamp(56px, 7vw, 104px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 20px">
<h2 id="elsewhere" class="fd-eyebrow" style="color: var(--fr-muted)">Working in the open</h2>
<div class="cols-4">
<a href="https://distmind.substack.com/" style="display: flex; flex-direction: column; gap: 8px; padding: 20px; border: 1px solid var(--fr-border); border-radius: 6px; text-decoration: none; color: var(--fr-text)">
<span style="display: flex; justify-content: space-between; align-items: center"><span class="fd-eyebrow" style="color: var(--fr-muted)">Substack</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" style="color: var(--fr-accent)"><path d="M5 11L11 5M6 5h5v5"/></svg></span>
<span class="fd-heading-sm">Lab notebook</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Field notes, sketches and progress, as it happens.</span>
</a>
<a href="https://github.com/distributedmind-org" style="display: flex; flex-direction: column; gap: 8px; padding: 20px; border: 1px solid var(--fr-border); border-radius: 6px; text-decoration: none; color: var(--fr-text)">
<span style="display: flex; justify-content: space-between; align-items: center"><span class="fd-eyebrow" style="color: var(--fr-muted)">GitHub</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" style="color: var(--fr-accent)"><path d="M5 11L11 5M6 5h5v5"/></svg></span>
<span class="fd-heading-sm">Code</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Every model, with run-it-yourself instructions, as each one is released.</span>
</a>
<a href={site.osf} style="display: flex; flex-direction: column; gap: 8px; padding: 20px; border: 1px solid var(--fr-border); border-radius: 6px; text-decoration: none; color: var(--fr-text)">
<span style="display: flex; justify-content: space-between; align-items: center"><span class="fd-eyebrow" style="color: var(--fr-muted)">OSF</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" style="color: var(--fr-accent)"><path d="M5 11L11 5M6 5h5v5"/></svg></span>
<span class="fd-heading-sm">Preregistrations</span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Each plan gets posted before the test data is touched.</span>
</a>
<a href={site.orcid ? "https://orcid.org/" + site.orcid : "https://orcid.org/"} style="display: flex; flex-direction: column; gap: 8px; padding: 20px; border: 1px solid var(--fr-border); border-radius: 6px; text-decoration: none; color: var(--fr-text)">
<span style="display: flex; justify-content: space-between; align-items: center"><span class="fd-eyebrow" style="color: var(--fr-muted)">ORCID</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" style="color: var(--fr-accent)"><path d="M5 11L11 5M6 5h5v5"/></svg></span>
<span class="fd-heading-sm">Researcher iD</span>
<span class="fd-mono" style="color: var(--fr-muted)">{site.orcid || "iD coming soon"}</span>
</a>
</div>
</div>
</section>
