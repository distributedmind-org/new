/* Admin API for the Hydra screensaver. Behind Cloudflare Access (distributedmind.org/api/admin/*),
   and checked again here. GET: current settings, saved presets and publish history. PUT: save. */
import { json, error } from '@sveltejs/kit';
import { normalize } from '$lib/hydra/settings.js';
import { accessEmail } from '$lib/server/access.js';

export const prerender = false;

async function guard(request, platform) {
  const email = await accessEmail(request);
  if (!email) error(403, 'Sign in at distributedmind.org/admin/hydra first.');
  const kv = platform?.env?.HYDRA;
  if (!kv) error(500, 'Settings store is not connected.');
  return { email, kv };
}

export async function GET({ request, platform }) {
  const { email, kv } = await guard(request, platform);
  const [settings, presets, meta] = await Promise.all([kv.get('settings', 'json'), kv.get('presets', 'json'), kv.get('meta', 'json')]);
  return json({ email, settings: normalize(settings || {}), presets: presets || {}, meta: meta || null }, { headers: { 'cache-control': 'no-store' } });
}

export async function PUT({ request, platform }) {
  const { email, kv } = await guard(request, platform);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') error(400, 'Expected JSON.');
  const out = {};
  if (body.settings) {
    out.settings = normalize(body.settings);
    await kv.put('settings', JSON.stringify(out.settings));
    const meta = (await kv.get('meta', 'json')) || { history: [] };
    meta.publishedAt = new Date().toISOString();
    meta.by = email;
    meta.history = [{ at: meta.publishedAt, settings: out.settings }, ...(meta.history || [])].slice(0, 10);
    await kv.put('meta', JSON.stringify(meta));
    out.meta = meta;
  }
  if (body.presets && typeof body.presets === 'object') {
    const clean = {};
    for (const [name, s] of Object.entries(body.presets).slice(0, 30)) {
      const n = String(name).slice(0, 40).trim();
      if (n) clean[n] = normalize(s);
    }
    await kv.put('presets', JSON.stringify(clean));
    out.presets = clean;
  }
  return json(out, { headers: { 'cache-control': 'no-store' } });
}
