<script>
  import { site } from '$lib/data/site.js';
  import Arrow from '$lib/components/Arrow.svelte';
</script>

<svelte:head>
  <title>Program · Distributed Mind</title>
  <meta name="description" content="How little central control can a system have and still behave adaptively? The question, the approach, and every experiment with its status." />
  <meta property="og:title" content="Program · Distributed Mind" />
  <meta property="og:description" content="How little central control can a system have and still behave adaptively? The question, the approach, and every experiment with its status." />
</svelte:head>

<section style="padding-top: clamp(40px, 6vw, 88px); padding-bottom: clamp(40px, 5vw, 56px); border-bottom: 1px solid var(--fr-border)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 16px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">Program</p>
<h1 class="fd-heading-xl" style="max-width: 26ch">How little central control can a system have and still behave adaptively?</h1>
<p class="fd-body fd-prose" style="color: var(--fr-muted)">That’s the one question this program asks. Each experiment takes a living system with little or no central control, builds the smallest open model that might explain how it behaves, and tests that model against real recordings.</p>
</div>
</section>

<section aria-labelledby="approach" style="padding-top: clamp(48px, 5vw, 64px); padding-bottom: clamp(48px, 5vw, 64px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 24px">
<h2 id="approach" class="fd-heading-lg">The approach</h2>
<figure style="margin: 0; display: flex; flex-direction: column; gap: 12px">
<div class="cols-2">
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 28px; display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">The usual picture</p>
<h3 class="fd-heading-sm">One big controller</h3>
<svg role="img" aria-label="One central node connected to six outer nodes, like spokes on a wheel." width="220" height="120" viewBox="0 0 220 120" fill="none" stroke="currentColor" stroke-width="1.5" style="color: var(--fr-muted)"><path d="M110 60L40 22M110 60L40 98M110 60L180 22M110 60L180 98M110 60L30 60M110 60L190 60"/><circle cx="110" cy="60" r="14" style="fill: var(--fr-text); stroke: var(--fr-text)"/><circle cx="40" cy="22" r="6" style="fill: var(--fr-bg)"/><circle cx="40" cy="98" r="6" style="fill: var(--fr-bg)"/><circle cx="180" cy="22" r="6" style="fill: var(--fr-bg)"/><circle cx="180" cy="98" r="6" style="fill: var(--fr-bg)"/><circle cx="30" cy="60" r="6" style="fill: var(--fr-bg)"/><circle cx="190" cy="60" r="6" style="fill: var(--fr-bg)"/></svg>
<p class="fd-body-sm" style="color: var(--fr-muted)">A center decides, and the parts carry out its orders. Take the center away and the whole thing stops.</p>
</div>
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 28px; display: flex; flex-direction: column; gap: 12px">
<p class="fd-eyebrow" style="color: var(--fr-accent)">The question here</p>
<h3 class="fd-heading-sm">Many small agents</h3>
<svg role="img" aria-label="Eight equal nodes, each linked only to its neighbours, with no center." width="220" height="120" viewBox="0 0 220 120" fill="none" stroke="currentColor" stroke-width="1.5" style="color: var(--fr-accent)"><path d="M30 30L80 20L135 34L190 22M30 30L45 82L100 96L150 84L192 92M80 20L100 96M135 34L150 84M80 20L45 82M135 34L100 96M190 22L192 92M190 22L150 84"/><circle cx="30" cy="30" r="6" style="fill: var(--fr-bg)"/><circle cx="80" cy="20" r="6" style="fill: var(--fr-bg)"/><circle cx="135" cy="34" r="6" style="fill: var(--fr-bg)"/><circle cx="190" cy="22" r="6" style="fill: var(--fr-bg)"/><circle cx="45" cy="82" r="6" style="fill: var(--fr-bg)"/><circle cx="100" cy="96" r="6" style="fill: var(--fr-bg)"/><circle cx="150" cy="84" r="6" style="fill: var(--fr-bg)"/><circle cx="192" cy="92" r="6" style="fill: var(--fr-bg)"/></svg>
<p class="fd-body-sm" style="color: var(--fr-muted)">Each part follows simple local rules and talks only to its neighbours. Nobody is in charge. How much adaptive behavior can still come out of that?</p>
</div>
</div>
<figcaption class="fd-caption" style="color: var(--fr-muted)"><span class="fd-mono-inline" style="color: var(--fr-text)">Fig. 1</span> Two ways to organize behavior. The program studies the right-hand kind, and asks how far it can go.</figcaption>
</figure>
<p class="fd-body fd-prose">The first animal is <em>Hydra</em>. It has no brain at all, only a diffuse net of neurons, yet it moves and feeds in coordinated ways. That makes it a clean test case: whatever coordination it shows has to come from the net itself.</p>
<p class="fd-body-sm" style="background: var(--fr-accent-hover); border: 1px solid var(--fr-border); border-radius: 6px; padding: 14px 16px; max-width: 68ch">The aim is lifelike, adaptive behavior in models, checked against real data. Not a simulation of life, and not a brain.</p>
</div>
</section>

<section id="experiments" aria-labelledby="exp-h" style="border-top: 1px solid var(--fr-border); padding-top: clamp(48px, 5vw, 64px); padding-bottom: clamp(56px, 7vw, 104px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 24px">
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
<h2 id="exp-h" class="fd-heading-lg">Experiments</h2>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
<span class="fd-ui-sm" style="color: var(--fr-muted); padding-right: 4px">Status key</span>
<span class="pill fd-ui-sm"><span class="dot"></span>Planned</span>
<span class="pill pill-prereg fd-ui-sm"><span class="dot"></span>Preregistered</span>
<span class="pill pill-running fd-ui-sm"><span class="dot"></span>Running</span>
<span class="pill pill-published fd-ui-sm"><span class="dot"></span>Published</span>
</div>
</div>
<div style="display: flex; flex-direction: column; border-top: 1px solid var(--fr-border-strong)">
<a href="/experiments/hydra-part-1" class="exp-row" style="display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 8px 24px; align-items: start; padding: 24px 0; border-bottom: 1px solid var(--fr-border); text-decoration: none; color: var(--fr-text)">
<span class="fd-metric" style="color: var(--fr-accent)">01</span>
<span style="display: flex; flex-direction: column; gap: 6px; min-width: 0"><span class="fd-heading-md">Hydra Part 1: wiring vs chemistry</span><span class="fd-body-sm" style="color: var(--fr-muted); max-width: 70ch">A statistical model of <em>Hydra</em>’s inner nerve net, grown from a 2025 electron-microscopy reconstruction, testing the published prediction that it runs on chemistry rather than contacts.</span></span>
<span class="pill fd-ui-sm"><span class="dot"></span>Planned · in design</span>
</a>
<div class="exp-row" style="display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 8px 24px; align-items: start; padding: 24px 0; border-bottom: 1px solid var(--fr-border)">
<span class="fd-metric" style="color: var(--fr-muted)">02</span>
<span style="display: flex; flex-direction: column; gap: 6px; min-width: 0"><span class="fd-heading-md">Hydra Part 2: the model in a body</span><span class="fd-body-sm" style="color: var(--fr-muted); max-width: 70ch">After more experiments in simulation, the model moves into real, non-simulated robotics. The details are still open.</span></span>
<span class="pill fd-ui-sm"><span class="dot"></span>Planned</span>
</div>
</div>
<h3 class="fd-eyebrow" style="color: var(--fr-muted); padding-top: 16px">Parked, not dropped</h3>
<div class="cols-2">
<div style="border: 1px dashed var(--fr-border-strong); border-radius: 6px; padding: 20px 24px; display: flex; flex-direction: column; gap: 8px">
<span style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span class="fd-heading-sm">Privacy camera study</span><span class="pill pill-parked fd-ui-sm">Parked</span></span>
<span class="fd-body-sm" style="color: var(--fr-muted)">Does meaning-only camera output keep what an ethnographer needs, compared with normal video?</span>
</div>
<div style="border: 1px dashed var(--fr-border-strong); border-radius: 6px; padding: 20px 24px; display: flex; flex-direction: column; gap: 8px">
<span style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span class="fd-heading-sm">BEAM robot</span><span class="pill pill-parked fd-ui-sm">Parked</span></span>
<span class="fd-body-sm" style="color: var(--fr-muted)">A fun build and public demo. Its reflex control already lives in Part 1, as a simulation.</span>
</div>
</div>
<p class="fd-body-sm" style="color: var(--fr-muted); padding-top: 8px">Requests for papers and data go out as needed. Sharing results with the labs that study these animals waits until Part 1 is finished.</p>
</div>
</section>
