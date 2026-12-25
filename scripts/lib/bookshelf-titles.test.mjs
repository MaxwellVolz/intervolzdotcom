import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  leadingComments,
  cleanTitle,
  extractTitle,
  fetchTitle,
  fillTitles,
} from './bookshelf-titles.mjs';

describe('cleanTitle', () => {
  it('collapses whitespace and strips a " | Site" suffix matching the host', () => {
    assert.equal(
      cleanTitle('  A  Great\n Post | Example ', 'https://www.example.com/p'),
      'A Great Post'
    );
  });
  it('strips a " - Site" suffix matching the host', () => {
    assert.equal(cleanTitle('A Great Post - Example', 'https://example.com/p'), 'A Great Post');
  });
  it('strips a " · Site" suffix matching the host', () => {
    assert.equal(cleanTitle('A Great Post · Example', 'https://example.com/p'), 'A Great Post');
  });
  it('decodes html entities', () => {
    assert.equal(
      cleanTitle('Rust &amp; Go &#39;quoted&#39;', 'https://x.example'),
      "Rust & Go 'quoted'"
    );
  });
  it('decodes typographic entities', () => {
    assert.equal(
      cleanTitle('Why it&rsquo;s hard &mdash; notes &hellip; &ldquo;ok&rdquo;', 'https://x.example'),
      'Why it’s hard — notes … “ok”'
    );
  });
  it('keeps a suffix that does not match the host', () => {
    assert.equal(cleanTitle('A - B', 'https://other.example'), 'A - B');
  });
  it('never strips a title down to nothing', () => {
    assert.equal(cleanTitle('Example', 'https://example.com'), 'Example');
  });
});

describe('extractTitle', () => {
  it('prefers og:title over <title>', () => {
    assert.equal(
      extractTitle(
        '<html><head><meta property="og:title" content="OG Title"><title>Doc Title</title></head></html>',
        'https://x.example'
      ),
      'OG Title'
    );
  });
  it('falls back to <title>', () => {
    assert.equal(extractTitle('<title>Doc Title</title>', 'https://x.example'), 'Doc Title');
  });
  it('accepts content before property in the meta tag', () => {
    assert.equal(
      extractTitle('<meta content="OG Title" property="og:title">', 'https://x.example'),
      'OG Title'
    );
  });
  it('keeps an apostrophe inside a double-quoted og:title', () => {
    assert.equal(
      extractTitle('<meta property="og:title" content="Do Things that Don\'t Scale">', 'https://x.example'),
      "Do Things that Don't Scale"
    );
  });
  it('keeps double quotes inside a single-quoted og:title', () => {
    assert.equal(
      extractTitle(`<meta content='The "best" post' property='og:title'>`, 'https://x.example'),
      'The "best" post'
    );
  });
  it('does not run past the end of a tag when content comes first', () => {
    assert.equal(
      extractTitle(
        '<head><meta content="width=device-width" name="viewport"/><meta content="Real Title" property="og:title"/><title>Real Title</title>',
        'https://x.example'
      ),
      'Real Title'
    );
  });
  it('ignores attribute-looking text inside a quoted value', () => {
    assert.equal(
      extractTitle(
        `<meta name="description" content="set property='og:title' and content='x'"><title>Doc Title</title>`,
        'https://x.example'
      ),
      'Doc Title'
    );
  });
  it('returns empty for a page with no title', () => {
    assert.equal(extractTitle('<html></html>', 'https://x.example'), '');
  });
  it('returns empty for empty html', () => {
    assert.equal(extractTitle('', 'https://x.example'), '');
  });
});

describe('fetchTitle', () => {
  it('returns empty when fetch throws', async () => {
    assert.equal(
      await fetchTitle('https://x.example', {
        fetchImpl: async () => {
          throw new Error('boom');
        },
      }),
      ''
    );
  });
  it('returns empty on a non-ok status', async () => {
    assert.equal(
      await fetchTitle('https://x.example', {
        fetchImpl: async () => new Response('nope', { status: 403 }),
      }),
      ''
    );
  });
  it('returns the cleaned title on success', async () => {
    assert.equal(
      await fetchTitle('https://x.example', {
        fetchImpl: async () => new Response('<title>Hi</title>', { status: 200 }),
      }),
      'Hi'
    );
  });
});

describe('fillTitles', () => {
  it('fills only missing titles and reports counts', async () => {
    const out = await fillTitles(
      [
        { url: 'https://a.example', title: 'Keep' },
        { url: 'https://b.example' },
        { url: 'https://c.example' },
      ],
      {
        fetchImpl: async (u) =>
          new Response(u.includes('b.') ? '<title>B</title>' : 'x', {
            status: u.includes('c.') ? 500 : 200,
          }),
      }
    );
    assert.deepEqual(
      out.items.map((i) => i.title),
      ['Keep', 'B', undefined]
    );
    assert.equal(out.filled, 1);
    assert.equal(out.failed, 1);
  });
});

describe('fillTitles on incomplete entries', () => {
  it('passes entries without a url through untouched and uncounted', async () => {
    const items = [{ title: 'T', note: 'n' }, { note: 'link later' }, null];
    const out = await fillTitles(items, {
      fetchImpl: async () => assert.fail('nothing to fetch'),
    });
    assert.deepEqual(out, { items, filled: 0, failed: 0 });
  });
});

describe('leadingComments', () => {
  it('returns the comment lines at the top of the file, newline-terminated', () => {
    assert.equal(leadingComments('# a\n# b\nitems:\n  - url: x\n'), '# a\n# b\n');
  });
  it('returns empty when the file starts with data', () => {
    assert.equal(leadingComments('items: []\n'), '');
  });
});
