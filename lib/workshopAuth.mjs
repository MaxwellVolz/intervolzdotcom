// Who may open the owner's part of /workshop/. Used by the functions in
// api/workshop/, never by the browser. The owner's address is an environment
// variable because this repository is public.
import { createRemoteJWKSet, jwtVerify, SignJWT } from 'jose';

export const COOKIE = '__Host-workshop';
const DAYS = 30;
const googleKeys = createRemoteJWKSet(
  new URL('https://www.googleapis.com/oauth2/v3/certs')
);

const same = (a, b) =>
  typeof a === 'string' &&
  typeof b === 'string' &&
  b.trim() !== '' &&
  a.trim().toLowerCase() === b.trim().toLowerCase();

const secretOf = (env) => {
  const s = env.WORKSHOP_SESSION_SECRET ?? '';
  if (s.length < 32) throw new Error('WORKSHOP_SESSION_SECRET is not set');
  return new TextEncoder().encode(s);
};

/**
 * True only for a fresh Google sign-in, made for this site, by the owner.
 * @param {string} credential
 * @param {Record<string, string | undefined>} env
 * @param {import('jose').JWTVerifyGetKey} keys
 */
export async function isOwnerSignIn(credential, env, keys = googleKeys) {
  // Without an audience, jose would accept a token made for any other site.
  if (!env.GOOGLE_CLIENT_ID || !env.WORKSHOP_OWNER_EMAIL) return false;
  try {
    const { payload } = await jwtVerify(credential, keys, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: env.GOOGLE_CLIENT_ID,
      algorithms: ['RS256'],
      requiredClaims: ['exp'],
    });
    return (
      payload.email_verified === true &&
      same(payload.email, env.WORKSHOP_OWNER_EMAIL)
    );
  } catch {
    return false;
  }
}

export async function sessionCookie(env) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(env.WORKSHOP_OWNER_EMAIL)
    .setAudience('workshop')
    .setExpirationTime(`${DAYS}d`)
    .sign(secretOf(env));
  return `${COOKIE}=${token}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}

export const clearedCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

/** Checked on every request, so changing the owner or the secret signs everyone out. */
export async function isOwner(request, env) {
  const found = (request.headers.get('cookie') ?? '')
    .split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`));
  if (!found) return false;
  try {
    const { payload } = await jwtVerify(
      found.slice(COOKIE.length + 1),
      secretOf(env),
      {
        audience: 'workshop',
        algorithms: ['HS256'],
        requiredClaims: ['exp', 'sub'],
      }
    );
    return same(payload.sub, env.WORKSHOP_OWNER_EMAIL);
  } catch {
    return false;
  }
}

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'private, no-store',
      ...headers,
    },
  });
