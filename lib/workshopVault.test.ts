import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exportJWK, generateKeyPair, SignJWT, createLocalJWKSet } from 'jose';
import {
  clearedCookie,
  isOwner,
  isOwnerSignIn,
  sessionCookie,
} from './workshopAuth.mjs';
import { PROJECTS } from './workshop.ts';
import {
  byDir,
  claudeCommand,
  claudeLink,
  FOLDERS,
  locate,
  promptFor,
  search,
} from './workshopVault.ts';

const env = {
  GOOGLE_CLIENT_ID: 'ours.apps.googleusercontent.com',
  WORKSHOP_OWNER_EMAIL: 'owner@example.com',
  WORKSHOP_SESSION_SECRET: 'x'.repeat(64),
};
const { publicKey, privateKey } = await generateKeyPair('RS256');
const keys = createLocalJWKSet({
  keys: [{ ...(await exportJWK(publicKey)), alg: 'RS256', kid: 'k' }],
});
const google = (over = {}, key = privateKey, exp = '1h') =>
  new SignJWT({ email: 'owner@example.com', email_verified: true, ...over })
    .setProtectedHeader({ alg: 'RS256', kid: 'k' })
    .setIssuer((over as any).iss ?? 'https://accounts.google.com')
    .setAudience((over as any).aud ?? env.GOOGLE_CLIENT_ID)
    .setExpirationTime(exp)
    .sign(key);

test('the owner can sign in', async () => {
  assert.equal(await isOwnerSignIn(await google(), env, keys), true);
  assert.equal(
    await isOwnerSignIn(
      await google({ email: 'Owner@Example.com' }),
      env,
      keys
    ),
    true
  );
});

test('nobody else can sign in', async () => {
  const other = await generateKeyPair('RS256');
  const bad = {
    'another account': await google({ email: 'someone@example.com' }),
    'an unverified address': await google({ email_verified: false }),
    'no address': await google({ email: undefined }),
    'a token for another site': await google({ aud: 'theirs' }),
    'another issuer': await google({ iss: 'https://evil.example' }),
    'a forged signature': await google({}, other.privateKey),
    'an expired token': await google({}, privateKey, '-1h'),
    'not a token': 'hello',
  };
  for (const [name, token] of Object.entries(bad))
    assert.equal(await isOwnerSignIn(token, env, keys), false, name);
});

test('a missing setting locks the door', async () => {
  const token = await google();
  for (const k of ['GOOGLE_CLIENT_ID', 'WORKSHOP_OWNER_EMAIL'])
    assert.equal(
      await isOwnerSignIn(token, { ...env, [k]: '' }, keys),
      false,
      k
    );
  await assert.rejects(sessionCookie({ ...env, WORKSHOP_SESSION_SECRET: '' }));
});

const withCookie = (cookie?: string) =>
  new Request('https://x.test/', { headers: cookie ? { cookie } : {} });

test('the session cookie is checked on every request', async () => {
  const set = await sessionCookie(env);
  assert.match(set, /HttpOnly; Secure; SameSite=Lax/);
  const cookie = set.split(';')[0];
  assert.equal(await isOwner(withCookie(`a=1; ${cookie}`), env), true);
  assert.equal(await isOwner(withCookie(), env), false);
  assert.equal(
    await isOwner(withCookie(clearedCookie.split(';')[0]), env),
    false
  );
  assert.equal(await isOwner(withCookie(`${cookie}x`), env), false);
  const moved = { ...env, WORKSHOP_OWNER_EMAIL: 'new@example.com' };
  assert.equal(await isOwner(withCookie(cookie), moved), false);
  const rotated = { ...env, WORKSHOP_SESSION_SECRET: 'y'.repeat(64) };
  assert.equal(await isOwner(withCookie(cookie), rotated), false);
});

const file = (dir: string, name: string) => ({ id: name, dir, name, size: 1 });
const project = (folder: string, files: any[]) =>
  ({ folder, path: `/a/${folder}`, what: 'dolls', files }) as any;
const all = [
  project('nesting_crews', [file('skate', 'b_1.stl'), file('', 'plate.stl')]),
  project('3d/utilities', [file('stl', 'hinge.stl')]),
];

test('every project on the page has a folder', () => {
  for (const p of PROJECTS) assert.ok(FOLDERS[p.slug], p.slug);
});

test('a page project finds its folder and subfolder', () => {
  assert.equal(locate('curb-club', all)?.project.folder, 'nesting_crews');
  assert.equal(locate('curb-club', all)?.dir, 'skate');
  assert.equal(locate('parts-kit', all)?.dir, '');
  assert.equal(locate('coit-tower', all), undefined);
});

test('search needs every word and treats _ as a space', () => {
  assert.equal(search(all, ''), all);
  assert.deepEqual(
    search(all, 'crews b 1').map((p) => p.files.length),
    [1]
  );
  assert.equal(search(all, 'crews hinge').length, 0);
});

test('files are grouped with the top folder first', () => {
  assert.deepEqual(
    byDir(all[0].files).map(([d]) => d),
    ['', 'skate']
  );
});

test('the Claude link and command survive awkward text', () => {
  const said = promptFor(`don't & "do" $(x)\n#1`);
  const url = new URL(claudeLink('/a/b c', said));
  assert.equal(url.searchParams.get('cwd'), '/a/b c');
  assert.equal(url.searchParams.get('q'), said);
  assert.ok(promptFor('x'.repeat(9000)).length < 5000);
  assert.ok(claudeCommand("/a/it's", 'hi').startsWith(`cd '/a/it'\\''s' && `));
});
