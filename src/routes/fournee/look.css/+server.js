/* The published Fournée look, painted on every page after the site's built-in recipes.
   Empty until something is published at /admin (Fournee settings). Cached for a minute at the edge and in browsers. */
export const prerender = false;

export async function GET({ platform }) {
  let p = null;
  try { p = await platform?.env?.ADMIN?.get('fournee:published', 'json'); } catch (e) {}
  const parts = ['/* Fournée look published at distributedmind.org/admin */'];
  if (p?.light?.css) parts.push(p.light.css);
  if (p?.dark?.css) parts.push(p.dark.css);
  if (p?.type?.css) parts.push(p.type.css);
  return new Response(parts.join('\n'), { headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'public, max-age=60, s-maxage=60' } });
}
