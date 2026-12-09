<script>
  /* Screensaver tab of /admin. Protected by Cloudflare Access (chromaglow@gmail.com).
     Edit a draft with a live preview; Publish writes it to the live site (Cloudflare KV, live within a minute). */
  import { onMount } from 'svelte';
  import { DEFAULTS, RANGES, PAGES, CLIP_IDS, CLIP_INFO, PRESETS, normalize, applyPreset } from '$lib/hydra/settings.js';
  import { HydraEngine } from '$lib/hydra/engine.js';

  let state = $state('loading'); // loading | ready | signin | error
  let errMsg = $state('');
  let email = $state('');
  let draft = $state(structuredClone(DEFAULTS));
  let published = $state(structuredClone(DEFAULTS));
  let saved = $state({});
  let meta = $state(null);
  let busy = $state(false);
  let toast = $state('');
  let newPreset = $state('');
  let previewDark = $state(false);
  let playing = $state(false);
  let count = $state(0);

  let box;
  let engine = null;

  const dirty = $derived(JSON.stringify(normalize(draft)) !== JSON.stringify(normalize(published)));

  function say(t) { toast = t; setTimeout(() => { if (toast === t) toast = ''; }, 3000); }

  async function load() {
    try {
      const r = await fetch('/api/admin/hydra', { headers: { accept: 'application/json' }, credentials: 'same-origin' });
      if (r.status === 403 || r.redirected || !(r.headers.get('content-type') || '').includes('json')) { state = 'signin'; return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      email = j.email; published = normalize(j.settings); draft = normalize(j.settings); saved = j.presets || {}; meta = j.meta;
      state = 'ready';
    } catch (e) { state = 'error'; errMsg = String(e.message || e); }
  }

  async function put(body) {
    busy = true;
    try {
      const r = await fetch('/api/admin/hydra', { method: 'PUT', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) });
      if (!r.ok) throw new Error((await r.text()).slice(0, 200) || 'HTTP ' + r.status);
      return await r.json();
    } finally { busy = false; }
  }

  async function publish() {
    try {
      const j = await put({ settings: normalize(draft) });
      published = normalize(j.settings); draft = normalize(j.settings); meta = j.meta;
      say(published.enabled ? 'Published. Live on the site within a minute.' : 'Published. The Easter egg is switched off on the site.');
    } catch (e) { say('Publish failed: ' + e.message); }
  }

  async function savePresets(next) {
    try { const j = await put({ presets: next }); saved = j.presets; } catch (e) { say('Could not save presets: ' + e.message); }
  }

  function saveAsPreset() {
    const n = newPreset.trim();
    if (!n) return;
    const s = normalize(draft);
    savePresets({ ...saved, [n]: s }).then(() => say(`Saved preset "${n}".`));
    newPreset = '';
  }

  function deletePreset(n) {
    const next = { ...saved }; delete next[n]; savePresets(next);
  }

  function loadPreset(s) {
    const keep = { enabled: draft.enabled, idleSeconds: draft.idleSeconds, phones: draft.phones, logoTap: draft.logoTap, pages: draft.pages };
    draft = normalize({ ...structuredClone(s), ...keep });
  }

  function builtin(name) { draft = applyPreset(normalize(draft), name); }

  // ---------- preview ----------
  onMount(() => {
    load();
    return () => engine && engine.destroy();
  });

  $effect(() => {
    const s = normalize(draft);
    if (box && !engine) engine = new HydraEngine({ container: box, settings: s, onCount: (n) => (count = n), isDark: () => previewDark });
    else if (engine) engine.update(s);
  });

  function play() { if (!engine) return; engine.stop('instant'); engine.start(); playing = true; }
  function stopPreview() { if (engine) engine.stop('fade'); playing = false; }

  function previewMove(e) {
    if (!engine) return;
    const r = box.getBoundingClientRect();
    engine.setPointer(e.clientX - r.left, e.clientY - r.top);
    if (!engine.running || e.target.tagName === 'CANVAS' || e.target.closest('[role="dialog"]')) return;
    const mode = draft.interact.onMove;
    if (mode === 'stay') return;
    engine.stop(mode === 'scatter' ? 'scatter' : 'fade');
    playing = false;
  }
  function previewLeave() { if (engine) engine.setPointer(null); }

  const pct = (v) => Math.round(v * 100) + '%';
  const fmt = {
    flash: (v) => (v === 0 ? 'natural' : v.toFixed(2) + '×'),
    x: (v) => v.toFixed(2) + '×',
    pct,
    px: (v) => Math.round(v) + ' px',
    s: (v) => (v >= 60 ? (v / 60).toFixed(v % 60 ? 1 : 0) + ' min' : Math.round(v * 10) / 10 + ' s')
  };
  const step = (path) => { const [lo, hi] = RANGES[path]; return (hi - lo) <= 3 ? 0.05 : (hi - lo) <= 20 ? 0.5 : 1; };

  function when(iso) { try { return new Date(iso).toLocaleString(); } catch (e) { return iso; } }
</script>

{#snippet slider(label, obj, key, path, f, hint)}
  <label class="hz-row">
    <span class="hz-lab fd-ui-sm">{label}{#if hint}<small class="fd-body-sm">{hint}</small>{/if}</span>
    <input type="range" min={RANGES[path][0]} max={RANGES[path][1]} step={step(path)} bind:value={obj[key]} oninput={() => (obj[key] = Number(obj[key]))} />
    <span class="hz-val fd-mono">{f(Number(obj[key]))}</span>
  </label>
{/snippet}

{#snippet seg(label, obj, key, options)}
  <div class="hz-row">
    <span class="hz-lab fd-ui-sm">{label}</span>
    <div class="hz-seg" role="group" aria-label={label}>
      {#each options as [v, t]}
        <button type="button" class="chip" aria-pressed={obj[key] === v} onclick={() => (obj[key] = v)}>{t}</button>
      {/each}
    </div>
  </div>
{/snippet}

{#snippet toggle(label, obj, key, hint)}
  <label class="hz-row hz-check">
    <input type="checkbox" bind:checked={obj[key]} />
    <span class="fd-ui-sm">{label}{#if hint}<small class="fd-body-sm">{hint}</small>{/if}</span>
  </label>
{/snippet}

<div class="hz">
  <header class="hz-head">
    <div>
      <h2 class="fd-heading-md">Hydra screensaver</h2>
      <p class="fd-body-sm" style="color: var(--fr-muted)">Real Hydra drift across the site after a page sits idle. Changes reach the site within a minute of Publish.</p>
    </div>
    {#if state === 'ready'}
      <div class="hz-actions">
        <span class="pill" class:pill-running={published.enabled}><span class="dot"></span>{published.enabled ? 'Live: on' : 'Live: off'}</span>
        {#if dirty}<span class="fd-ui-sm" style="color: var(--fr-muted)">Unpublished changes</span>{/if}
        <button class="btn-quiet" disabled={!dirty || busy} onclick={() => (draft = structuredClone(published))}>Revert</button>
        <button class="btn" disabled={!dirty || busy} onclick={publish}>{busy ? 'Saving…' : 'Publish'}</button>
      </div>
    {/if}
  </header>

  {#if state === 'loading'}
    <p class="fd-body">Loading…</p>
  {:else if state === 'signin'}
    <div class="note"><p class="fd-body">Your sign-in has expired. <a href="/admin?tab=screensaver" onclick={() => location.reload()}>Reload this page</a> to sign in again with chromaglow@gmail.com.</p></div>
  {:else if state === 'error'}
    <div class="note"><p class="fd-body">Couldn't load the settings: {errMsg}</p></div>
  {:else}
    <div class="hz-grid">
      <div class="hz-controls">
        <section class="card hz-card">
          <h2 class="fd-heading-sm">On the site</h2>
          <label class="hz-row hz-check hz-big">
            <input type="checkbox" bind:checked={draft.enabled} />
            <span class="fd-ui">Easter egg switched on<small class="fd-body-sm">Takes effect when you press Publish.</small></span>
          </label>
          {@render slider('Idle time before it starts', draft, 'idleSeconds', 'idleSeconds', fmt.s)}
          <div class="hz-row">
            <span class="hz-lab fd-ui-sm">Pages</span>
            <div class="hz-seg">
              {#each Object.entries(PAGES) as [k, p]}
                <button type="button" class="chip" aria-pressed={draft.pages[k]} onclick={() => (draft.pages[k] = !draft.pages[k])}>{p.label}</button>
              {/each}
            </div>
          </div>
          {@render toggle('Show on phones and tablets', draft, 'phones', 'Off is kinder: idle on a phone usually means the screen is off.')}
          {@render seg('Five quick clicks on the logo start it', draft, 'logoTap', [['always', 'Always'], ['whenOn', 'Only when switched on'], ['off', 'Off']])}
          <p class="fd-body-sm" style="color: var(--fr-muted)">Always off for visitors whose device asks for reduced motion.</p>
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Presets</h2>
          <div class="hz-seg">
            {#each Object.keys(PRESETS) as name}
              <button type="button" class="chip" onclick={() => builtin(name)}>{name}</button>
            {/each}
          </div>
          {#if Object.keys(saved).length}
            <p class="fd-ui-sm" style="color: var(--fr-muted)">Yours</p>
            <div class="hz-seg">
              {#each Object.entries(saved) as [name, s]}
                <span class="hz-saved"><button type="button" class="chip" onclick={() => loadPreset(s)}>{name}</button><button type="button" class="hz-x" aria-label={'Delete preset ' + name} onclick={() => deletePreset(name)}>×</button></span>
              {/each}
            </div>
          {/if}
          <form class="hz-inline" onsubmit={(e) => { e.preventDefault(); saveAsPreset(); }}>
            <input class="hz-text" placeholder="Name this setup" bind:value={newPreset} maxlength="40" />
            <button class="btn-quiet" disabled={!newPreset.trim() || busy}>Save as preset</button>
          </form>
          <p class="fd-body-sm" style="color: var(--fr-muted)">Presets change the look and movement, never the on/off switch, idle time or pages.</p>
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Look</h2>
          {@render slider('Firing flashes', draft.look, 'flash', 'look.flash', fmt.flash, 'Green calcium signal (GCaMP7s). 0 is the recording as is.')}
          {@render slider('Flash glow', draft.look, 'halo', 'look.halo', fmt.x, 'Soft halo around each flash.')}
          {@render slider('Nuclei', draft.look, 'nuclei', 'look.nuclei', fmt.x, 'Magenta nuclei (tdTomato).')}
          {@render slider('Overall opacity', draft.look, 'opacity', 'look.opacity', fmt.pct)}
          {@render slider('Distance fade', draft.look, 'depthFade', 'look.depthFade', fmt.pct, 'How much fainter the smallest ones are.')}
          {@render slider('Brightness in dark mode', draft.look, 'darkBoost', 'look.darkBoost', fmt.x, 'The recording is dim; this lifts it on dark backgrounds.')}
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Clips</h2>
          <p class="fd-body-sm" style="color: var(--fr-muted)">Weight sets how often each one turns up in the mix.</p>
          {#each CLIP_IDS as id}
            <div class="hz-row hz-clip">
              <label class="hz-check"><input type="checkbox" bind:checked={draft.clips[id].on} /><span class="fd-ui-sm">{CLIP_INFO[id].label}</span></label>
              <input type="range" min={RANGES.clipWeight[0]} max={RANGES.clipWeight[1]} step="0.5" disabled={!draft.clips[id].on} bind:value={draft.clips[id].weight} oninput={() => (draft.clips[id].weight = Number(draft.clips[id].weight))} />
              <span class="hz-val fd-mono">{draft.clips[id].weight}</span>
            </div>
          {/each}
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Size</h2>
          {@render slider('Smallest', draft.size, 'min', 'size.min', fmt.px, 'The mouse pointer is about 20 px.')}
          {@render slider('Largest', draft.size, 'maxFrac', 'size.maxFrac', fmt.pct, 'Share of the screen width.')}
          {@render seg('Mostly', draft.size, 'bias', [['small', 'Small'], ['even', 'Even spread'], ['large', 'Large']])}
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Movement</h2>
          {@render seg('Direction', draft.motion, 'direction', [['any', 'Any edge'], ['sideways', 'Side to side'], ['rising', 'Rising'], ['wander', 'Wander']])}
          {@render slider('Speed', draft.motion, 'speed', 'motion.speed', fmt.x)}
          {@render slider('Path curve', draft.motion, 'curve', 'motion.curve', fmt.pct)}
          {@render slider('Spin', draft.motion, 'spin', 'motion.spin', fmt.x)}
          {@render slider('Playback speed varies by', draft.motion, 'rateVar', 'motion.rateVar', (v) => '±' + pct(v))}
          {@render toggle('Mirror some of them', draft.motion, 'mirror')}
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Arrivals</h2>
          {@render slider('Most on screen at once', draft, 'maxAtOnce', 'maxAtOnce', (v) => String(Math.round(v)))}
          {@render slider('Shortest gap between arrivals', draft, 'gapMin', 'gapMin', fmt.s)}
          {@render slider('Longest gap between arrivals', draft, 'gapMax', 'gapMax', fmt.s)}
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">Interactions</h2>
          {@render seg('When the mouse moves', draft.interact, 'onMove', [['fade', 'Fade away'], ['scatter', 'Scatter, then fade'], ['stay', 'Stay']])}
          {@render toggle('Drift away from the pointer', draft.interact, 'flee', 'Works best with "Stay": they swim out of the way instead of leaving.')}
          {#if draft.interact.flee}{@render slider('How strongly', draft.interact, 'fleeStrength', 'interact.fleeStrength', fmt.x)}{/if}
          {@render toggle('Flash brighter when two get close', draft.interact, 'notice')}
          {#if draft.interact.notice}{@render slider('How close counts', draft.interact, 'noticeDistance', 'interact.noticeDistance', fmt.x)}{/if}
          <p class="fd-body-sm" style="color: var(--fr-muted)">Pointing at a Hydra holds it in place; clicking it shows where the footage comes from. Keys, scrolling and taps always send them away.</p>
        </section>

        <section class="card hz-card">
          <h2 class="fd-heading-sm">History</h2>
          {#if meta?.history?.length}
            <ul class="hz-hist">
              {#each meta.history as h}
                <li><span class="fd-body-sm">{when(h.at)} · {h.settings.enabled ? 'on' : 'off'}</span><button class="btn-quiet" onclick={() => (draft = normalize(structuredClone(h.settings)))}>Load</button></li>
              {/each}
            </ul>
          {:else}
            <p class="fd-body-sm" style="color: var(--fr-muted)">Nothing published yet.</p>
          {/if}
          <button class="btn-quiet" onclick={() => (draft = { ...structuredClone(DEFAULTS), enabled: draft.enabled })}>Reset everything to defaults</button>
          <p class="fd-body-sm" style="color: var(--fr-muted)">Signed in as {email}.</p>
        </section>
      </div>

      <aside class="hz-preview">
        <div class="hz-prev-bar">
          <span class="fd-ui-sm">Preview <span style="color: var(--fr-muted)">· {count} on screen</span></span>
          <span class="hz-seg">
            <button class="chip" aria-pressed={!previewDark} onclick={() => (previewDark = false)}>Light</button>
            <button class="chip" aria-pressed={previewDark} onclick={() => (previewDark = true)}>Dark</button>
          </span>
        </div>
        <div class="hz-box" class:dark={previewDark} bind:this={box} onpointermove={previewMove} onpointerleave={previewLeave} role="presentation">
          {#if !playing && count === 0}<p class="hz-hint fd-body-sm">Press Play to see the current draft. It skips the idle wait.</p>{/if}
        </div>
        <div class="hz-prev-bar">
          <button class="btn" onclick={play}>Play</button>
          <button class="btn-quiet" onclick={stopPreview}>Stop</button>
          <span class="fd-body-sm" style="color: var(--fr-muted)">Changes show up live. Move the mouse inside the box to test interactions.</span>
        </div>
        {#if meta?.publishedAt}<p class="fd-body-sm" style="color: var(--fr-muted)">Last published {when(meta.publishedAt)}.</p>{/if}
      </aside>
    </div>
  {/if}
  {#if toast}<div class="hz-toast fd-ui-sm" role="status">{toast}</div>{/if}
</div>

<style>
  .hz { padding-bottom: 48px; }
  .hz-head { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; justify-content: space-between; margin-bottom: 24px; }
  .hz-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .hz-actions button:disabled { opacity: .45; cursor: default; }
  .hz-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 24px; align-items: start; }
  .hz-controls { display: flex; flex-direction: column; gap: 16px; }
  .hz-card { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
  .hz-row { display: grid; grid-template-columns: minmax(130px, 38%) minmax(0, 1fr) 72px; gap: 12px; align-items: center; }
  .hz-row input[type=range] { width: 100%; accent-color: var(--fr-accent); }
  .hz-lab { display: flex; flex-direction: column; color: var(--fr-text); }
  .hz-lab small, .hz-check small { color: var(--fr-muted); font-weight: 400; display: block; }
  .hz-val { text-align: right; color: var(--fr-muted); font-size: 12px; }
  .hz-check { display: flex; gap: 10px; align-items: flex-start; grid-template-columns: none; }
  .hz-check input { margin-top: 3px; accent-color: var(--fr-accent); width: 18px; height: 18px; flex: none; }
  .hz-big { padding: 10px 12px; border: 1px solid var(--fr-border-strong); border-radius: 6px; }
  .hz-clip { grid-template-columns: minmax(130px, 38%) minmax(0, 1fr) 40px; }
  .hz-seg { display: flex; flex-wrap: wrap; gap: 6px; }
  .hz-seg .chip { min-height: 34px; padding: 0 12px; font-size: 13px; }
  .hz-row:has(.hz-seg) { grid-template-columns: minmax(130px, 38%) minmax(0, 1fr); }
  .hz-saved { display: inline-flex; align-items: center; }
  .hz-x { border: 0; background: none; color: var(--fr-muted); cursor: pointer; font-size: 18px; padding: 0 6px; }
  .hz-inline { display: flex; gap: 8px; flex-wrap: wrap; }
  .hz-text { flex: 1 1 160px; min-height: 40px; padding: 0 10px; border-radius: 4px; border: 1px solid var(--fr-border-strong); background: var(--fr-bg); color: var(--fr-text); font: inherit; }
  .hz-hist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .hz-hist li { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .hz-hist .btn-quiet { min-height: 32px; padding: 0 10px; }
  .hz-preview { position: sticky; top: 16px; display: flex; flex-direction: column; gap: 10px; }
  .hz-prev-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
  .hz-box { position: relative; height: min(70vh, 620px); border: 1px solid var(--fr-border); border-radius: 8px; overflow: hidden; background: #FAF9F7; }
  .hz-box.dark { background: #141517; }
  .hz-hint { position: absolute; inset: 0; display: grid; place-items: center; color: #8a8d93; text-align: center; padding: 24px; margin: 0; }
  .hz-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); background: var(--fr-text); color: var(--fr-bg); padding: 10px 16px; border-radius: 6px; z-index: 100; }
  @media (max-width: 900px) { .hz-grid { grid-template-columns: minmax(0, 1fr); } .hz-preview { position: static; order: -1; } .hz-box { height: 360px; } }
</style>
