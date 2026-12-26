import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PALETTE,
  fallbackTitle,
  accentFor,
  filterBooks,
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

describe('accentFor', () => {
  it('uses the colour of the category family', () => {
    assert.equal(accentFor('ai'), PALETTE.violet);
  });
  it('falls back to zinc for unknown, missing and prototype names', () => {
    for (const c of ['no-such-tag', 'constructor', undefined])
      assert.equal(accentFor(c), PALETTE.zinc);
  });
  it('keeps every colour readable on the dark page', () => {
    for (const [name, c] of Object.entries(PALETTE))
      assert.ok(contrast(c, '#18181b') >= 4.5, name);
  });
});

describe('filterBooks', () => {
  const books = toBooks([
    { url: 'https://a.example/1', title: 'Don’t Panic', category: 'rant' },
    { url: 'https://b.example/2', title: 'SSH Tunnels', author: 'Ivan V' },
    {
      url: 'https://c.example/3',
      title: 'Painting',
      note: 'on ai',
      category: 'art',
    },
    { url: 'https://d.example/4', title: 'Agents', category: 'ai' },
  ]);
  const titles = (q: string) =>
    filterBooks(books, q).map((b) => b.displayTitle);
  it('returns everything for an empty query', () => {
    assert.equal(filterBooks(books, '  '), books);
  });
  it('needs every word, in any field and any case', () => {
    assert.deepEqual(titles('ivan ssh'), ['SSH Tunnels']);
    assert.deepEqual(titles('ivan panic'), []);
    assert.deepEqual(titles('c.example'), ['Painting']);
  });
  it('matches a straight apostrophe to a curly one', () => {
    assert.deepEqual(titles("don't"), ['Don’t Panic']);
  });
  it('keeps #topic to the topic', () => {
    assert.deepEqual(titles('ai'), ['Painting', 'Agents']);
    assert.deepEqual(titles('#ai'), ['Agents']);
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
    assert.equal(toBooks([e])[0].displayTitle, '1984');
  });
  it('returns an empty list for an empty document', () => {
    assert.deepEqual(parseBookshelf(''), []);
  });
  it('returns an empty list for an empty items list', () => {
    assert.deepEqual(parseBookshelf('items: []'), []);
  });
});

describe('toBooks', () => {
  it('derives a display title and colours', () => {
    const books = toBooks([{ url: 'https://x.example/p/q', category: 'rust' }]);
    assert.equal(books[0].displayTitle, 'x.example/p');
    assert.equal(books[0].accent, PALETTE.amber);
  });
});
