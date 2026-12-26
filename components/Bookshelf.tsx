import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
} from 'react';
import { Library, List } from 'lucide-react';
import type { Book } from '@/lib/bookshelf.ts';
import { trackProductClick } from '@/lib/analytics';

type Props = {
  books: Book[];
  /** Render only the first N books (the homepage shows 18). */
  limit?: number;
  /** The element for the command line at the top; h1 on the shelf's own page. */
  heading?: 'h1' | 'p';
};

type View = 'shelf' | 'list';

const VIEW_KEY = 'bookshelf-view';
const VIEWS = [
  { id: 'shelf', label: 'Shelf', Icon: Library },
  { id: 'list', label: 'List', Icon: List },
] as const;

type Tip = { book: Book; left: number; top: number; touch: boolean };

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

// Spines on planks, or the same books as a list with their notes inline. Both
// are always in the HTML (crawlers and no-JS get the links and notes); the
// switch hides one and remembers the choice. The planks are a repeating background on the
// <ul>, sized to one row, so any number of wrapped rows gets a plank without
// knowing in JS where a row ends. That is also why books lean by hash rather
// than "last on each shelf": CSS cannot see the row break either.
export default function Bookshelf({ books, limit, heading = 'p' }: Props) {
  const shown = limit ? books.slice(0, limit) : books;
  const ulRef = useRef<HTMLUListElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [view, setView] = useState<View>('shelf');
  // Touch has no hover, so there the first tap shows a book's card and the
  // second opens it.
  const touch = useRef(false);
  const tapped = useRef<string | null>(null);

  // After mount, not in useState: the static HTML is always the shelf.
  useEffect(() => {
    try {
      if (localStorage.getItem(VIEW_KEY) === 'list') setView('list');
    } catch {
      // Storage blocked: the switch still works, it just is not remembered.
    }
  }, []);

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
    setTip({ book, left, top: a.top - u.top - 14, touch: touch.current });
  };

  const onEnter = (book: Book) => (e: MouseEvent<HTMLElement>) =>
    show(book, e.currentTarget);
  const onFocus = (book: Book) => (e: FocusEvent<HTMLElement>) =>
    show(book, e.currentTarget);
  const hide = () => {
    tapped.current = null;
    setTip(null);
  };

  const choose = (next: View) => {
    hide();
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // See above.
    }
  };

  const track = (book: Book) => () =>
    trackProductClick({
      product: book.displayTitle,
      zone: '~/bookshelf',
      url: book.url,
    });

  const onSpineClick = (book: Book) => (e: MouseEvent<HTMLElement>) => {
    if (touch.current && tapped.current !== book.url) {
      e.preventDefault();
      tapped.current = book.url;
      show(book, e.currentTarget);
      return;
    }
    track(book)();
  };

  const Heading = heading;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Heading className="mb-1 text-emerald-400">
            $ ls ~/bookshelf/ {view === 'list' ? '--list' : '--spines'}
          </Heading>
          <p className="text-xs text-zinc-400">
            {books.length} things read
            {view === 'shelf' && ' · hover or tap a book for its description'}
          </p>
        </div>
        <div
          role="group"
          aria-label="Bookshelf view"
          className="flex rounded border border-zinc-700 p-0.5 text-xs"
        >
          {VIEWS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => choose(id)}
              className={`flex min-h-9 items-center gap-1.5 rounded-sm px-3 transition-colors ${
                view === id
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul
        ref={ulRef}
        className="bookshelf"
        hidden={view !== 'shelf'}
        onMouseLeave={hide}
        onPointerDown={(e) => {
          touch.current = e.pointerType === 'touch';
        }}
        onKeyDown={() => {
          touch.current = false;
        }}
      >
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
                onClick={onSpineClick(book)}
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
            {tip.touch && (
              <span className="mt-1 block text-emerald-300">
                Tap again to open ↗
              </span>
            )}
          </li>
        )}
      </ul>

      <ul className="booklist" hidden={view !== 'list'}>
        {shown.map((book) => (
          <li
            key={book.url}
            className="booklist__row"
            style={{ '--accent': book.accent } as CSSProperties}
          >
            {/* The link's ::after covers the row, so all of it is clickable. */}
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="booklist__link"
              onClick={track(book)}
            >
              {book.displayTitle}
              <span className="ml-1 text-zinc-500" aria-hidden="true">
                ↗
              </span>
            </a>
            {book.note && <p className="mt-1 text-zinc-300">{book.note}</p>}
            <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-zinc-400">
              <span>
                {[book.author, host(book.url)].filter(Boolean).join(' · ')}
              </span>
              {book.category && (
                <span style={{ color: book.accent }}>#{book.category}</span>
              )}
              {book.added && (
                <time dateTime={book.added}>{fmtDateFull(book.added)}</time>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
