// Fills in `title:` for bookshelf entries that lack one, by fetching the page.
//
// Runs as part of `prebuild`, so the owner adds a url and nothing else. The
// result is written back into content/bookshelf.yml: locally that pins the
// title for the owner to commit (`npm run bookshelf`); on Vercel the write is
// discarded with the build container, which is fine, it refetches next build.
// A fetch failure is never fatal: the renderer falls back to the hostname.
// The write-back re-dumps the YAML, so of the comments only the header at the
// top of the file survives; one between entries is lost.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { fillTitles, leadingComments } from './lib/bookshelf-titles.mjs';

const FILE = path.join(process.cwd(), 'content/bookshelf.yml');

if (!fs.existsSync(FILE)) process.exit(0);

const text = fs.readFileSync(FILE, 'utf8');
const doc = yaml.load(text, { schema: yaml.CORE_SCHEMA }) || {};
const items = Array.isArray(doc.items) ? doc.items : [];
const already = items.filter((i) => i?.url && i.title).length;

const { items: filledItems, filled, failed } = await fillTitles(items);

if (filled > 0 && fs.readFileSync(FILE, 'utf8') !== text) {
  // The fetches take seconds; an edit saved meanwhile wins over the titles.
  console.warn('bookshelf: file changed while fetching, titles not written');
} else if (filled > 0) {
  const body = yaml.dump(
    { ...doc, items: filledItems },
    { lineWidth: -1, quotingType: "'", forceQuotes: false }
  );
  // js-yaml drops comments; carry the file's own header over by hand.
  fs.writeFileSync(FILE, leadingComments(text) + body);
}

console.log(
  `bookshelf: ${filled} titles filled, ${failed} failed, ${already} already set`
);
