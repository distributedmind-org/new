/* Asks each surface when it last changed. Every check returns plain data; the page turns it into sentences.
   state: ok | needs-key | cant-reach | ledger */
import { TRACKED_BY_LEDGER } from '$lib/admin/surfaces.js';

const UA = { 'user-agent': 'distributedmind-admin (ezra@distributedmind.org)' };
const ORCID = '0009-0008-9711-6646';

async function get(url, opts = {}) {
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { ...opts, headers: { ...UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(9000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r;
    } catch (e) { last = e; }
  }
  throw last;
}
const iso = (d) => { if (!d) return null; const s = String(d); const t = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(s) || /GMT|UTC/.test(s) ? s : s + 'Z'); return Number.isFinite(t) ? new Date(t).toISOString() : null; };
const firstLine = (s) => String(s || '').split('\n')[0].trim();

const CHECKS = {
  async site() {
    const j = await (await get('https://api.github.com/repos/distributedmind-org/new/commits?per_page=6', { headers: { accept: 'application/vnd.github+json' } })).json();
    const commits = j.map((c) => ({ date: iso(c.commit.committer.date), text: firstLine(c.commit.message), url: c.html_url }));
    return { lastChanged: commits[0]?.date, summary: commits[0]?.text, events: commits.map((c) => ({ date: c.date, text: 'Site: ' + c.text, url: c.url })) };
  },
  async github() {
    const j = await (await get('https://api.github.com/orgs/distributedmind-org/repos?sort=pushed&per_page=10', { headers: { accept: 'application/vnd.github+json' } })).json();
    const r = j[0];
    return { lastChanged: iso(r?.pushed_at), summary: r ? `${j.length} repositor${j.length === 1 ? 'y' : 'ies'}; ${r.name} was updated most recently` : 'no repositories yet' };
  },
  async substack() {
    const xml = await (await get('https://distmind.substack.com/feed')).text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
      const pick = (tag) => (m[1].match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`)) || [])[1]?.trim();
      return { title: pick('title'), url: pick('link'), date: iso(pick('pubDate')) };
    });
    return {
      lastChanged: items[0]?.date, summary: items[0] ? `latest post "${items[0].title}"` : 'no posts yet', latest: items[0] || null,
      posts: items.slice(0, 20),
      events: items.slice(0, 10).map((p) => ({ date: p.date, text: `Published "${p.title}" on Substack`, url: p.url }))
    };
  },
  async osf() {
    const j = await (await get('https://api.osf.io/v2/nodes/r39gu/')).json();
    const a = j.data.attributes;
    return { lastChanged: iso(a.date_modified), summary: `project "${a.title}"`, description: a.description || '' };
  },
  async orcid() {
    const j = await (await get(`https://pub.orcid.org/v3.0/${ORCID}/record`, { headers: { accept: 'application/json' } })).json();
    const ms = j?.history?.['last-modified-date']?.value;
    const works = j?.['activities-summary']?.works?.group?.length || 0;
    return { lastChanged: ms ? new Date(ms).toISOString() : null, summary: `${works} work${works === 1 ? '' : 's'} listed` };
  },
  async zenodo() {
    const j = await (await get(`https://zenodo.org/api/records?q=creators.orcid:%22${ORCID}%22&sort=mostrecent&size=1`, { headers: { accept: 'application/json' } })).json();
    const n = j?.hits?.total ?? 0, h = j?.hits?.hits?.[0];
    return { lastChanged: iso(h?.updated), summary: n ? `${n} record${n === 1 ? '' : 's'}; newest "${h.metadata?.title}"` : 'no records yet' };
  },
  async zotero(keys) {
    if (!keys?.zotero?.userId || !keys?.zotero?.key) return { state: 'needs-key' };
    const r = await get(`https://api.zotero.org/users/${encodeURIComponent(keys.zotero.userId)}/items/top?limit=1&sort=dateModified&direction=desc&format=json`, { headers: { 'Zotero-API-Key': keys.zotero.key, 'Zotero-API-Version': '3' } });
    const j = await r.json();
    const total = r.headers.get('Total-Results');
    return { lastChanged: iso(j[0]?.data?.dateModified), summary: `${total ?? '?'} item${total === '1' ? '' : 's'}; newest "${j[0]?.data?.title || 'untitled'}"` };
  }
};

export async function runChecks(keys) {
  const out = {};
  await Promise.all(Object.entries(CHECKS).map(async ([id, fn]) => {
    try { out[id] = { state: 'ok', ...(await fn(keys)) }; }
    catch (e) { out[id] = { state: 'cant-reach', error: String(e.message || e).slice(0, 120) }; }
  }));
  for (const id of TRACKED_BY_LEDGER) out[id] = { state: 'ledger' };
  return { at: new Date().toISOString(), results: out };
}
