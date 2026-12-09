/* The custom Fournée look published at /admin, scoped to html[data-theme="custom"] (the third stop of the moon
   jellyfish). --dm-custom: 1 tells the page a custom look exists. Empty until one is published. Cached for a minute. */
export const prerender = false;

export async function GET({ platform }) {
  let p = null;
  try { p = await platform?.env?.ADMIN?.get('fournee:custom', 'json'); } catch (e) {}
  const css = p?.css ? `:root { --dm-custom: 1; }\n${p.css}` : '/* no custom look published */';
  return new Response(css, { headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'public, max-age=60, s-maxage=60' } });
}
