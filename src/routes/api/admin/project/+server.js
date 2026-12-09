/* Admin API for the Project tab: the phase line, follow-ups, journal and surface checks.
   Behind Cloudflare Access (/api/admin/*) and checked again in code. */
import { json, error } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/access.js';
import { runChecks } from '$lib/server/checks.js';

export const prerender = false;
const STALE_MS = 6 * 3600e3;

const str = (v, n = 300) => String(v ?? '').slice(0, n).trim();
const CHANNELS = ['substack', 'note', 'linkedin', 'facebook'];
const STATES = ['prepared', 'posting', 'done', 'failed', 'skipped', 'unknown'];
const link = (v) => (/^https?:\/\//.test(String(v || '')) ? String(v).slice(0, 400) : '');
function cleanEntry(e) {
  const ch = {};
  for (const c of CHANNELS) {
    const x = e?.channels?.[c] || {};
    ch[c] = { state: STATES.includes(x.state) ? x.state : 'unknown', url: link(x.url), at: x.at ? String(x.at).slice(0, 30) : null, note: str(x.note, 200) };
  }
  return {
    id: str(e?.id, 80) || crypto.randomUUID().slice(0, 8), title: str(e?.title, 200), url: link(e?.url),
    date: day(e?.date) || new Date().toISOString().slice(0, 10),
    status: ['prepared', 'in-progress', 'finished'].includes(e?.status) ? e.status : 'finished',
    now: e?.status === 'in-progress' ? str(e?.now, 240) : '', channels: ch,
    followUps: Array.isArray(e?.followUps) ? e.followUps.slice(0, 10).map((f) => str(f, 200)).filter(Boolean) : []
  };
}
const day = (v) => (/^\d{4}-\d\d-\d\d$/.test(String(v)) ? String(v) : null);

export async function GET({ request, platform, url }) {
  const email = await requireAdmin(request);
  const kv = platform?.env?.ADMIN;
  if (!kv) error(500, 'Admin store is not connected.');
  const [phase, followups, journal, keys, cached, ledger, facts] = await Promise.all(['phase', 'followups', 'journal', 'keys', 'checks', 'ledger', 'facts'].map((k) => kv.get(k, 'json')));
  let checks = cached;
  if (url.searchParams.get('refresh') === '1' || !checks || Date.now() - Date.parse(checks.at) > STALE_MS) {
    checks = await runChecks(keys || {}, facts || [], platform);
    await kv.put('checks', JSON.stringify(checks));
  }
  return json({
    email, phase: phase || null, followups: followups || [], journal: journal || [], ledger: ledger || [], facts: facts || [], checks,
    zotero: { connected: !!(keys?.zotero?.key), userId: keys?.zotero?.userId || '' }
  }, { headers: { 'cache-control': 'no-store' } });
}

export async function PUT({ request, platform }) {
  await requireAdmin(request);
  const kv = platform?.env?.ADMIN;
  if (!kv) error(500, 'Admin store is not connected.');
  const b = await request.json().catch(() => null);
  if (!b || typeof b !== 'object') error(400, 'Expected JSON.');
  const out = {};
  if (b.phase) {
    out.phase = { name: str(b.phase.name, 120), detail: str(b.phase.detail, 200), next: str(b.phase.next, 300) };
    await kv.put('phase', JSON.stringify(out.phase));
  }
  if (Array.isArray(b.followups)) {
    out.followups = b.followups.slice(0, 60).map((f) => ({
      id: str(f.id, 40) || crypto.randomUUID().slice(0, 8), title: str(f.title, 140), why: str(f.why, 240),
      linkLabel: str(f.linkLabel, 40), linkUrl: /^https?:\/\//.test(str(f.linkUrl, 400)) ? str(f.linkUrl, 400) : '',
      due: day(f.due), done: !!f.done, doneAt: f.done ? (day(f.doneAt) || new Date().toISOString().slice(0, 10)) : null
    })).filter((f) => f.title);
    await kv.put('followups', JSON.stringify(out.followups));
  }
  if (Array.isArray(b.journal)) {
    out.journal = b.journal.slice(0, 300).map((j) => ({ date: day(j.date), text: str(j.text, 300), url: /^https?:\/\//.test(str(j.url, 400)) ? str(j.url, 400) : '' })).filter((j) => j.date && j.text);
    await kv.put('journal', JSON.stringify(out.journal));
  }
  if (Array.isArray(b.ledger)) {
    out.ledger = b.ledger.slice(0, 200).map(cleanEntry).filter((e) => e.title);
    await kv.put('ledger', JSON.stringify(out.ledger));
  }
  if (Array.isArray(b.facts)) {
    const SURF = ['site', 'substack', 'github', 'orcid', 'osf'];
    out.facts = b.facts.slice(0, 40).map((f) => ({
      id: str(f.id, 40) || crypto.randomUUID().slice(0, 8), label: str(f.label, 80), value: str(f.value, 300),
      surfaces: Array.isArray(f.surfaces) ? f.surfaces.filter((x) => SURF.includes(x)) : []
    })).filter((f) => f.label && f.value);
    await kv.put('facts', JSON.stringify(out.facts));
    await kv.delete('checks');
  }
  if (b.zotero) {
    const keys = (await kv.get('keys', 'json')) || {};
    keys.zotero = b.zotero.clear ? null : { userId: str(b.zotero.userId, 20), key: str(b.zotero.key, 60) };
    await kv.put('keys', JSON.stringify(keys));
    await kv.delete('checks');
    out.zotero = { connected: !!keys.zotero?.key, userId: keys.zotero?.userId || '' };
  }
  return json(out, { headers: { 'cache-control': 'no-store' } });
}
