/* Publish the site's custom Fournée look (docs/app-reference.md: "On Publish, keep the look as CSS").
   The custom look is a third choice for visitors: the moon jellyfish cycles light → dark → custom. Everyone starts on light.
   PUT { css }  ·  DELETE  ·  GET → { custom: { at } | null }. Served by /fournee/look.css. Access-protected. */
import { json, error } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/access.js';

export const prerender = false;
const KEY = 'fournee:custom';

export async function GET({ request, platform }) {
  await requireAdmin(request);
  const p = await platform.env.ADMIN.get(KEY, 'json');
  return json({ custom: p ? { at: p.at, scheme: p.scheme } : null }, { headers: { 'cache-control': 'no-store' } });
}

export async function PUT({ request, platform }) {
  const by = await requireAdmin(request);
  const b = await request.json().catch(() => null);
  if (!b || typeof b.css !== 'string') error(400, 'Expected { css }');
  if (b.css.length > 200 * 1024 || /<\/?style|<script/i.test(b.css)) error(400, 'That is not a look.');
  const at = new Date().toISOString();
  await platform.env.ADMIN.put(KEY, JSON.stringify({ css: b.css, at, by, scheme: b.scheme === 'dark' ? 'dark' : 'light' }));
  return json({ ok: true, at });
}

export async function DELETE({ request, platform }) {
  await requireAdmin(request);
  await platform.env.ADMIN.delete(KEY);
  return json({ ok: true });
}
