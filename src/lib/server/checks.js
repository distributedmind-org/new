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
    // OSF stopped new projects on 2026-11-16; r39gu is Ezra's profile. Preregistrations are standalone registrations.
    const j = await (await get('https://api.osf.io/v2/users/r39gu/registrations/?page[size]=1&sort=-date_modified')).json();
    const n = j?.links?.meta?.total ?? j?.meta?.total ?? (j?.data?.length || 0), r = j?.data?.[0]?.attributes;
    return { lastChanged: iso(r?.date_modified), summary: n ? `${n} registration${n === 1 ? '' : 's'}; newest "${r?.title}"` : 'profile live; no registrations yet' };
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

/* ---------- sync check: does each page carry the facts it should? ---------- */
const stripHtml = (h) => String(h || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&rsquo;|&lsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&mdash;|&ndash;/g, '-');
export const norm = (t) => String(t || '').normalize('NFC').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015]/g, '-').replace(/\s+/g, ' ');

/** Public text of each checkable surface. null = the page doesn't exist; throws = couldn't check. */
const TEXTS = {
  async site(platform) {
    const paths = ['/', '/about', '/program'];
    const parts = await Promise.all(paths.map(async (p) => {
      const req = new Request('https://distributedmind.org' + p);
      const r = platform?.env?.ASSETS ? await platform.env.ASSETS.fetch(req) : await get(req.url);
      return r.ok ? stripHtml(await r.text()) : '';
    }));
    return parts.join(' ');
  },
  async substack() {
    const [about, feed] = await Promise.all([get('https://distmind.substack.com/about').then((r) => r.text()), get('https://distmind.substack.com/feed').then((r) => r.text())]);
    const chan = (feed.match(/<channel>[\s\S]*?<item>/) || [''])[0];
    return stripHtml(about) + ' ' + stripHtml(chan.replace(/<!\[CDATA\[|\]\]>/g, ''));
  },
  async github() {
    const org = await (await get('https://api.github.com/orgs/distributedmind-org', { headers: { accept: 'application/vnd.github+json' } })).json();
    let readme = null;
    try { readme = await (await get('https://raw.githubusercontent.com/distributedmind-org/.github/main/profile/README.md')).text(); } catch (e) { if (!/404/.test(String(e.message))) throw e; }
    if (readme == null && !org.description) return null;
    return [org.name, org.description, org.blog, readme].filter(Boolean).join(' ');
  },
  async orcid() {
    const j = await (await get(`https://pub.orcid.org/v3.0/${ORCID}/person`, { headers: { accept: 'application/json' } })).json();
    const n = j?.name || {};
    const urls = (j?.['researcher-urls']?.['researcher-url'] || []).map((u) => `${u['url-name'] || ''} ${u.url?.value || ''}`);
    const kw = (j?.keywords?.keyword || []).map((k) => k.content);
    return [n['given-names']?.value, n['family-name']?.value, n['credit-name']?.value, j?.biography?.content, ...urls, ...kw, ORCID].filter(Boolean).join(' ');
  },
  async osf() {
    const j = await (await get('https://api.osf.io/v2/users/r39gu/')).json();
    const a = j?.data?.attributes || {};
    return [a.full_name, a.given_name, a.family_name, JSON.stringify(a.social || {}), JSON.stringify(a.employment || []), JSON.stringify(a.education || [])].join(' ');
  }
};

/** For each fact and each surface it should appear on: present | missing | no-page | cant-check */
export async function runSync(facts, platform) {
  const wanted = new Set((facts || []).flatMap((f) => f.surfaces || []).filter((id) => TEXTS[id]));
  const texts = {};
  await Promise.all([...wanted].map(async (id) => {
    try { const t = await TEXTS[id](platform); texts[id] = t == null ? { state: 'no-page' } : { state: 'ok', text: norm(t) }; }
    catch (e) { texts[id] = { state: 'cant-check', error: String(e.message || e).slice(0, 100) }; }
  }));
  const out = {};
  for (const f of facts || []) {
    out[f.id] = {};
    for (const id of f.surfaces || []) {
      const t = texts[id];
      if (!t) out[f.id][id] = 'cant-check';
      else if (t.state !== 'ok') out[f.id][id] = t.state;
      else out[f.id][id] = t.text.includes(norm(f.value)) ? 'present' : 'missing';
    }
  }
  return out;
}

export async function runChecks(keys, facts = [], platform = null) {
  const out = {};
  await Promise.all(Object.entries(CHECKS).map(async ([id, fn]) => {
    try { out[id] = { state: 'ok', ...(await fn(keys)) }; }
    catch (e) { out[id] = { state: 'cant-reach', error: String(e.message || e).slice(0, 120) }; }
  }));
  for (const id of TRACKED_BY_LEDGER) out[id] = { state: 'ledger' };
  let sync = {};
  try { sync = await runSync(facts, platform); } catch (e) {}
  return { at: new Date().toISOString(), results: out, sync };
}
