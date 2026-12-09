/* Checks the Cloudflare Access login on admin requests (a second lock behind the Access rule at the edge).
   Verifies the signed Cf-Access-Jwt-Assertion header against the team's public keys, the app's audience
   tag and the allowed email. */
export const ACCESS = {
  team: 'https://chromaglow.cloudflareaccess.com',
  aud: '0c3cbf8723cb04817cdae2cd3530efbb62f457fb8fe047373a3a340d1e174711',
  emails: ['chromaglow@gmail.com']
};

let keyCache = { at: 0, keys: [] };

const b64urlBytes = (s) => {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};
const b64urlJson = (s) => JSON.parse(new TextDecoder().decode(b64urlBytes(s)));

async function keys() {
  if (Date.now() - keyCache.at < 3600e3 && keyCache.keys.length) return keyCache.keys;
  const r = await fetch(ACCESS.team + '/cdn-cgi/access/certs');
  const j = await r.json();
  keyCache = { at: Date.now(), keys: j.keys || [] };
  return keyCache.keys;
}

/** @returns {Promise<string|null>} the signed-in email, or null */
export async function accessEmail(request) {
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = b64urlJson(parts[0]);
    const payload = b64urlJson(parts[1]);
    const jwk = (await keys()).find((k) => k.kid === header.kid);
    if (!jwk || header.alg !== 'RS256') return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    if (!ok) return null;
    const now = Math.floor(Date.now() / 1000);
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!aud.includes(ACCESS.aud) || payload.iss !== ACCESS.team || (payload.exp && payload.exp < now)) return null;
    const email = String(payload.email || '').toLowerCase();
    return ACCESS.emails.includes(email) ? email : null;
  } catch (e) {
    return null;
  }
}

/** Throws 403 unless the request carries a valid Access login for an allowed email. */
export async function requireAdmin(request) {
  const email = await accessEmail(request);
  if (!email) {
    const { error } = await import('@sveltejs/kit');
    error(403, 'Sign in at distributedmind.org/admin first.');
  }
  return email;
}
