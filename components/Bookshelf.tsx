import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { filterBooks, hostOf, type Book } from '@/lib/bookshelf.ts';
import { trackProductClick } from '@/lib/analytics';

type Props = {
  books: Book[];
  /** Show only the first N matches (the homepage does); the filter still
   *  searches every book. */
  limit?: number;
  /** The element for the command line at the top; h1 on the page of its own. */
  heading?: 'h1' | 'h2';
};

// The reading list as a fuzzy finder: titles on the left, whatever is selected
// on the right, and a prompt that narrows both. Hover, focus or the arrow keys
// select; the rows are plain links, so everything still works without JS. On a
// phone there is no room for a second pane and the note sits under its title.
export default function Bookshelf({ books, limit, heading = 'h2' }: Props) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const found = useMemo(() => filterBooks(books, query), [books, query]);
  const shown = limit ? found.slice(0, limit) : found;
  const at = Math.min(selected, Math.max(0, shown.length - 1));
  const book: Book | undefined = shown[at];

  if (books.length === 0) return null;

  const links = () =>
    Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const typing = e.target === input.current;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const step = e.key === 'ArrowDown' ? 1 : -1;
      e.preventDefault();
      // Up from the first row goes back to the prompt.
      if (at + step < 0) input.current?.focus();
      else links()[at + step]?.focus();
    } else if (e.key === 'Enter' && typing) {
      e.preventDefault();
      links()[at]?.click();
    } else if (e.key === 'Escape') {
      setQuery('');
      setSelected(0);
      input.current?.focus();
    }
  };

  const Heading = heading;

  return (
    <div onKeyDown={onKeyDown}>
      <Heading className="mb-1 text-emerald-400">
        $ cat ~/bookshelf | fzf
      </Heading>
      <p className="mb-4 text-xs text-zinc-400">
        good things other people wrote
      </p>

      <div className="overflow-hidden rounded border border-zinc-700">
        <label className="flex items-center gap-2 border-b border-zinc-800 px-3 focus-within:bg-zinc-900/60">
          <span className="text-emerald-400" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={input}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            placeholder="title, author or #topic"
            aria-label="Filter the reading list"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            // 16px on phones, or iOS zooms the page on focus.
            className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-base text-zinc-100 caret-emerald-400 placeholder:text-zinc-500 focus:outline-none focus:ring-0 sm:text-sm"
          />
          <span
            className="shrink-0 text-xs tabular-nums text-zinc-400"
            aria-live="polite"
          >
            {found.length}/{books.length}
          </span>
        </label>

        <div className="sm:grid sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <ul
            ref={list}
            className="divide-y divide-zinc-900 sm:divide-y-0 sm:py-2"
          >
            {shown.map((b, i) => (
              <li key={b.url}>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setSelected(i)}
                  onFocus={() => setSelected(i)}
                  onClick={() =>
                    trackProductClick({
                      product: b.displayTitle,
                      zone: '~/bookshelf',
                      url: b.url,
                    })
                  }
                  className={`block border-l-2 px-3 py-2.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-emerald-400 sm:py-1.5 ${
                    i === at
                      ? 'border-transparent sm:border-emerald-400 sm:bg-zinc-800/70'
                      : 'border-transparent'
                  }`}
                >
                  <span
                    className={`block sm:truncate ${
                      i === at
                        ? 'text-zinc-100 sm:text-emerald-300'
                        : 'text-zinc-100 sm:text-zinc-300'
                    }`}
                  >
                    {b.displayTitle}
                  </span>
                  {/* On a wide screen the preview pane shows these instead. */}
                  <span className="mt-1 block text-xs leading-relaxed text-zinc-400 sm:sr-only">
                    {b.note && <span className="block">{b.note}</span>}
                    <span className="block text-zinc-500">
                      {b.author ?? hostOf(b.url)}
                      {b.category && (
                        <span style={{ color: b.accent }}> #{b.category}</span>
                      )}
                    </span>
                  </span>
                </a>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-3 py-2 text-zinc-400">
                nothing on that. esc to clear.
              </li>
            )}
          </ul>

          <div
            className="hidden border-l border-zinc-800 bg-zinc-900/40 sm:block"
            aria-hidden="true"
          >
            {book && (
              <div className="sticky top-0 p-5">
                <p className="text-lg font-bold leading-snug text-zinc-100">
                  {book.displayTitle}
                </p>
                {book.note && (
                  <p className="mt-3 leading-relaxed text-zinc-300">
                    {book.note}
                  </p>
                )}
                <dl className="mt-5 grid grid-cols-[4rem_minmax(0,1fr)] gap-y-1 text-xs text-zinc-300">
                  {(
                    [
                      ['by', book.author],
                      ['on', hostOf(book.url)],
                      ['topic', book.category && `#${book.category}`],
                      ['added', book.added],
                    ] as const
                  ).map(
                    ([k, v]) =>
                      v && (
                        <div key={k} className="contents">
                          <dt className="text-zinc-500">{k}</dt>
                          <dd
                            className="truncate"
                            style={
                              k === 'topic' ? { color: book.accent } : undefined
                            }
                          >
                            {v}
                          </dd>
                        </div>
                      )
                  )}
                </dl>
              </div>
            )}
          </div>
        </div>

        <p
          className="hidden border-t border-zinc-800 px-3 py-1.5 text-xs text-zinc-500 sm:block"
          aria-hidden="true"
        >
          ↑↓ move · enter open · esc clear
        </p>
      </div>
    </div>
  );
}
