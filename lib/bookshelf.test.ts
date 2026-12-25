import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORY_FAMILY,
  PALETTE,
  fallbackTitle,
  spineColors,
  spineGeometry,
  spineTitle,
  sortEntries,
  parseBookshelf,
  toBooks,
} from './bookshelf.ts';

describe('fallbackTitle', () => {
  it('uses hostname and first path segment, dropping www and the query', () => {
    assert.equal(
      fallbackTitle('https://www.example.com/posts/great-article?x=1'),
      'example.com/posts'
    );
  });
  it('is just the hostname for a root url', () => {
    assert.equal(fallbackTitle('https://example.com/'), 'example.com');
  });
});

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('spineTitle', () => {
  it('drops the subtitle of a long title', () => {
    assert.equal(
      spineTitle('tmux + Claude Code: Sessions, send-keys, and the Ceiling'),
      'tmux + Claude Code'
    );
  });
  it('drops a trailing parenthetical from a long title', () => {
    assert.equal(
      spineTitle('GLM 5.2 and the coming AI margin collapse (part 1)'),
      'GLM 5.2 and the coming AI margin collapse'
    );
  });
  it('straightens curly apostrophes', () => {
    assert.equal(spineTitle('Don’t'), "Don't");
  });
  it('leaves a short title alone, colon and all', () => {
    assert.equal(spineTitle('Rust: a primer'), 'Rust: a primer');
  });
  it('keeps the whole title when the head says too little', () => {
    const t = 'Scene: a handbook of camera angles, shots and technique';
    assert.equal(spineTitle(t), t);
  });
});

describe('spineColors', () => {
  it('picks one of the bindings of the category family', () => {
    const { accent, ...cover } = spineColors('ai', 'https://a.example');
    assert.equal(accent, PALETTE.violet.accent);
    assert.ok(PALETTE.violet.covers.some((c) => c.fill === cover.fill));
  });
  it('uses every binding across many urls', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++)
      seen.add(spineColors('ai', `https://site${i}.example/`).fill);
    assert.equal(seen.size, PALETTE.violet.covers.length);
  });
  it('falls back to zinc for unknown, missing and prototype names', () => {
    for (const c of ['no-such-tag', 'constructor', undefined])
      assert.equal(spineColors(c).accent, PALETTE.zinc.accent);
  });
  it('keeps every ink readable on its cloth and its band', () => {
    for (const [name, { covers }] of Object.entries(PALETTE))
      for (const c of covers) {
        assert.ok(contrast(c.ink, c.fill) >= 4.5, `${name} ${c.fill}`);
        assert.ok(contrast(c.ink, c.band) >= 4.5, `${name} ${c.band}`);
      }
  });
  it('maps every category to a palette family', () => {
    for (const fam of Object.values(CATEGORY_FAMILY)) {
      assert.ok(fam in PALETTE, `${fam} missing from PALETTE`);
    }
  });
});

describe('spineGeometry', () => {
  it('sets a short title in one line on a narrow spine', () => {
    const g = spineGeometry('https://a.example', 'x'.repeat(14));
    assert.equal(g.lines, 1);
    assert.ok(g.width >= 30 && g.width <= 38, `width ${g.width}`);
    assert.ok([0, 1, 2, 3, 4].includes(g.heightVariant));
  });
  it('wraps a middling title to two lines on a wider spine', () => {
    const g = spineGeometry('https://a.example', 'x'.repeat(15));
    assert.equal(g.lines, 2);
    assert.ok(g.width >= 46 && g.width <= 54, `width ${g.width}`);
  });
  it('wraps a long title to three lines and never more', () => {
    const g = spineGeometry('https://b.example', 'x'.repeat(140));
    assert.equal(g.lines, 3);
    assert.ok(g.width >= 62 && g.width <= 70, `width ${g.width}`);
  });
  it('keeps heightVariant in 0..4 across many urls', () => {
    for (let i = 0; i < 300; i++) {
      const g = spineGeometry(
        `https://site${i}.example/post-${i * 7}`,
        'title'
      );
      assert.ok(
        [0, 1, 2, 3, 4].includes(g.heightVariant),
        `url ${i}: ${g.heightVariant}`
      );
    }
  });
  it('spreads labelStyle over 0..3 and keeps it in range', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const g = spineGeometry(
        `https://site${i}.example/post-${i * 7}`,
        'title'
      );
      assert.ok(
        [0, 1, 2, 3].includes(g.labelStyle),
        `url ${i}: ${g.labelStyle}`
      );
      seen.add(g.labelStyle);
    }
    assert.equal(seen.size, 4);
  });
  it('is deterministic for the same inputs', () => {
    assert.deepEqual(
      spineGeometry('https://a.example', 'abc'),
      spineGeometry('https://a.example', 'abc')
    );
  });
});

describe('sortEntries', () => {
  it('sorts newest first, keeps file order on ties, undated last', () => {
    const sorted = sortEntries([
      { url: 'a', added: '2026-01-01' },
      { url: 'b' },
      { url: 'c', added: '2026-03-01' },
      { url: 'd', added: '2026-03-01' },
    ]);
    assert.deepEqual(
      sorted.map((e) => e.url),
      ['c', 'd', 'a', 'b']
    );
  });
});

describe('parseBookshelf', () => {
  const hand = `items:\n  - url: https://x.example/p\n    category: ai\n    added: 2026-10-21\n`;
  const decap = `items:\n  - url: https://x.example/p\n    note: ''\n    category: ai\n    added: '2026-10-21'\n    title: ''\n`;
  it('loads a hand-written file with dates as strings', () => {
    assert.deepEqual(parseBookshelf(hand), [
      { url: 'https://x.example/p', category: 'ai', added: '2026-10-21' },
    ]);
  });
  it('loads a Decap-written file identically', () => {
    assert.deepEqual(parseBookshelf(decap), parseBookshelf(hand));
  });
  it('coerces numeric and boolean scalars to strings', () => {
    const [e] = parseBookshelf(
      'items:\n  - url: https://x.example/p\n    title: 1984\n    note: true\n    author: 42\n'
    );
    assert.deepEqual(e, {
      url: 'https://x.example/p',
      title: '1984',
      note: 'true',
      author: '42',
    });
    assert.equal(typeof toBooks([e])[0].width, 'number');
  });
  it('returns an empty list for an empty document', () => {
    assert.deepEqual(parseBookshelf(''), []);
  });
  it('returns an empty list for an empty items list', () => {
    assert.deepEqual(parseBookshelf('items: []'), []);
  });
});

describe('toBooks', () => {
  it('never leans the first book, which has nothing to lean on', () => {
    // This url's hash leans on its own; at index 0 it must not.
    const url = 'https://overreacted.io/a-complete-guide-to-useeffect/';
    assert.equal(spineGeometry(url, 'x').leans, true);
    assert.equal(toBooks([{ url }])[0].leans, false);
  });
  it('derives a display title and colours', () => {
    const books = toBooks([{ url: 'https://x.example/p/q', category: 'rust' }]);
    assert.equal(books[0].displayTitle, 'x.example/p');
    assert.equal(books[0].accent, PALETTE.amber.accent);
  });
});
