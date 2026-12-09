<script>
  /* Project tab: a morning briefing for Distributed Mind.
     1 the story so far · 2 what needs you · 3 what's been happening · 4 the full picture (folded). */
  import { onMount } from 'svelte';
  import { SURFACES } from './surfaces.js';
  import { story, needsYou, journal, surfaceLine, when, short, posts, reach, andList, CHANNELS } from './narrative.js';

  let state = $state('loading'); // loading | ready | signin | error
  let errMsg = $state('');
  let data = $state({ phase: null, followups: [], journal: [], ledger: [], facts: [], checks: null, zotero: { connected: false, userId: '' } });
  let refreshing = $state(false);
  let showAllCards = $state(false);
  let showAllJournal = $state(false);
  let full = $state(false);
  let toast = $state('');

  // forms
  let phaseForm = $state({ name: '', detail: '', next: '' });
  let fu = $state({ title: '', why: '', linkLabel: '', linkUrl: '', due: '' });
  let je = $state({ date: new Date().toISOString().slice(0, 10), text: '' });
  let zk = $state({ userId: '', key: '' });

  const now = new Date();
  const cards = $derived(needsYou(data, now));
  const lines = $derived(story(data, cards, now));
  const events = $derived(journal(data));
  const postList = $derived(posts(data));
  const running = $derived((data.ledger || []).find((e) => e.status === 'in-progress'));
  const done = $derived((data.followups || []).filter((f) => f.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '')));

  function say(t) { toast = t; setTimeout(() => { if (toast === t) toast = ''; }, 3200); }

  async function load(refresh = false) {
    if (refresh) refreshing = true;
    try {
      const r = await fetch('/api/admin/project' + (refresh ? '?refresh=1' : ''), { headers: { accept: 'application/json' }, credentials: 'same-origin' });
      if (r.status === 403 || r.redirected || !(r.headers.get('content-type') || '').includes('json')) { state = 'signin'; return; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      data = await r.json();
      phaseForm = { name: data.phase?.name || '', detail: data.phase?.detail || '', next: data.phase?.next || '' };
      zk.userId = data.zotero?.userId || '';
      state = 'ready';
      if (refresh) say('Checked every surface just now.');
    } catch (e) { state = 'error'; errMsg = String(e.message || e); }
    finally { refreshing = false; }
  }

  async function put(body) {
    const r = await fetch('/api/admin/project', { method: 'PUT', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) });
    if (!r.ok) throw new Error((await r.text()).slice(0, 200) || 'HTTP ' + r.status);
    return r.json();
  }

  async function saveFollowups(list, msg) {
    try { const j = await put({ followups: list }); data.followups = j.followups; if (msg) say(msg); }
    catch (e) { say('Could not save: ' + e.message); }
  }
  function markDone(id) {
    const f = data.followups.find((x) => x.id === id);
    saveFollowups(data.followups.map((x) => (x.id === id ? { ...x, done: true, doneAt: new Date().toISOString().slice(0, 10) } : x)), `Marked "${f?.title}" done.`);
  }
  function reopen(id) { saveFollowups(data.followups.map((x) => (x.id === id ? { ...x, done: false, doneAt: null } : x))); }
  function removeFollowup(id) { saveFollowups(data.followups.filter((x) => x.id !== id)); }
  function addFollowup(e) {
    e.preventDefault();
    if (!fu.title.trim()) return;
    saveFollowups([...data.followups, { ...fu, id: crypto.randomUUID().slice(0, 8), done: false }], `Added "${fu.title}".`);
    fu = { title: '', why: '', linkLabel: '', linkUrl: '', due: '' };
  }

  async function savePhase(e) {
    e.preventDefault();
    try { const j = await put({ phase: phaseForm }); data.phase = j.phase; say('Updated the current phase.'); }
    catch (err) { say('Could not save: ' + err.message); }
  }

  async function addJournal(e) {
    e.preventDefault();
    if (!je.text.trim()) return;
    try {
      const j = await put({ journal: [{ date: je.date, text: je.text }, ...(data.journal || [])] });
      data.journal = j.journal; je.text = ''; say('Added to the journal.');
    } catch (err) { say('Could not save: ' + err.message); }
  }

  async function saveZotero(e) {
    e.preventDefault();
    try { const j = await put({ zotero: zk }); data.zotero = j.zotero; zk.key = ''; say('Zotero connected. Checking it now.'); load(true); }
    catch (err) { say('Could not save: ' + err.message); }
  }

  function cardAction(c) {
    if (c.action === 'retry') load(true);
    if (c.action === 'post') { full = true; setTimeout(() => document.getElementById('post-' + c.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); }
    if (c.action === 'facts') { full = true; setTimeout(() => document.getElementById('facts')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
    if (c.action === 'key') { full = true; setTimeout(() => document.getElementById('zotero-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); }
  }

  // While a publish run is going, refresh every 8 seconds so the narration stays live.
  $effect(() => {
    if (!running) return;
    const t = setInterval(() => quietLoad(), 8000);
    return () => clearInterval(t);
  });
  async function quietLoad() {
    try {
      const r = await fetch('/api/admin/project', { headers: { accept: 'application/json' }, credentials: 'same-origin' });
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) { const j = await r.json(); data.ledger = j.ledger; data.journal = j.journal; }
    } catch (e) {}
  }

  // Posts: record where a post went. Feed-only posts become ledger entries the first time they're edited.
  async function setChannel(entry, ch, state, url) {
    const list = [...(data.ledger || [])];
    let i = list.findIndex((e) => e.id === entry.id);
    if (i < 0) { list.push({ id: entry.id, title: entry.title, url: entry.url, date: entry.date, status: 'finished', channels: structuredClone(entry.channels), followUps: [] }); i = list.length - 1; }
    const e = structuredClone(list[i]);
    e.channels[ch] = { ...(e.channels[ch] || {}), state, url: url ?? e.channels[ch]?.url ?? '', at: state === 'done' ? (e.channels[ch]?.at || new Date().toISOString()) : null };
    list[i] = e;
    try { const j = await put({ ledger: list }); data.ledger = j.ledger; }
    catch (err) { say('Could not save: ' + err.message); }
  }
  // Facts every page should agree on
  const SYNC_SURFACES = [['site', 'Website'], ['substack', 'Substack'], ['github', 'GitHub'], ['orcid', 'ORCID'], ['osf', 'OSF']];
  const SYNC_WORDS = { present: 'shows it', missing: "doesn't show it", 'no-page': 'page not made yet', 'cant-check': "couldn't check" };
  let factDraft = $state([]);
  let factsDirty = $state(false);
  $effect(() => { if (!factsDirty) factDraft = structuredClone($state.snapshot(data.facts || [])); });
  function editFact(i, key, v) { factDraft[i][key] = v; factsDirty = true; }
  function toggleSurf(i, id) { const s = new Set(factDraft[i].surfaces); s.has(id) ? s.delete(id) : s.add(id); factDraft[i].surfaces = [...s]; factsDirty = true; }
  function addFact() { factDraft = [...factDraft, { id: crypto.randomUUID().slice(0, 8), label: '', value: '', surfaces: ['site'] }]; factsDirty = true; }
  function removeFact(i) { factDraft = factDraft.filter((_, j) => j !== i); factsDirty = true; }
  async function saveFacts() {
    try { const j = await put({ facts: factDraft.filter((f) => f.label.trim() && f.value.trim()) }); data.facts = j.facts; factsDirty = false; say('Saved. Checking every page against them now.'); load(true); }
    catch (err) { say('Could not save: ' + err.message); }
  }

  const STATE_WORDS = { done: 'Posted', prepared: 'Not yet', failed: 'Failed', skipped: 'Skipped', unknown: "Don't know", posting: 'Posting now' };

  onMount(() => load());
</script>

{#if state === 'loading'}
  <p class="fd-body" style="color: var(--fr-muted)">Checking every surface…</p>
{:else if state === 'signin'}
  <div class="note"><p class="fd-body">Your sign-in has expired. <a href="/admin" onclick={() => location.reload()}>Reload this page</a> to sign in again with chromaglow@gmail.com.</p></div>
{:else if state === 'error'}
  <div class="note"><p class="fd-body">Couldn't load the briefing: {errMsg}. <button class="btn-quiet" onclick={() => load()}>Try again</button></p></div>
{:else}
  <div class="pj">
    {#if running}
      <section class="pj-live" aria-live="polite">
        <p class="fd-ui-sm">Publish run: "{running.title}"</p>
        <p class="fd-body">{running.now || 'Getting ready.'}</p>
        <p class="fd-body-sm">
          {#each CHANNELS as c, i}{i ? ' · ' : ''}{c.label}: {STATE_WORDS[running.channels?.[c.id]?.state] || "Don't know"}{/each}
        </p>
      </section>
    {/if}
    <section class="pj-layer">
      <p class="pj-label fd-ui-sm">The story so far</p>
      <div class="pj-story">
        {#each lines as l}<p class="fd-body">{l}</p>{/each}
      </div>
      <p class="fd-body-sm pj-meta">
        Checked {when(data.checks?.at)}{#if data.checks?.at}, {new Date(data.checks.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}{/if}.
        <button class="pj-link" onclick={() => load(true)} disabled={refreshing}>{refreshing ? 'Checking…' : 'Check again now'}</button>
      </p>
    </section>

    <section class="pj-layer">
      <p class="pj-label fd-ui-sm">What needs you</p>
      {#if cards.length === 0}
        <p class="fd-body">Everything agrees. Nothing needs you today.</p>
      {:else}
        <div class="pj-cards">
          {#each showAllCards ? cards : cards.slice(0, 3) as c (c.kind + c.id)}
            <article class="pj-card" class:urgent={c.urgent || c.kind === 'reach'}>
              <h3 class="fd-ui">{c.title}</h3>
              {#if c.why}<p class="fd-body-sm">{c.why}</p>{/if}
              {#if c.due}<p class="fd-body-sm pj-due" class:late={c.urgent}>{c.due[0].toUpperCase() + c.due.slice(1)}</p>{/if}
              <div class="pj-card-actions">
                {#if c.kind === 'followup'}
                  {#if c.linkUrl}<a class="btn" href={c.linkUrl} target="_blank" rel="noopener">{c.linkLabel || 'Open'}</a>{/if}
                  <button class="btn-quiet" onclick={() => markDone(c.id)}>Done</button>
                {:else if c.kind === 'sync'}
                  {#if c.linkUrl}<a class="btn" href={c.linkUrl} target="_blank" rel="noopener">{c.linkLabel}</a>{/if}
                  <button class="btn-quiet" onclick={() => cardAction(c)}>See the facts</button>
                {:else if c.action === 'post'}
                  <button class="btn" onclick={() => cardAction(c)}>Update where it went</button>
                {:else if c.action === 'retry'}
                  <button class="btn" onclick={() => cardAction(c)} disabled={refreshing}>Try again</button>
                {:else}
                  <button class="btn" onclick={() => cardAction(c)}>Add a key</button>
                {/if}
              </div>
            </article>
          {/each}
        </div>
        {#if cards.length > 3}
          <button class="pj-link fd-body-sm" onclick={() => (showAllCards = !showAllCards)}>{showAllCards ? 'Show only the top three' : `And ${cards.length - 3} more`}</button>
        {/if}
      {/if}
    </section>

    <section class="pj-layer">
      <p class="pj-label fd-ui-sm">What's been happening</p>
      {#if events.length === 0}
        <p class="fd-body" style="color: var(--fr-muted)">Nothing recorded yet.</p>
      {:else}
        <ol class="pj-journal">
          {#each showAllJournal ? events : events.slice(0, 7) as e}
            <li><span class="pj-date fd-body-sm">{short(e.date)}</span><span class="fd-body">{#if e.url}<a href={e.url} target="_blank" rel="noopener">{e.text}</a>{:else}{e.text}{/if}</span></li>
          {/each}
        </ol>
        {#if events.length > 7}
          <button class="pj-link fd-body-sm" onclick={() => (showAllJournal = !showAllJournal)}>{showAllJournal ? 'Show less' : `Show all ${events.length}`}</button>
        {/if}
      {/if}
    </section>

    <section class="pj-layer pj-full">
      <button class="pj-fold" aria-expanded={full} onclick={() => (full = !full)}>
        <span class="fd-ui">The full picture</span>
        <span class="fd-body-sm" style="color: var(--fr-muted)">every surface, the current phase, follow-ups, journal{full ? ' · hide' : ' · show'}</span>
      </button>

      {#if full}
        <div class="pj-full-body">
          <h3 class="fd-heading-sm">Posts and where they went</h3>
          <p class="fd-body-sm" style="color: var(--fr-muted)">Publish runs fill this in. For anything you post by hand, set it here so the board stops asking.</p>
          {#if postList.length === 0}
            <p class="fd-body-sm">No posts yet.</p>
          {:else}
            <ul class="pj-posts">
              {#each postList as e (e.id)}
                {@const r = reach(e)}
                <li id={'post-' + e.id}>
                  <p class="fd-ui">{#if e.url}<a href={e.url} target="_blank" rel="noopener">{e.title}</a>{:else}{e.title}{/if} <span class="fd-body-sm" style="color: var(--fr-muted)">· {short(e.date + 'T12:00:00')}</span></p>
                  <p class="fd-body-sm" style="color: var(--fr-muted)">
                    {r.went.length ? `Went to ${andList(r.went)}.` : 'Not posted anywhere yet.'}
                    {r.missing.length ? ` Still to do: ${andList(r.missing)}.` : ''}
                    {r.unknown.length ? ` No record for ${andList(r.unknown)}.` : ''}
                  </p>
                  <div class="pj-ch">
                    {#each CHANNELS as c}
                      {@const x = e.channels?.[c.id] || { state: 'unknown' }}
                      <label class="fd-body-sm">
                        <span>{c.label}</span>
                        <select class="pj-input pj-sel" value={x.state} onchange={(ev) => setChannel(e, c.id, ev.currentTarget.value)}>
                          <option value="done">Posted</option>
                          <option value="posting">Posting now</option>
                          <option value="prepared">Not yet</option>
                          <option value="skipped">Skipped</option>
                          <option value="failed">Failed</option>
                          <option value="unknown">Don't know</option>
                        </select>
                        {#if x.state === 'done'}
                          {#if x.url}<a class="fd-body-sm" href={x.url} target="_blank" rel="noopener">Open</a>
                          {:else}<input class="pj-input pj-url" placeholder="Paste the link (optional)" onchange={(ev) => ev.currentTarget.value && setChannel(e, c.id, 'done', ev.currentTarget.value)} />{/if}
                        {/if}
                      </label>
                    {/each}
                  </div>
                </li>
              {/each}
            </ul>
          {/if}

          <h3 class="fd-heading-sm" id="facts">Facts every page should agree on</h3>
          <p class="fd-body-sm" style="color: var(--fr-muted)">Short exact phrases, checked word for word (capitals and curly quotes don't matter). Change one here and every page that still shows the old version gets flagged. LinkedIn and Facebook can't be read, so they aren't checked.</p>
          <div class="pj-facts">
            {#each factDraft as f, i (f.id)}
              <div class="pj-fact">
                <div class="pj-row">
                  <label class="fd-ui-sm">Name<input class="pj-input" value={f.label} oninput={(e) => editFact(i, 'label', e.currentTarget.value)} maxlength="80" /></label>
                  <label class="fd-ui-sm pj-grow">Exact phrase<input class="pj-input" value={f.value} oninput={(e) => editFact(i, 'value', e.currentTarget.value)} maxlength="300" /></label>
                </div>
                <div class="pj-surf">
                  {#each SYNC_SURFACES as [id, label]}
                    {@const st = data.checks?.sync?.[f.id]?.[id]}
                    <label class="fd-body-sm pj-surf-item" class:miss={f.surfaces.includes(id) && st === 'missing'} class:ok={f.surfaces.includes(id) && st === 'present'}>
                      <input type="checkbox" checked={f.surfaces.includes(id)} onchange={() => toggleSurf(i, id)} />
                      <span>{label}{#if f.surfaces.includes(id) && st && !factsDirty}: {SYNC_WORDS[st]}{/if}</span>
                    </label>
                  {/each}
                  <button class="pj-link fd-body-sm" onclick={() => removeFact(i)}>Remove</button>
                </div>
              </div>
            {/each}
          </div>
          <div class="pj-row">
            <button class="btn-quiet" onclick={addFact}>Add a fact</button>
            <button class="btn" disabled={!factsDirty} onclick={saveFacts}>Save and check</button>
          </div>

          <h3 class="fd-heading-sm">Every surface</h3>
          <ul class="pj-surfaces">
            {#each SURFACES as s}
              {@const r = data.checks?.results?.[s.id]}
              <li>
                <span class="pj-dot" class:ok={r?.state === 'ok'} class:bad={r?.state === 'cant-reach'} class:wait={r?.state === 'needs-key'} aria-hidden="true"></span>
                <div>
                  <p class="fd-ui"><a href={s.url} target="_blank" rel="noopener">{s.name}</a></p>
                  <p class="fd-body-sm" style="color: var(--fr-muted)">{s.role}</p>
                  <p class="fd-body-sm">{surfaceLine(s.id, r)}</p>
                </div>
              </li>
            {/each}
          </ul>

          <h3 class="fd-heading-sm">Current phase</h3>
          <p class="fd-body-sm" style="color: var(--fr-muted)">The first sentence of the story. Update it when you pass a gate.</p>
          <form class="pj-form" onsubmit={savePhase}>
            <label class="fd-ui-sm">Phase<input class="pj-input" bind:value={phaseForm.name} placeholder="Phase 1: measuring the rules" maxlength="120" /></label>
            <label class="fd-ui-sm">Detail<input class="pj-input" bind:value={phaseForm.detail} placeholder="from the 20 Zhang 2025 neurons" maxlength="200" /></label>
            <label class="fd-ui-sm">Next step<input class="pj-input" bind:value={phaseForm.next} maxlength="300" /></label>
            <button class="btn-quiet">Save phase</button>
          </form>

          <h3 class="fd-heading-sm">Add a follow-up</h3>
          <p class="fd-body-sm" style="color: var(--fr-muted)">It shows up under "What needs you" until you mark it done.</p>
          <form class="pj-form" onsubmit={addFollowup}>
            <label class="fd-ui-sm">What<input class="pj-input" bind:value={fu.title} maxlength="140" placeholder="Follow up with Shulin Zhang" /></label>
            <label class="fd-ui-sm">Why it matters<input class="pj-input" bind:value={fu.why} maxlength="240" /></label>
            <div class="pj-row">
              <label class="fd-ui-sm">Button label<input class="pj-input" bind:value={fu.linkLabel} maxlength="40" placeholder="Open Gmail" /></label>
              <label class="fd-ui-sm">Link<input class="pj-input" bind:value={fu.linkUrl} maxlength="400" placeholder="https://" /></label>
              <label class="fd-ui-sm">Due<input class="pj-input" type="date" bind:value={fu.due} /></label>
            </div>
            <button class="btn-quiet" disabled={!fu.title.trim()}>Add follow-up</button>
          </form>

          {#if data.followups.some((f) => !f.done)}
            <h3 class="fd-heading-sm">Open follow-ups</h3>
            <ul class="pj-list">
              {#each data.followups.filter((f) => !f.done) as f}
                <li class="fd-body-sm"><span>{f.title}{#if f.due}{' · due '}{short(f.due + 'T12:00:00')}{/if}</span><span><button class="pj-link" onclick={() => markDone(f.id)}>Done</button> · <button class="pj-link" onclick={() => removeFollowup(f.id)}>Delete</button></span></li>
              {/each}
            </ul>
          {/if}
          {#if done.length}
            <h3 class="fd-heading-sm">Done</h3>
            <ul class="pj-list">
              {#each done as f}
                <li class="fd-body-sm" style="color: var(--fr-muted)"><span>{f.title}{#if f.doneAt}{' · '}{short(f.doneAt + 'T12:00:00')}{/if}</span><button class="pj-link" onclick={() => reopen(f.id)}>Reopen</button></li>
              {/each}
            </ul>
          {/if}

          <h3 class="fd-heading-sm">Add to the journal</h3>
          <p class="fd-body-sm" style="color: var(--fr-muted)">Posts and site changes appear on their own. Add anything else worth remembering.</p>
          <form class="pj-form" onsubmit={addJournal}>
            <div class="pj-row">
              <label class="fd-ui-sm">Date<input class="pj-input" type="date" bind:value={je.date} /></label>
              <label class="fd-ui-sm pj-grow">What happened<input class="pj-input" bind:value={je.text} maxlength="300" /></label>
            </div>
            <button class="btn-quiet" disabled={!je.text.trim()}>Add entry</button>
          </form>

          <h3 class="fd-heading-sm" id="zotero-form">Zotero</h3>
          <p class="fd-body-sm" style="color: var(--fr-muted)">
            {data.zotero?.connected ? `Connected (user ${data.zotero.userId}).` : 'Not connected.'}
            Make a read-only key at zotero.org/settings/keys; your user ID is shown on the same page.
          </p>
          <form class="pj-form" onsubmit={saveZotero}>
            <div class="pj-row">
              <label class="fd-ui-sm">User ID<input class="pj-input" bind:value={zk.userId} maxlength="20" inputmode="numeric" /></label>
              <label class="fd-ui-sm pj-grow">Read-only key<input class="pj-input" bind:value={zk.key} maxlength="60" type="password" autocomplete="off" /></label>
            </div>
            <button class="btn-quiet" disabled={!zk.userId || !zk.key}>Connect Zotero</button>
          </form>
        </div>
      {/if}
    </section>
  </div>
{/if}
{#if toast}<div class="pj-toast fd-ui-sm" role="status">{toast}</div>{/if}

<style>
  .pj { display: flex; flex-direction: column; gap: 36px; max-width: 760px; padding-bottom: 72px; }
  .pj-label { color: var(--fr-muted); text-transform: none; margin: 0 0 10px; }
  .pj-story { display: flex; flex-direction: column; gap: 6px; }
  .pj-story p { margin: 0; }
  .pj-meta { color: var(--fr-muted); margin-top: 10px; }
  .pj-link { background: none; border: 0; padding: 0; color: var(--fr-accent); cursor: pointer; font: inherit; text-decoration: underline; text-underline-offset: 3px; }
  .pj-link:disabled { color: var(--fr-muted); cursor: default; }
  .pj-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
  .pj-card { border: 1px solid var(--fr-border-strong); border-left: 4px solid var(--fr-border-strong); border-radius: 8px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; }
  .pj-card.urgent { border-left-color: #E0A100; }
  .pj-card h3 { margin: 0; }
  .pj-card p { margin: 0; color: var(--fr-muted); }
  .pj-due.late { color: #B05A00 !important; font-weight: 600; }
  .pj-card-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
  .pj-card-actions .btn, .pj-card-actions .btn-quiet { min-height: 34px; padding: 0 12px; font-size: 13px; }
  .pj-journal { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .pj-journal li { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: baseline; }
  .pj-date { color: var(--fr-muted); }
  .pj-fold { width: 100%; text-align: left; display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; padding: 12px 16px; border-radius: 8px; border: 1px solid var(--fr-border); background: var(--fr-surface, transparent); color: var(--fr-text); cursor: pointer; }
  .pj-full-body { display: flex; flex-direction: column; gap: 12px; padding: 20px 4px 0; }
  .pj-full-body h3 { margin: 20px 0 0; }
  .pj-surfaces { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
  .pj-surfaces li { display: grid; grid-template-columns: 14px 1fr; gap: 10px; }
  .pj-surfaces p { margin: 0; }
  .pj-dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 6px; background: var(--fr-border-strong); }
  .pj-dot.ok { background: #2E8B57; }
  .pj-dot.bad { background: #C0392B; }
  .pj-dot.wait { background: #E0A100; }
  .pj-form { display: flex; flex-direction: column; gap: 10px; }
  .pj-form label { display: flex; flex-direction: column; gap: 4px; color: var(--fr-text); }
  .pj-row { display: flex; flex-wrap: wrap; gap: 10px; }
  .pj-row label { flex: 1 1 160px; }
  .pj-row .pj-grow { flex: 3 1 280px; }
  .pj-input { min-height: 40px; padding: 0 10px; border-radius: 4px; border: 1px solid var(--fr-border-strong); background: var(--fr-bg); color: var(--fr-text); font: inherit; }
  .pj-form .btn-quiet { align-self: flex-start; }
  .pj-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .pj-list li { display: flex; justify-content: space-between; gap: 12px; }
  .pj-live { border: 2px solid var(--fr-accent); border-radius: 8px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
  .pj-live p { margin: 0; }
  .pj-posts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 18px; }
  .pj-posts p { margin: 0; }
  .pj-ch { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; margin-top: 8px; }
  .pj-ch label { display: flex; flex-direction: column; gap: 4px; }
  .pj-sel { min-height: 34px; }
  .pj-url { min-height: 32px; font-size: 12px; }
  .pj-facts { display: flex; flex-direction: column; gap: 14px; }
  .pj-fact .pj-row label { display: flex; flex-direction: column; gap: 4px; }
  .pj-fact { border: 1px solid var(--fr-border); border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .pj-surf { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; }
  .pj-surf-item { display: inline-flex; gap: 6px; align-items: center; }
  .pj-surf-item.miss span { color: #B05A00; font-weight: 600; }
  .pj-surf-item.ok span { color: #2E7D4F; }
  .pj-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); background: var(--fr-text); color: var(--fr-bg); padding: 10px 16px; border-radius: 6px; z-index: 100; }
</style>
