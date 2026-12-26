// Pure logic for the bookshelf: the YAML shape, the topic colours, the
// sort and the filter. No fs here so Node can run it directly under `node --test`;
// the file read lives in getBookshelf.ts.
import yaml from 'js-yaml';

export type BookshelfEntry = {
  url: string;
  title?: string;
  note?: string;
  category?: string;
  added?: string;
  author?: string;
};

export type Book = BookshelfEntry & {
  displayTitle: string;
  /** Topic colour, bright enough to read as text on the dark page. */
  accent: string;
};

export const PALETTE = {
  emerald: '#6ee7b7',
  cyan: '#7dd3fc',
  violet: '#c4b5fd',
  amber: '#fcd34d',
  rose: '#fda4af',
  zinc: '#d4d4d8',
} as const;

type Family = keyof typeof PALETTE;

// Same names as TAG_COLORS in pages/index.tsx, collapsed to the nearest of the
// six families. Add a category here and in the Decap select in
// public/admin/config.yml.
export const CATEGORY_FAMILY: Record<string, Family> = {
  web: 'emerald',
  automation: 'emerald',
  fastapi: 'emerald',
  backend: 'emerald',
  howto: 'emerald',
  blog: 'emerald',
  react: 'cyan',
  threeJS: 'cyan',
  dataviz: 'cyan',
  docker: 'cyan',
  windows: 'cyan',
  networking: 'cyan',
  'CI/CD': 'cyan',
  ai: 'violet',
  llm: 'violet',
  ml: 'violet',
  arvr: 'violet',
  '@meta': 'violet',
  python: 'amber',
  javascript: 'amber',
  rust: 'amber',
  swift: 'amber',
  blender: 'amber',
  hacking: 'amber',
  art: 'rose',
  rant: 'rose',
  n8n: 'rose',
  unity: 'zinc',
};

export const CATEGORIES: string[] = Object.keys(CATEGORY_FAMILY);

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function fallbackTitle(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    const seg = u.pathname.split('/').filter(Boolean)[0];
    return seg ? `${host}/${seg}` : host;
  } catch {
    return url;
  }
}

export function accentFor(category?: string): string {
  // hasOwn, not a bare lookup: `constructor` is a category name someone could
  // type, and it must land on zinc rather than on Object.prototype.
  return category && Object.hasOwn(CATEGORY_FAMILY, category)
    ? PALETTE[CATEGORY_FAMILY[category]]
    : PALETTE.zinc;
}

// Newest first; file order breaks ties; undated entries sink to the bottom.
// Array.prototype.sort is stable, so the tiebreak is free.
export function sortEntries<T extends BookshelfEntry>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (!a.added && !b.added) return 0;
    if (!a.added) return 1;
    if (!b.added) return -1;
    return b.added.localeCompare(a.added);
  });
}

export function toBooks(items: BookshelfEntry[]): Book[] {
  return sortEntries(items).map((e) => ({
    ...e,
    displayTitle: e.title || fallbackTitle(e.url),
    accent: accentFor(e.category),
  }));
}

// Curly quotes in a title should match the straight ones people type.
const plain = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'");

/** Every word has to appear somewhere; `#ai` matches topics starting with ai. */
export function filterBooks(books: Book[], query: string): Book[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return books;
  return books.filter((b) => {
    const topic = plain(b.category ?? '');
    const text = plain(
      [b.displayTitle, b.author, b.note, b.category, hostOf(b.url)].join(' ')
    );
    return words.every((w) =>
      w.length > 1 && w.startsWith('#')
        ? topic.startsWith(w.slice(1))
        : text.includes(w)
    );
  });
}

// Tolerant of both the hand-written file and what Decap writes back: empty
// strings and nulls are dropped, dates stay strings (CORE_SCHEMA never builds
// Date objects), and a datetime with a time part is cut to the date.
export function parseBookshelf(yamlText: string): BookshelfEntry[] {
  const doc = yaml.load(yamlText, { schema: yaml.CORE_SCHEMA }) as
    | { items?: unknown }
    | null
    | undefined;
  const raw = doc && Array.isArray(doc.items) ? doc.items : [];
  const out: BookshelfEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const entry: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
      if (v === '' || v === null || v === undefined) continue;
      // `title: 1984` loads as a number under any schema; every field here is
      // text, and a numeric displayTitle has no .length, so width went NaN.
      entry[k] =
        typeof v === 'number' || typeof v === 'boolean' ? String(v) : v;
    }
    if (typeof entry.url !== 'string' || !entry.url) continue;
    if (typeof entry.added === 'string' && entry.added.length > 10) {
      entry.added = entry.added.slice(0, 10);
    }
    out.push(entry as BookshelfEntry);
  }
  return out;
}
