// Pure logic for the bookshelf: the YAML shape, the palette, the sort and the
// spine geometry. No fs here so Node can run it directly under `node --test`;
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

export type Cover = {
  /** Cloth colour. */
  fill: string;
  /** The paired shade for rules, blocks and labels. */
  band: string;
  /** Lettering, at least 4.5:1 on both fill and band. */
  ink: string;
};

export type Book = BookshelfEntry &
  Cover & {
    displayTitle: string;
    /** What fits on a spine: long titles lose their subtitle. */
    spineTitle: string;
    /** Topic colour, bright enough to read as text on the dark page. */
    accent: string;
    heightVariant: 0 | 1 | 2 | 3 | 4;
    /** Which spine design the CSS draws: 0 plain, 1 label, 2 gilt, 3 two-tone. */
    labelStyle: 0 | 1 | 2 | 3;
    /** How many lines the title runs down the spine; the CSS clamps to this. */
    lines: 1 | 2 | 3;
    width: number;
    leans: boolean;
  };

// Roughly how many glyphs fit down a spine between the head and the author.
const CHARS_PER_LINE = 14;
const LINE_WIDTH = 16;
const SPINE_MIN = 30;
// Titles longer than this drop their subtitle on the spine.
const SPINE_TITLE_MAX = 40;

// Three bindings per topic: two deep cloths and one pale one, so a run of books
// on the same subject still looks like different books. The contrast of every
// ink is checked in bookshelf.test.ts.
export const PALETTE: Record<string, { accent: string; covers: Cover[] }> = {
  emerald: {
    accent: '#6ee7b7',
    covers: [
      { fill: '#1f5a45', band: '#17452f', ink: '#f5ecd3' },
      { fill: '#3f5f2c', band: '#2e4820', ink: '#f5ecd3' },
      { fill: '#b7cba6', band: '#cfdcbf', ink: '#1b3527' },
    ],
  },
  cyan: {
    accent: '#7dd3fc',
    covers: [
      { fill: '#1c4f70', band: '#143b55', ink: '#f3ecd9' },
      { fill: '#1f5f66', band: '#16484e', ink: '#f3ecd9' },
      { fill: '#a5c6cf', band: '#c3dade', ink: '#12303c' },
    ],
  },
  violet: {
    accent: '#c4b5fd',
    covers: [
      { fill: '#43397f', band: '#312a62', ink: '#f3ebdc' },
      { fill: '#663f78', band: '#4d2f5c', ink: '#f3ebdc' },
      { fill: '#c6b9da', band: '#dad1e7', ink: '#2c2150' },
    ],
  },
  amber: {
    accent: '#fcd34d',
    covers: [
      { fill: '#87440f', band: '#66330b', ink: '#faeed2' },
      { fill: '#69401f', band: '#4e2f16', ink: '#faeed2' },
      { fill: '#dfae4c', band: '#edca82', ink: '#38210a' },
    ],
  },
  rose: {
    accent: '#fda4af',
    covers: [
      { fill: '#8a2a35', band: '#691f28', ink: '#f8ead6' },
      { fill: '#6d2446', band: '#521a34', ink: '#f8ead6' },
      { fill: '#dfa390', band: '#edc3b5', ink: '#451520' },
    ],
  },
  zinc: {
    accent: '#d4d4d8',
    covers: [
      { fill: '#3b4048', band: '#2b2f36', ink: '#f1ece0' },
      { fill: '#524c45', band: '#3d3833', ink: '#f1ece0' },
      { fill: '#ddd5c1', band: '#ece6d8', ink: '#2b2722' },
    ],
  },
};

type Family = 'emerald' | 'cyan' | 'violet' | 'amber' | 'rose' | 'zinc';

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

// FNV-1a, 32-bit, non-negative. Stable across builds so a book keeps its
// height and lean forever.
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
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

// "tmux + Claude Code: Sessions, send-keys, and the Ceiling" is a title page,
// not a spine. Only cut when what is left still names the thing.
export function spineTitle(fullTitle: string): string {
  // Browsers set a curly apostrophe upright in vertical text, with a gap round
  // it ("Don ’ t"); the straight one rotates with the letters.
  const title = fullTitle.replace(/[‘’]/g, "'");
  if (title.length <= SPINE_TITLE_MAX) return title;
  const head = title.split(/:\s|\s\(/)[0].trim();
  return head.length >= 12 ? head : title;
}

export function spineColors(
  category?: string,
  url = ''
): Cover & { accent: string } {
  // hasOwn, not a bare lookup: `constructor` is a category name someone could
  // type, and it must land on zinc rather than on Object.prototype.
  const fam: Family =
    category && Object.hasOwn(CATEGORY_FAMILY, category)
      ? CATEGORY_FAMILY[category]
      : 'zinc';
  const { accent, covers } = PALETTE[fam];
  return { accent, ...covers[(hashString(url) >>> 12) % covers.length] };
}

export function spineGeometry(
  url: string,
  title: string
): Pick<Book, 'heightVariant' | 'labelStyle' | 'lines' | 'width' | 'leans'> {
  const hash = hashString(url);
  const lines = Math.min(
    3,
    Math.max(1, Math.ceil(title.length / CHARS_PER_LINE))
  ) as 1 | 2 | 3;
  // A three-line title needs the room, so it only gets the taller bindings.
  const heightVariant = lines === 3 ? 2 + ((hash >>> 3) % 3) : (hash >>> 3) % 5;
  return {
    lines,
    width: SPINE_MIN + (lines - 1) * LINE_WIDTH + (hash % 9),
    heightVariant: heightVariant as Book['heightVariant'],
    labelStyle: ((hash >>> 9) % 4) as 0 | 1 | 2 | 3,
    leans: (hash >>> 6) % 6 === 0,
  };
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
  return sortEntries(items).map((e, i) => {
    const displayTitle = e.title || fallbackTitle(e.url);
    const onSpine = spineTitle(displayTitle);
    const geometry = spineGeometry(e.url, onSpine);
    return {
      ...e,
      displayTitle,
      spineTitle: onSpine,
      ...spineColors(e.category, e.url),
      ...geometry,
      // Books lean left onto their neighbour. The first book has none, so a
      // lean there reads as falling off the shelf.
      leans: i === 0 ? false : geometry.leans,
    };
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
