/* Turns the Project tab's data into plain sentences: the story so far, what needs you, and the journal.
   Fixed patterns filled with real data, so they are accurate and say the same thing every time. */
import { SURFACES } from './surfaces.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const cap = (n) => WORDS[n] || String(n);
const NUM = WORDS.map((w, i) => (i === 0 ? 'Nothing' : `${w} thing${i === 1 ? '' : 's'}`));

/** "Dec 8" (adds the year when it isn't this year) */
export function short(dateLike, now = new Date()) {
  const d = new Date(dateLike);
  if (isNaN(d)) return '';
  const base = `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  return d.getFullYear() === now.getFullYear() ? base : `${base}, ${d.getFullYear()}`;
}

/** "today", "yesterday (Dec 8)", "3 days ago (Dec 6)", "2 weeks ago (Nov 24)" */
export function when(dateLike, now = new Date()) {
  const d = new Date(dateLike);
  if (isNaN(d)) return 'at an unknown time';
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(d)) / 864e5);
  if (days <= 0) return 'today';
  if (days === 1) return `yesterday (${short(d, now)})`;
  if (days < 14) return `${days} days ago (${short(d, now)})`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago (${short(d, now)})`;
  return `on ${short(d, now)}`;
}

export function dueWords(due, now = new Date()) {
  if (!due) return '';
  const d = new Date(due + 'T12:00:00');
  const days = Math.round((d - now) / 864e5);
  if (days < 0) return `was due ${short(d, now)}`;
  if (days === 0) return 'due today';
  if (days === 1) return 'due tomorrow';
  return `due ${short(d, now)}`;
}

export const CHANNELS = [
  { id: 'substack', label: 'Substack' },
  { id: 'note', label: 'Notes' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'facebook', label: 'Facebook' }
];
const chLabel = (id) => CHANNELS.find((c) => c.id === id)?.label || id;

/** "A, B and C" */
export function andList(xs) {
  if (xs.length <= 1) return xs.join('');
  return xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1);
}

/** Posts: ledger entries, plus Substack posts that never got a ledger entry. */
export function posts(data) {
  const ledger = data.ledger || [];
  const feed = data.checks?.results?.substack?.posts || [];
  const norm = (u) => String(u || '').replace(/[?#].*$/, '').replace(/\/$/, '');
  const out = ledger.map((e) => ({ ...e, fromFeed: false }));
  for (const p of feed) {
    if (!out.some((e) => norm(e.url) === norm(p.url) || e.title === p.title)) {
      out.push({ id: 'feed-' + norm(p.url).split('/').at(-1), title: p.title, url: p.url, date: (p.date || '').slice(0, 10), status: 'finished', fromFeed: true,
        channels: { substack: { state: 'done', url: p.url, at: p.date }, note: { state: 'unknown' }, linkedin: { state: 'unknown' }, facebook: { state: 'unknown' } } });
    }
  }
  return out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

/** Where a post went and where it still has to go. */
export function reach(entry) {
  const went = [], missing = [], unknown = [];
  for (const c of CHANNELS) {
    const st = entry.channels?.[c.id]?.state;
    if (st === 'done') went.push(c.label);
    else if (st === 'skipped') continue;
    else if (st === 'unknown') unknown.push(c.label);
    else missing.push(c.label);
  }
  return { went, missing, unknown };
}

const name = (id) => SURFACES.find((s) => s.id === id)?.name || id;

/** What needs you: open follow-ups first (soonest due first), then surfaces the board can't read. */
export function needsYou(data, now = new Date()) {
  const cards = [];
  for (const e of posts(data)) {
    if (e.status === 'in-progress') continue;
    const age = now - new Date((e.date || '1970-01-01') + 'T12:00:00');
    const { missing, unknown } = reach(e);
    if (missing.length && age > 864e5) {
      cards.push({ kind: 'post', id: e.id, urgent: true, title: `"${e.title}" never reached ${andList(missing)}`,
        why: `Readers there won't see it. ${missing.length === 1 ? 'Post it there' : 'Post it to the rest'}, or mark it skipped if you meant to leave it out.`, action: 'post' });
    } else if (unknown.length && age > 864e5) {
      cards.push({ kind: 'post', id: e.id, title: `Did "${e.title}" go to ${andList(unknown)}?`,
        why: e.fromFeed ? 'It was published on Substack without a publish run, so the board doesn\'t know where else it went.' : 'The board has no record either way.', action: 'post' });
    }
  }
  for (const g of outOfStep(data)) {
    cards.push({ kind: 'sync', id: g.surface, title: `${name(g.surface)} is out of step with your facts`,
      why: `It doesn't show ${andList(g.facts.map((f) => `${f.label.toLowerCase()} ("${f.value}")`))}.`, linkLabel: `Open ${name(g.surface)}`, linkUrl: SURFACES.find((x) => x.id === g.surface)?.url, action: 'facts' });
  }
  const open = (data.followups || []).filter((f) => !f.done);
  open.sort((a, b) => (a.due || '9999') .localeCompare(b.due || '9999'));
  for (const f of open) {
    const late = f.due && new Date(f.due + 'T23:59:59') < now;
    cards.push({ kind: 'followup', id: f.id, title: f.title, why: f.why, due: dueWords(f.due, now), urgent: late, linkLabel: f.linkLabel, linkUrl: f.linkUrl });
  }
  const res = data.checks?.results || {};
  for (const [id, r] of Object.entries(res)) {
    if (r.state === 'cant-reach') cards.push({ kind: 'reach', id, title: `Couldn't reach ${name(id)}`, why: `The board can't tell when ${name(id)} last changed. It said: ${r.error}.`, action: 'retry' });
    if (r.state === 'needs-key') cards.push({ kind: 'key', id, title: `${name(id)} isn't connected yet`, why: `Add a read-only key so the board can show when your ${name(id)} library last changed.`, action: 'key' });
  }
  return cards;
}

/** Facts missing from pages that exist, grouped by page. */
export function outOfStep(data) {
  const sync = data.checks?.sync || {};
  const by = {};
  for (const f of data.facts || []) for (const [surf, st] of Object.entries(sync[f.id] || {})) {
    if (st === 'missing') (by[surf] ||= []).push(f);
  }
  return Object.entries(by).map(([surface, facts]) => ({ surface, facts }));
}

/** The story so far: two to four sentences. */
export function story(data, cards, now = new Date()) {
  const s = [];
  const p = data.phase;
  if (p?.name) s.push(`You're in ${p.name}${p.detail ? `, ${p.detail}` : ''}.${p.next ? ` Next: ${lower(p.next)}.` : ''}`);
  const res = data.checks?.results || {};
  const running = (data.ledger || []).find((e) => e.status === 'in-progress');
  if (running) s.push(`A publish run is going for "${running.title}".`);
  const latest = posts(data)[0];
  if (latest) {
    const { went, missing, unknown } = reach(latest);
    const when_ = latest.channels?.substack?.at || (latest.date + 'T12:00:00');
    let line = `Your latest post, "${latest.title}", went out ${when(when_, now)}`;
    line += went.length ? ` to ${andList(went)}` : '';
    if (missing.length) line += `; ${andList(missing)} still ${missing.length === 1 ? 'needs' : 'need'} it`;
    else if (unknown.length) line += `; no record yet for ${andList(unknown)}`;
    s.push(line + '.');
  }
  if (res.site?.lastChanged) s.push(`The website last changed ${when(res.site.lastChanged, now)}: ${lower(res.site.summary)}.`);
  const drift = outOfStep(data).length;
  if ((data.facts || []).length && data.checks?.sync) s.push(drift ? `${drift === 1 ? 'One page is' : `${cap(drift)} pages are`} out of step with your facts.` : 'Every page checked carries your facts.');
  const n = cards.length;
  s.push(n === 0 ? 'Everything agrees. Nothing needs you today.' : `${NUM[n] || `${n} things`} need${n === 1 ? 's' : ''} you.`);
  return s;
}

const lower = (t) => String(t || '').replace(/\.$/, '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

/** The journal: your entries plus what the checks saw (posts, site changes), newest first. */
export function journal(data) {
  const mine = (data.journal || []).map((j) => ({ date: j.date + 'T12:00:00', text: j.text, url: j.url, mine: true }));
  const res = data.checks?.results || {};
  const ledgerEvents = [];
  for (const e of data.ledger || []) for (const c of CHANNELS) {
    const x = e.channels?.[c.id];
    if (c.id !== 'substack' && x?.state === 'done' && x.at) ledgerEvents.push({ date: x.at, text: `Shared "${e.title}" on ${c.label}`, url: x.url });
  }
  const seen = [...(res.substack?.events || []), ...(res.site?.events || []), ...ledgerEvents];
  return [...mine, ...seen].filter((e) => e.date).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** One sentence per surface for the full picture. */
export function surfaceLine(id, r, now = new Date()) {
  if (!r) return 'Not checked yet.';
  if (r.state === 'ledger') return 'Tracked through publish runs, once they start.';
  if (r.state === 'needs-key') return 'Not connected yet: needs a read-only key.';
  if (r.state === 'cant-reach') return `Couldn't reach it: ${r.error}.`;
  const bits = [];
  if (r.lastChanged) bits.push(`Last changed ${when(r.lastChanged, now)}`);
  if (r.summary) bits.push(lower(r.summary));
  return (bits.join('; ') || 'Reachable') + '.';
}
