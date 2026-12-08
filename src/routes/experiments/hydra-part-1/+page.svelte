<script>
  import { site } from '$lib/data/site.js';
  import Arrow from '$lib/components/Arrow.svelte';
</script>

<svelte:head>
  <title>Hydra Part 1: contacts or chemistry · Distributed Mind</title>
  <meta name="description" content="A statistical model of the Hydra nerve net, grown from a 2025 electron-microscopy reconstruction, testing whether its inner net runs on contacts between neurons or on chemistry drifting between them." />
  <meta property="og:title" content="Hydra Part 1: contacts or chemistry · Distributed Mind" />
  <meta property="og:description" content="A statistical model of the Hydra nerve net, grown from a 2025 electron-microscopy reconstruction, testing whether its inner net runs on contacts between neurons or on chemistry drifting between them." />
</svelte:head>

<section style="padding-top: clamp(32px, 5vw, 64px); padding-bottom: clamp(32px, 4vw, 48px); border-bottom: 1px solid var(--fr-border)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 20px">
<nav aria-label="Breadcrumb" class="fd-ui-sm" style="color: var(--fr-muted); display: flex; flex-wrap: wrap; gap: 8px"><a href="/program">Program</a><span aria-hidden="true">/</span><a href="/program#experiments">Experiments</a><span aria-hidden="true">/</span><span>Hydra Part 1</span></nav>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px">
<p class="fd-eyebrow" style="color: var(--fr-accent)">Experiment 01 · Part 1 of 2</p>
<span class="pill fd-ui-sm"><span class="dot"></span>Planned · in design</span>
</div>
<h1 class="fd-heading-xl" style="max-width: 22ch">Hydra Part 1: contacts or chemistry</h1>
<p class="fd-body fd-prose">In 2025 the Yuste and Lichtman labs reconstructed part of <em>Hydra</em>’s inner nerve net under the electron microscope and proposed that it runs mostly on chemistry, not on contacts between neurons. This experiment tests that proposal with an open statistical model of the net, scored against real recordings.</p>
</div>
</section>

<div class="wrap" style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 56px; padding-top: clamp(32px, 5vw, 64px); padding-bottom: clamp(48px, 6vw, 88px)">

<article style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 48px">

<section style="display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">01</p>
<h2 class="fd-heading-md">Question</h2>
<p class="fd-body fd-prose">The reconstruction found that neurons in <em>Hydra</em>’s endoderm meet at tip-to-tip junctions the authors call handshakes, that those junctions hold almost no vesicles, and that most vesicles sit far from any other neuron. The authors concluded the net likely works as a non-synaptic, paracrine chemical network. That conclusion comes from structure. The question here is functional: can a model that signals only through contacts reproduce the activity recorded from living animals, or does it need chemistry drifting between cells as well?</p>
</section>

<section style="display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">02</p>
<h2 class="fd-heading-md">Hypothesis</h2>
<p class="fd-body fd-prose">Following the authors’ prediction: nets that add neuropeptide signaling will match the recorded activity better than contact-only nets with the same number of tunable settings, across most of the generated nets and most of the plausible peptide settings.</p>
<p class="fd-body-sm" style="background: var(--fr-accent-hover); border: 1px solid var(--fr-border); border-radius: 6px; padding: 14px 16px; color: var(--fr-text); max-width: 68ch">Nothing is preregistered yet. The exact measures and the decision rule will be fixed in a preregistration on OSF before the held-back recordings are opened.</p>
</section>

<section style="display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">03</p>
<h2 class="fd-heading-md">Data used</h2>
<dl class="fd-body" style="margin: 0; display: flex; flex-direction: column; gap: 16px; max-width: 68ch">
<div style="display: flex; flex-direction: column; gap: 2px"><dt style="font-weight: 600">Structure</dt><dd style="margin: 0; color: var(--fr-muted)">Zhang et al., 2025, <em>Current Biology</em>, <a href="https://doi.org/10.1016/j.cub.2025.10.001" class="fd-mono-inline">doi:10.1016/j.cub.2025.10.001</a>. A partial electron-microscopy reconstruction of the endodermal nerve net: 20 complete neurons, 20 incomplete segments and every vesicle, from one small animal. Data open on <a href="https://bossdb.org/project/zhang2025">BossDB</a> (CC BY 4.0). It is not a full wiring map, so the model grows nets from the rules it shows.</dd></div>
<div style="display: flex; flex-direction: column; gap: 2px"><dt style="font-weight: 600">Recordings</dt><dd style="margin: 0; color: var(--fr-muted)">Published calcium-imaging and tracking data on Dryad, <a href={site.dryad} class="fd-mono-inline">doi:10.5061/dryad.h9w0vt4q3</a>, split by animal into a tuning set and a held-back set.</dd></div>
<div style="display: flex; flex-direction: column; gap: 2px"><dt style="font-weight: 600">Peptides</dt><dd style="margin: 0; color: var(--fr-muted)">The <em>Hydra</em> neuropeptide network (<em>PLOS Computational Biology</em>): which neurons make which peptides.</dd></div>
</dl>
</section>

<section style="display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">04</p>
<h2 class="fd-heading-md">Method, in plain language</h2>
<ol class="fd-body fd-prose" style="margin: 0; padding-left: 1.4em; display: flex; flex-direction: column; gap: 10px">
<li>Reproduce the paper’s published findings from the raw data first, so every later number rests on a checked pipeline.</li>
<li>Measure the rules from the reconstructed neurons: types, how far each type reaches, which types touch, and where the vesicles sit.</li>
<li>Grow many full nets from those rules, a statistical connectome rather than one map, and check the rules can predict reconstructed neurons they were not fitted on.</li>
<li>Run every net two ways: <strong>A</strong>, signals through contacts only, and <strong>B</strong>, contacts plus peptides drifting between cells. A simple reflex model is the control.</li>
<li>Tune shared settings on the tuning recordings only, run once on the held-back recordings, and report the result whichever way it falls.</li>
</ol>
</section>

<figure style="margin: 0; display: flex; flex-direction: column; gap: 12px">
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: clamp(20px, 3vw, 32px); display: flex; flex-wrap: wrap; align-items: center; gap: 20px">
<div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
<div style="background: var(--fr-bg); border: 1px solid var(--fr-border-strong); border-radius: 4px; padding: 12px 14px; display: flex; align-items: center; gap: 10px"><span aria-hidden="true" style="width: 12px; height: 12px; border-radius: 2px; background: var(--fr-series-1); flex: none"></span><span class="fd-ui"><strong>A</strong> · contacts only</span></div>
<div style="background: var(--fr-bg); border: 1px solid var(--fr-border-strong); border-radius: 4px; padding: 12px 14px; display: flex; align-items: center; gap: 10px"><span aria-hidden="true" style="width: 12px; height: 12px; border-radius: 50%; background: var(--fr-series-2); flex: none"></span><span class="fd-ui"><strong>B</strong> · contacts + peptides</span></div>
<div style="background: var(--fr-bg); border: 1px dashed var(--fr-border-strong); border-radius: 4px; padding: 12px 14px; display: flex; align-items: center; gap: 10px"><span aria-hidden="true" style="width: 12px; height: 12px; border: 2px solid var(--fr-muted); flex: none"></span><span class="fd-ui"><strong>C</strong> · reflex control</span></div>
</div>
<svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" style="color: var(--fr-muted); flex: none"><path d="M2 12h34M28 4l8 8-8 8"/></svg>
<div style="flex: 1 1 220px; background: var(--fr-bg); border: 1px solid var(--fr-border-strong); border-radius: 4px; padding: 16px; display: flex; flex-direction: column; gap: 6px">
<span class="fd-eyebrow" style="color: var(--fr-muted)">Scored once</span>
<span class="fd-ui">Against held-back calcium-imaging recordings, using the preregistered rule</span>
</div>
</div>
<figcaption class="fd-caption" style="color: var(--fr-muted); max-width: 72ch"><span class="fd-mono-inline" style="color: var(--fr-text)">Fig. 1</span> Study design. Every generated net runs two ways, plus a reflex control, and each is scored once against recordings it was never tuned on. Marker shapes as well as colours tell the models apart.</figcaption>
</figure>

<figure style="margin: 0; display: flex; flex-direction: column; gap: 12px">
<div style="border: 1px dashed var(--fr-border-strong); border-radius: 6px; min-height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px; text-align: center">
<span class="fd-eyebrow" style="color: var(--fr-muted)">Result figure</span>
<span class="fd-body-sm" style="color: var(--fr-muted); max-width: 40ch">Model activity against recorded activity, added after the run.</span>
</div>
<figcaption class="fd-caption" style="color: var(--fr-muted)"><span class="fd-mono-inline" style="color: var(--fr-text)">Fig. 2</span> [Caption written with the result.]</figcaption>
</figure>

<section style="display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">05</p>
<h2 class="fd-heading-md">What this can and can’t show</h2>
<p class="fd-body fd-prose">This models a nerve net, not a whole animal. A good match would show that a mechanism is enough to produce lifelike activity patterns in the model. It would not show that <em>Hydra</em> itself works that way.</p>
<p class="fd-body fd-prose">The nets are estimates, and the limits are stated up front: the rules come from one small animal and about half of its endoderm; twenty neurons may not show the true mix of types; the ectoderm is not covered, though the paper reports processes crossing between the layers; nobody yet knows what handshakes do; peptide spread rates are unmeasured; and <em>Hydra</em> rebuilds its nerve net every few weeks, so any map is a snapshot.</p>
<p class="fd-body fd-prose">The long-term aim is an open, statistically built model of the whole <em>Hydra</em> nerve net. It will not be exact. It will be documented, released under the MIT licence, and built so others can test it, improve it and replace pieces of it.</p>
</section>

</article>

<aside class="aside-first" aria-label="Status and outputs" style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 24px">
<section style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 24px; display: flex; flex-direction: column; gap: 16px">
<h2 class="fd-eyebrow" style="color: var(--fr-muted)">Status</h2>
<ol aria-label="Status timeline" style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column">
<li aria-current="step" style="display: flex; gap: 14px"><span style="display: flex; flex-direction: column; align-items: center"><span style="width: 14px; height: 14px; border-radius: 50%; border: 3px solid var(--fr-progress-fill); background: var(--fr-bg); margin-top: 3px"></span><span style="width: 2px; flex: 1; min-height: 24px; background: var(--fr-progress-track)"></span></span><span style="display: flex; flex-direction: column; gap: 2px; padding-bottom: 14px"><span class="fd-ui" style="font-weight: 600">Gather and check</span><span class="fd-ui-sm" style="color: var(--fr-accent)">Now: data, layers, reproduction</span></span></li>
<li style="display: flex; gap: 14px"><span style="display: flex; flex-direction: column; align-items: center"><span style="width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--fr-border-strong); background: var(--fr-bg); margin-top: 3px"></span><span style="width: 2px; flex: 1; min-height: 24px; background: var(--fr-progress-track)"></span></span><span style="display: flex; flex-direction: column; gap: 2px; padding-bottom: 14px"><span class="fd-ui">Measure and grow</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Rules, then validated nets</span></span></li>
<li style="display: flex; gap: 14px"><span style="display: flex; flex-direction: column; align-items: center"><span style="width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--fr-border-strong); background: var(--fr-bg); margin-top: 3px"></span><span style="width: 2px; flex: 1; min-height: 24px; background: var(--fr-progress-track)"></span></span><span style="display: flex; flex-direction: column; gap: 2px; padding-bottom: 14px"><span class="fd-ui">Preregister and run</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Once, on held-back data</span></span></li>
<li style="display: flex; gap: 14px"><span style="display: flex; flex-direction: column; align-items: center"><span style="width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--fr-border-strong); background: var(--fr-bg); margin-top: 3px"></span><span style="width: 2px; flex: 1; min-height: 24px; background: var(--fr-progress-track)"></span></span><span style="display: flex; flex-direction: column; gap: 2px; padding-bottom: 14px"><span class="fd-ui">Archive</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Stress-test, then code and nets to Zenodo</span></span></li>
<li style="display: flex; gap: 14px"><span style="display: flex; flex-direction: column; align-items: center"><span style="width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--fr-border-strong); background: var(--fr-bg); margin-top: 3px"></span></span><span style="display: flex; flex-direction: column; gap: 2px"><span class="fd-ui">Write-up</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Preprint and a notebook post</span></span></li>
</ol>
</section>

<section style="border: 1px solid var(--fr-border); border-radius: 6px; padding: 24px; display: flex; flex-direction: column; gap: 4px">
<h2 class="fd-eyebrow" style="color: var(--fr-muted); padding-bottom: 8px">Outputs</h2>
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--fr-border)"><span class="fd-ui">Preregistration</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Not yet posted</span></div>
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--fr-border)"><span class="fd-ui">Code</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Not yet released</span></div>
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--fr-border)"><span class="fd-ui">Data DOI</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Not yet archived</span></div>
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--fr-border)"><span class="fd-ui">Preprint</span><span class="fd-ui-sm" style="color: var(--fr-muted)">Not yet written</span></div>
<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px 0 4px"><span class="fd-ui-sm" style="color: var(--fr-muted)">Source reconstruction</span><a href="https://doi.org/10.1016/j.cub.2025.10.001" class="fd-mono" style="overflow-wrap: anywhere">doi:10.1016/j.cub.2025.10.001</a><span class="fd-ui-sm" style="color: var(--fr-muted); padding-top: 8px">Source recordings</span><a href={site.dryad} class="fd-mono" style="overflow-wrap: anywhere">doi:10.5061/dryad.h9w0vt4q3</a></div>
<a href="/outputs" class="btn-quiet fd-ui--button" style="margin-top: 12px; justify-content: center"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5" y="5" width="8" height="9" rx="1"/><path d="M3 11V3a1 1 0 0 1 1-1h6"/></svg>Cite this experiment</a>
</section>

<a href="https://distmind.substack.com/" style="display: flex; flex-direction: column; gap: 6px; padding: 20px 24px; border: 1px solid var(--fr-border); border-radius: 6px; text-decoration: none; color: var(--fr-text)">
<span class="fd-eyebrow" style="color: var(--fr-muted)">Follow along</span>
<span class="fd-heading-sm">Notebook entries for this experiment</span>
<span class="fd-ui" style="color: var(--fr-accent); display: inline-flex; align-items: center; gap: 6px">On Substack<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 11L11 5M6 5h5v5"/></svg></span>
</a>
</aside>
</div>

<section style="border-top: 1px solid var(--fr-border); padding-top: clamp(40px, 5vw, 64px); padding-bottom: clamp(48px, 6vw, 88px)">
<div class="wrap">
<a href="/program#experiments" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 28px; border: 1px solid var(--fr-border); border-radius: 6px; background: var(--fr-surface); text-decoration: none; color: var(--fr-text)">
<span style="display: flex; flex-direction: column; gap: 8px; min-width: 0"><span class="fd-eyebrow" style="color: var(--fr-muted)">Next · Part 2 of 2</span><span class="fd-heading-md">The model in a physical body</span><span class="fd-body-sm" style="color: var(--fr-muted)">After more experiments in simulation, real non-simulated robotics. The details are still open, and others are welcome to experiment with the model in hardware.</span></span>
<span class="pill fd-ui-sm"><span class="dot"></span>Planned</span>
</a>
</div>
</section>
