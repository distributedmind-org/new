/* Turns the Project tab's data into plain sentences: the story so far, what needs you, and the journal.
   Fixed patterns filled with real data, so they are accurate and say the same thing every time. */
import { SURFACES } from './surfaces.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const NUM = ['Nothing', 'One thing', 'Two things', 'Three things', 'Four things', 'Five things'];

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

const name = (id) => SURFACES.find((s) => s.id === id)?.name || id;

/** What needs you: open follow-ups first (soonest due first), then surfaces the board can't read. */
export function needsYou(data, now = new Date()) {
  const cards = [];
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

/** The story so far: two to four sentences. */
export function story(data, cards, now = new Date()) {
  const s = [];
  const p = data.phase;
  if (p?.name) s.push(`You're in ${p.name}${p.detail ? `, ${p.detail}` : ''}.${p.next ? ` Next: ${lower(p.next)}.` : ''}`);
  const res = data.checks?.results || {};
  const post = res.substack?.latest;
  if (post) s.push(`Your latest post, "${post.title}", went out ${when(post.date, now)}.`);
  if (res.site?.lastChanged) s.push(`The website last changed ${when(res.site.lastChanged, now)}: ${lower(res.site.summary)}.`);
  const n = cards.length;
  s.push(n === 0 ? 'Everything agrees. Nothing needs you today.' : `${NUM[n] || `${n} things`} need${n === 1 ? 's' : ''} you.`);
  return s;
}

const lower = (t) => String(t || '').replace(/\.$/, '').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

/** The journal: your entries plus what the checks saw (posts, site changes), newest first. */
export function journal(data) {
  const mine = (data.journal || []).map((j) => ({ date: j.date + 'T12:00:00', text: j.text, url: j.url, mine: true }));
  const res = data.checks?.results || {};
  const seen = [...(res.substack?.events || []), ...(res.site?.events || [])];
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
