import {
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
} from 'react';
import type { Book } from '@/lib/bookshelf.ts';
import { trackProductClick } from '@/lib/analytics';

type Props = {
  books: Book[];
  /** Render only the first N books (the homepage shows 18). */
  limit?: number;
  /** The plain list under the shelves. The accessible surface; on by default. */
  showList?: boolean;
};

type Tip = { book: Book; left: number; top: number };

const CARD_WIDTH = 320; // keep in sync with .bookshelf__tip

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function fmtDateFull(iso?: string) {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

function fmtDateShort(iso?: string) {
  return iso ? iso.slice(5, 10) : '';
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function ariaLabel(book: Book) {
  return book.author
    ? `${book.displayTitle} by ${book.author}`
    : book.displayTitle;
}

function Plant() {
  return (
    <svg
      className="bookshelf__plant"
      viewBox="0 0 64 96"
      width="64"
      height="96"
      aria-hidden="true"
    >
      <g fill="#4f7d4a">
        <path d="M31 66C27 45 18 33 5 28c2 18 11 31 26 38z" />
        <path d="M33 66c2-22 12-36 27-41-1 20-11 34-27 41z" fill="#3f6a3f" />
        <path d="M32 66C23 45 24 20 34 4c9 18 9 42-2 62z" fill="#679a5b" />
      </g>
      <path
        d="M32 66C30 45 31 25 34 10M31 65C26 48 18 38 9 32M33 65c4-18 12-29 23-36"
        fill="none"
        stroke="#2c4d2e"
        strokeWidth="1"
      />
      <path d="M16 68h32l-4 28H20z" fill="#b5603c" />
      <path d="M36 68h12l-4 28h-9z" fill="#8f4629" />
      <path d="M13 63h38v8H13z" fill="#c8714a" />
      <path d="M13 70h38v2H13z" fill="#6f3520" />
    </svg>
  );
}

// Spines on planks, then the same books as a list. The shelves are the
// picture; the list is the data. The planks are a repeating background on the
// <ul>, sized to one row, so any number of wrapped rows gets a plank without
// knowing in JS where a row ends. That is also why books lean by hash rather
// than "last on each shelf": CSS cannot see the row break either.
export default function Bookshelf({ books, limit, showList = true }: Props) {
  const shown = limit ? books.slice(0, limit) : books;
  const ulRef = useRef<HTMLUListElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  if (shown.length === 0) return null;

  const show = (book: Book, el: HTMLElement) => {
    const ul = ulRef.current;
    if (!ul) return;
    const a = el.getBoundingClientRect();
    const u = ul.getBoundingClientRect();
    const card = Math.min(CARD_WIDTH, u.width);
    const centre = a.left - u.left + a.width / 2;
    const left = Math.max(0, Math.min(centre - card / 2, u.width - card));
    // Always above the spine; translateY(-100%) in the CSS lifts the card by
    // its own height. On the first row it covers the line over the shelf.
    setTip({ book, left, top: a.top - u.top - 14 });
  };

  const onEnter = (book: Book) => (e: MouseEvent<HTMLElement>) =>
    show(book, e.currentTarget);
  const onFocus = (book: Book) => (e: FocusEvent<HTMLElement>) =>
    show(book, e.currentTarget);
  const hide = () => setTip(null);

  const click = (book: Book) => () =>
    trackProductClick({
      product: book.displayTitle,
      zone: '~/bookshelf',
      url: book.url,
    });

  return (
    <div>
      <ul ref={ulRef} className="bookshelf" onMouseLeave={hide}>
        {shown.map((book, i) => (
          <li key={book.url}>
            <span className="bookshelf__slot">
              <a
                href={book.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ariaLabel(book)}
                className={`spine${book.leans ? ' spine--lean' : ''}`}
                data-style={book.labelStyle}
                style={
                  {
                    '--w': `${book.width}px`,
                    height: `calc(var(--book-h) - ${4 - book.heightVariant} * var(--step))`,
                    '--lines': book.lines,
                    '--fill': book.fill,
                    '--band': book.band,
                    '--ink': book.ink,
                  } as CSSProperties
                }
                onMouseEnter={onEnter(book)}
                onFocus={onFocus(book)}
                onBlur={hide}
                onClick={click(book)}
              >
                <span className="spine__title">
                  <span className="spine__label">{book.spineTitle}</span>
                </span>
                {book.author && (
                  <span className="spine__author">
                    {book.author.split(' ').pop()}
                  </span>
                )}
              </a>
            </span>
            {/* In the last book's <li>, so it can never wrap to a shelf of
                its own. */}
            {i === shown.length - 1 && <Plant />}
          </li>
        ))}
        {tip && (
          <li
            role="tooltip"
            aria-hidden="true"
            className="bookshelf__tip"
            style={{
              left: tip.left,
              top: tip.top,
              borderLeftColor: tip.book.accent,
            }}
          >
            <span className="block font-bold text-zinc-100">
              {tip.book.displayTitle}
            </span>
            <span className="block text-zinc-400">
              {[tip.book.author, host(tip.book.url)]
                .filter(Boolean)
                .join(' · ')}
            </span>
            {tip.book.note && (
              <span className="mt-1 block text-zinc-300">{tip.book.note}</span>
            )}
          </li>
        )}
      </ul>

      {showList && (
        <>
          <hr className="my-6 border-zinc-800" />
          <ul className="space-y-2">
            {shown.map((book) => (
              <li key={book.url}>
                {/* Same shape as the homepage post rows: the date never wraps
                    away from its title; the title wraps inside its own box. */}
                <div className="flex items-baseline gap-x-3">
                  <time
                    dateTime={book.added}
                    className="shrink-0 text-zinc-500"
                    title={fmtDateFull(book.added)}
                  >
                    {fmtDateShort(book.added)}
                  </time>
                  <span className="min-w-0 flex-1">
                    <a
                      href={book.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200"
                      onClick={click(book)}
                    >
                      {book.displayTitle}
                      <span className="text-zinc-500 ml-1">↗</span>
                    </a>
                    {book.author && (
                      <span className="ml-3 text-zinc-500">
                        by {book.author}
                      </span>
                    )}
                    {book.category && (
                      <span
                        className="ml-3 text-xs"
                        style={{ color: book.accent }}
                      >
                        #{book.category}
                      </span>
                    )}
                  </span>
                </div>
                {book.note && (
                  <p className="pl-[3.25rem] text-zinc-400">{book.note}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
