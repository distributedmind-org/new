/* Public, read-only: the live Hydra screensaver settings. Edited at /admin/hydra. */
import { json } from '@sveltejs/kit';
import { normalize } from '$lib/hydra/settings.js';

export const prerender = false;

export async function GET({ platform }) {
  let stored = null;
  try { stored = await platform?.env?.HYDRA?.get('settings', 'json'); } catch (e) {}
  return json(normalize(stored || {}), { headers: { 'cache-control': 'public, max-age=60, s-maxage=60' } });
}
