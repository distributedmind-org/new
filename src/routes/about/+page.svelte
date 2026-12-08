<script>
  import { site } from '$lib/data/site.js';
  import Arrow from '$lib/components/Arrow.svelte';
</script>

<svelte:head>
  <title>About · Distributed Mind</title>
  <meta name="description" content="Ezra Shively-Stjarna: design researcher, builder and independent researcher in computational neuroscience, and how the program works." />
  <meta property="og:title" content="About · Distributed Mind" />
  <meta property="og:description" content="Ezra Shively-Stjarna: design researcher, builder and independent researcher in computational neuroscience, and how the program works." />
</svelte:head>

<section aria-labelledby="hi" style="padding-top: clamp(40px, 6vw, 88px); padding-bottom: clamp(48px, 5vw, 72px)">
<div class="wrap" style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 56px">
<figure style="flex: 1 1 340px; max-width: 440px; margin: 0; display: flex; flex-direction: column; gap: 10px">
<img src="/images/ezra-portrait.webp" width="880" height="1100" alt="Ezra Shively-Stjarna, smiling, in round glasses, in front of a large black-and-white city map." style="width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; object-position: 50% 35%; border-radius: 6px; border: 1px solid var(--fr-border); display: block">
<figcaption class="fd-caption" style="color: var(--fr-muted)">Ezra Shively-Stjarna</figcaption>
</figure>
<div style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 16px">
<p class="fd-eyebrow" style="color: var(--fr-muted)">About</p>
<h1 id="hi" class="fd-heading-xl">Hi, I’m Ezra.</h1>
<p class="fd-body fd-prose" style="padding-top: 4px">Distributed Mind is where I point my curiosity. The question is simple: how does a system with nobody in charge still act like it knows what it’s doing? This is my independent work in computational neuroscience, and I’m starting with one of the simplest nervous systems there is.</p>
<p class="fd-body" style="color: var(--fr-muted); max-width: 64ch">I’ve been a design researcher since 2004. I studied industrial design, earned a master’s in Italian history, then spent more than six years at Amazon doing ethnography inside DevOps, machine learning and AI teams. Different rooms, same habit. I watch how people and systems actually behave, not how the org chart says they should. I also build things: software, robotics, FDM printing and laser cutting. Off the clock it’s spreadsheets, post-rock and pugs. GY!BE!</p>
<p class="fd-body" style="color: var(--fr-muted); max-width: 64ch">Then I met <em>Hydra</em>. It’s a tiny freshwater animal with no brain, just a loose net of neurons, and it still coordinates. I wanted to know how. I’m insatiably curious and I love science, and this one got under my skin.</p>
<p class="fd-body" style="color: var(--fr-muted); max-width: 64ch">Most AI today assumes something has to be in charge: one model, one plan, one place where decisions get made. <em>Hydra</em> gets by without that. I want to know how far a system can go without a center, and what that could mean for the next generation of AI.</p>
<p class="fd-body" style="color: var(--fr-text); max-width: 64ch">This is a lab notebook. Follow along to track preregistrations, models and results as the work moves, and you can find my research on {#if site.orcid}<a href={"https://orcid.org/" + site.orcid}>ORCID</a>{:else}ORCID (my iD is on its way){/if}. Feedback and collaborators are welcome. If this sounds like your kind of question, <a href="https://distmind.substack.com/subscribe">subscribe</a> and say hi.</p>
</div>
</div>
</section>

<section aria-labelledby="how" style="border-top: 1px solid var(--fr-border); padding-top: clamp(48px, 5vw, 64px); padding-bottom: clamp(48px, 5vw, 64px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 12px">
<h2 id="how" class="fd-heading-lg">How the program works</h2>
<p class="fd-body" style="color: var(--fr-muted); max-width: 64ch">Every experiment runs the same five steps, in the same order.</p>
<ol class="steps" style="list-style: none; margin: 16px 0 0; padding: 0">
<li style="border-top: 4px solid var(--fr-border-strong); padding-top: 12px; display: flex; flex-direction: column; gap: 6px"><span class="fd-eyebrow" style="color: var(--fr-accent)">01</span><span class="fd-heading-sm">Preregister</span><span class="fd-body-sm" style="color: var(--fr-muted)">Write down the question, the measures and the decision rule, and post them on OSF before touching the test data.</span></li>
<li style="border-top: 4px solid var(--fr-border-strong); padding-top: 12px; display: flex; flex-direction: column; gap: 6px"><span class="fd-eyebrow" style="color: var(--fr-accent)">02</span><span class="fd-heading-sm">Build</span><span class="fd-body-sm" style="color: var(--fr-muted)">Code the models in the open on GitHub, tuned only on data set aside for tuning.</span></li>
<li style="border-top: 4px solid var(--fr-border-strong); padding-top: 12px; display: flex; flex-direction: column; gap: 6px"><span class="fd-eyebrow" style="color: var(--fr-accent)">03</span><span class="fd-heading-sm">Run</span><span class="fd-body-sm" style="color: var(--fr-muted)">Run each model once on the held-back data and apply the rule exactly as written.</span></li>
<li style="border-top: 4px solid var(--fr-border-strong); padding-top: 12px; display: flex; flex-direction: column; gap: 6px"><span class="fd-eyebrow" style="color: var(--fr-accent)">04</span><span class="fd-heading-sm">Archive</span><span class="fd-body-sm" style="color: var(--fr-muted)">Put code, outputs and data on Zenodo, each with a DOI.</span></li>
<li style="border-top: 4px solid var(--fr-border-strong); padding-top: 12px; display: flex; flex-direction: column; gap: 6px"><span class="fd-eyebrow" style="color: var(--fr-accent)">05</span><span class="fd-heading-sm">Write-up</span><span class="fd-body-sm" style="color: var(--fr-muted)">A preprint for researchers, and a plain-language entry in the notebook for everyone else.</span></li>
</ol>
</div>
</section>

<section aria-labelledby="commit" style="padding-top: clamp(32px, 4vw, 48px); padding-bottom: clamp(56px, 7vw, 96px)">
<div class="wrap" style="display: flex; flex-direction: column; gap: 28px">
<h2 id="commit" class="fd-heading-lg">Open-science commitments</h2>
<div class="cols-4">
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 24px; display: flex; flex-direction: column; gap: 10px">
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--fr-accent)"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>
<h3 class="fd-heading-sm">Plans before data</h3>
<p class="fd-body-sm" style="color: var(--fr-muted)">Every study will be preregistered before its test data is opened. Changes from the plan get reported, not buried.</p>
</div>
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 24px; display: flex; flex-direction: column; gap: 10px">
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--fr-accent)"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>
<h3 class="fd-heading-sm">Open code</h3>
<p class="fd-body-sm" style="color: var(--fr-muted)">Everything runs on your own machine, with written instructions and an open licence.</p>
</div>
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 24px; display: flex; flex-direction: column; gap: 10px">
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--fr-accent)"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>
<h3 class="fd-heading-sm">Citable everything</h3>
<p class="fd-body-sm" style="color: var(--fr-muted)">Data and code releases get DOIs, so anyone can cite them and build on them.</p>
</div>
<div style="background: var(--fr-surface); border: 1px solid var(--fr-border); border-radius: 6px; padding: 24px; display: flex; flex-direction: column; gap: 10px">
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--fr-accent)"><path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/></svg>
<h3 class="fd-heading-sm">Results either way</h3>
<p class="fd-body-sm" style="color: var(--fr-muted)">A null result gets written up with the same care as a positive one.</p>
</div>
</div>
</div>
</section>

<section aria-labelledby="contact" style="background: var(--fr-surface); border-top: 1px solid var(--fr-border); padding-top: clamp(48px, 5vw, 72px); padding-bottom: clamp(48px, 5vw, 72px)">
<div class="wrap" style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 32px">
<div style="flex: 999 1 480px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 id="contact" class="fd-heading-lg">Say hello</h2>
<p class="fd-body" style="color: var(--fr-muted); max-width: 56ch">If you work on nerve nets, embodied models or distributed agents, Tell me what I’m missing.</p>
<a href="mailto:{site.email}" class="btn fd-ui--button" style="align-self: flex-start; margin-top: 12px"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1"/><path d="M2.5 4.5L8 9l5.5-4.5"/></svg>Email me</a>
</div>
<dl style="flex: 1 1 320px; margin: 0; display: flex; flex-direction: column">
<div style="display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--fr-border)"><dt class="fd-ui" style="color: var(--fr-muted)">Email</dt><dd class="fd-ui" style="margin: 0"><a href="mailto:{site.email}">ezra@distributedmind.org</a></dd></div>
<div style="display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--fr-border)"><dt class="fd-ui" style="color: var(--fr-muted)">ORCID</dt><dd class="fd-mono" style="margin: 0">{#if site.orcid}<a href={"https://orcid.org/" + site.orcid}>{site.orcid}</a>{:else}<span class="muted">Coming soon</span>{/if}</dd></div>
<div style="display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--fr-border)"><dt class="fd-ui" style="color: var(--fr-muted)">GitHub</dt><dd class="fd-ui" style="margin: 0"><a href="https://github.com/distributedmind-org">distributedmind-org</a></dd></div>
<div style="display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--fr-border)"><dt class="fd-ui" style="color: var(--fr-muted)">LinkedIn</dt><dd class="fd-ui" style="margin: 0"><a href="https://www.linkedin.com/in/eshively/">in/eshively</a></dd></div>
<div style="display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--fr-border)"><dt class="fd-ui" style="color: var(--fr-muted)">Personal site</dt><dd class="fd-ui" style="margin: 0"><a href="https://ezrashively.com/">ezrashively.com</a></dd></div>
<div style="display: flex; justify-content: space-between; gap: 16px; padding: 12px 0"><dt class="fd-ui" style="color: var(--fr-muted)">Substack</dt><dd class="fd-ui" style="margin: 0"><a href="https://distmind.substack.com/">distmind.substack.com</a></dd></div>
</dl>
</div>
</section>
