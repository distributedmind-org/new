/* Storage adapter for the Fournée panel (KitchenStore.httpAdapter): GET/PUT /api/admin/fournee/store/<key>.
   Keeps the panel's published look, draft and saved palettes as text; never reads into them. Access-protected. */
import { error, text } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/access.js';

export const prerender = false;
const ok = (k) => /^[A-Za-z0-9._-]{1,80}$/.test(k);

export async function GET({ request, platform, params }) {
  await requireAdmin(request);
  if (!ok(params.key)) error(400, 'Bad key');
  const v = await platform?.env?.ADMIN?.get('fournee:store:' + params.key);
  if (v == null) error(404, 'Not saved yet');
  return text(v, { headers: { 'cache-control': 'no-store', 'content-type': 'application/json' } });
}

export async function PUT({ request, platform, params }) {
  await requireAdmin(request);
  if (!ok(params.key)) error(400, 'Bad key');
  const v = await request.text();
  if (v.length > 512 * 1024) error(413, 'Too large');
  await platform.env.ADMIN.put('fournee:store:' + params.key, v);
  return new Response(null, { status: 204 });
}
