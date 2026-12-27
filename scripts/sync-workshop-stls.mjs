// Copies every STL in ~/_art to the private file store behind the owner login on
// /workshop/. Run by hand after a build:  npm run stls   (add -- --dry to look only)
//
// Needs BLOB_READ_WRITE_TOKEN, from .env.local (`vercel env pull .env.local`).
// Vercel's free plan allows 2,000 uploads a month across the whole account and
// locks file storage for 30 days past that, so only changed files are sent, and
// the script stops itself early.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { del, get, put } from '@vercel/blob';

const MONTHLY_LIMIT = 1400;
const SKIP = new Set([
  'references',
  '_backup',
  'node_modules',
  '.venv',
  '.git',
]);
const ART = path.join(homedir(), '_art');
const dry = process.argv.includes('--dry');
const force = process.argv.includes('--force');
const zip = promisify(gzip);
const mb = (n) => `${(n / 1e6).toFixed(0)} MB`;

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error('No BLOB_READ_WRITE_TOKEN. Run: vercel env pull .env.local');
  process.exit(1);
}

async function stls(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !SKIP.has(e.name)) out.push(...(await stls(p)));
    else if (e.isFile() && /\.stl$/i.test(e.name)) out.push(p);
  }
  return out;
}

async function pool(items, size, work) {
  const queue = [...items];
  const run = async () => {
    for (let next; (next = queue.shift()); ) await work(next);
  };
  const done = await Promise.allSettled(Array.from({ length: size }, run));
  const failed = done.find((d) => d.status === 'rejected');
  if (failed) throw failed.reason;
}

const catalog = JSON.parse(
  await readFile(path.join(ART, 'catalog.json'), 'utf8')
);
const where = new Map(); // content hash -> a file with that content
const projects = [];
for (const p of catalog.projects) {
  if (p.folder === '_template') continue;
  const dir = p.path
    ? p.path.replace(/^~/, homedir())
    : path.join(ART, p.folder);
  const files = [];
  for (const file of (await stls(dir)).sort()) {
    const bytes = await readFile(file);
    const id = createHash('sha256').update(bytes).digest('hex');
    where.set(id, file);
    files.push({
      id,
      dir: path.relative(dir, path.dirname(file)),
      name: path.basename(file),
      size: bytes.length,
    });
  }
  const { folder, group, status, what, material } = p;
  projects.push({ folder, path: dir, group, status, what, material, files });
}
const count = projects.reduce((n, p) => n + p.files.length, 0);

const found = await get('manifest.json', {
  access: 'private',
  token,
  useCache: false,
});
const old = found?.stream ? await new Response(found.stream).json() : null;
const stored = new Set(old?.stored ?? []);
const month = new Date().toISOString().slice(0, 7);
let uploads = old?.uploads?.month === month ? old.uploads.count : 0;

const missing = [...where.keys()].filter((id) => !stored.has(id));
const stale = [...stored].filter((id) => !where.has(id));
console.log(
  `${count} STLs in ${projects.length} projects: ${missing.length} to upload, ${stale.length} to remove. ${uploads} uploads so far in ${month}.`
);
if (stale.length > stored.size / 2 && !force) {
  console.error(
    'More than half of the stored files are gone from ~/_art. Nothing changed. Add -- --force if that is right.'
  );
  process.exit(1);
}
if (uploads + missing.length > MONTHLY_LIMIT) {
  console.error(
    `That would pass ${MONTHLY_LIMIT} uploads this month, too close to Vercel's limit. Nothing changed.`
  );
  process.exit(1);
}
if (dry) process.exit(0);

const save = (list, synced) =>
  put(
    'manifest.json',
    JSON.stringify({
      synced,
      root: ART,
      projects: list,
      stored: [...stored],
      uploads: { month, count: ++uploads },
    }),
    {
      access: 'private',
      token,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 60,
    }
  );

let sent = 0;
let size = 0;
try {
  await pool(missing, 8, async (id) => {
    const body = await zip(await readFile(where.get(id)));
    uploads++;
    await put(`stl/${id}.stl.gz`, body, {
      access: 'private',
      token,
      allowOverwrite: true,
      contentType: 'application/gzip',
    });
    stored.add(id);
    size += body.length;
    if (++sent % 50 === 0) console.log(`  ${sent}/${missing.length}`);
  });
} catch (e) {
  // Remember what did arrive, so the next run does not send it again.
  await save(old?.projects ?? [], old?.synced ?? null);
  throw e;
}
stale.forEach((id) => stored.delete(id));
await save(projects, new Date().toISOString());
if (stale.length)
  await del(
    stale.map((id) => `stl/${id}.stl.gz`),
    { token }
  );
console.log(
  `Done: ${sent} sent (${mb(size)} compressed), ${uploads} uploads in ${month}.`
);
