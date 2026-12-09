/* Publish a Fournée look for the whole site, as CSS (docs/app-reference.md: "On Publish, keep the look as CSS").
   PUT { scheme: 'light'|'dark', colors, type }  ·  DELETE ?scheme=light|dark|all  ·  GET → what is published.
   Served to every page by /fournee/look.css. Access-protected. */
import { json, error } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/access.js';

export const prerender = false;
const KEY = 'fournee:published';

export async function GET({ request, platform }) {
  await requireAdmin(request);
  const p = (await platform.env.ADMIN.get(KEY, 'json')) || {};
  return json({ light: p.light ? { at: p.light.at } : null, dark: p.dark ? { at: p.dark.at } : null, type: p.type ? { at: p.type.at, from: p.type.from } : null }, { headers: { 'cache-control': 'no-store' } });
}

export async function PUT({ request, platform }) {
  const by = await requireAdmin(request);
  const b = await request.json().catch(() => null);
  if (!b || !['light', 'dark'].includes(b.scheme) || typeof b.colors !== 'string' || typeof b.type !== 'string') error(400, 'Expected { scheme, colors, type }');
  if (b.colors.length + b.type.length > 200 * 1024 || /<\/?style|<script/i.test(b.colors + b.type)) error(400, 'That is not a look.');
  const p = (await platform.env.ADMIN.get(KEY, 'json')) || {};
  const at = new Date().toISOString();
  p[b.scheme] = { css: b.colors, at, by };
  p.type = { css: b.type, at, from: b.scheme };
  await platform.env.ADMIN.put(KEY, JSON.stringify(p));
  return json({ ok: true, at });
}

export async function DELETE({ request, platform, url }) {
  await requireAdmin(request);
  const which = url.searchParams.get('scheme') || 'all';
  const p = (await platform.env.ADMIN.get(KEY, 'json')) || {};
  if (which === 'all') { await platform.env.ADMIN.delete(KEY); return json({ ok: true }); }
  if (!['light', 'dark'].includes(which)) error(400, 'scheme must be light, dark or all');
  delete p[which];
  if (!p.light && !p.dark) delete p.type;
  await platform.env.ADMIN.put(KEY, JSON.stringify(p));
  return json({ ok: true });
}
