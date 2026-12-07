import { getEntries } from '$lib/data/feed.js';
export const prerender = false;
export async function load({ fetch, setHeaders }) {
  setHeaders({ 'cache-control': 'public, max-age=900' });
  return { entries: await getEntries(fetch) };
}
