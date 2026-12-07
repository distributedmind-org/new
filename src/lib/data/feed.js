/* The lab notebook lives in full on Substack. The site reads its RSS feed and lists the entries, linking out.
   Runs on the server (a Cloudflare Worker), cached for 15 minutes. */
import { site } from './site.js';

const FEED = site.substack.replace(/\/$/, '') + '/feed';

function decode(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&')
    .trim();
}
function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : '';
}
function plain(html) {
  return decode(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function getEntries(fetchFn = fetch) {
  try {
    const res = await fetchFn(FEED, { headers: { 'user-agent': 'distributedmind.org feed reader' }, cf: { cacheTtl: 900, cacheEverything: true } });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.split(/<item[\s>]/i).slice(1).map((chunk) => {
      const title = tag(chunk, 'title');
      const link = tag(chunk, 'link');
      const date = new Date(tag(chunk, 'pubDate'));
      const excerpt = plain(tag(chunk, 'description')).slice(0, 220);
      const image = (chunk.match(/<enclosure[^>]+url="([^"]+)"/i) || [])[1] || '';
      const tags = [...chunk.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)].map((m) => decode(m[1]).toLowerCase()).filter(Boolean);
      const ok = !isNaN(date);
      return {
        title, link, excerpt, image, tags,
        iso: ok ? date.toISOString() : '',
        date: ok ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '',
        month: ok ? date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
      };
    });
    return items.filter((i) => i.title && i.link);
  } catch (e) {
    return [];
  }
}
