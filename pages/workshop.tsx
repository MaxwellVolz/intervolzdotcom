import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import TerminalWindow from '@/components/v2/TerminalWindow';
import Seo from '@/components/Seo';
import PrintBed from '@/components/workshop/PrintBed';
import FitTester from '@/components/workshop/FitTester';
import Pegboard from '@/components/workshop/Pegboard';
import { trackEvent } from '@/lib/analytics';
import {
  GROUPS,
  PROJECTS,
  type GroupKey,
  type Model,
  type Status,
} from '@/lib/workshop.ts';
import models from '@/content/workshop-models.json';

const MODELS = models as unknown as Record<string, Model>;

// 150 to 160 characters, checked by the SEO script's convention for posts.
const DESCRIPTION =
  'Things I design for a 3D printer, on a virtual print bed. Watch them print layer by layer, pull them apart, wreck a print, and see the tools they are made with.';

const STATUS_COLOR: Record<Status, string> = {
  printed: 'text-emerald-400',
  'test prints': 'text-amber-400',
  'not printed yet': 'text-zinc-500',
};

const STEPS = [
  ['brief.md', 'what it has to do'],
  ['build.py', 'the part, as code'],
  ['checks', 'watertight, fits the bed, nothing overlaps'],
  ['preview.html', 'look at it in 3D'],
  ['print', 'find out what was wrong'],
  ['v2/', 'again'],
];

const fromHash = () =>
  PROJECTS.find((p) => p.slug === window.location.hash.slice(1));

export default function WorkshopPage() {
  const [slug, setSlug] = useState(PROJECTS[0].slug);
  const [group, setGroup] = useState<GroupKey | null>(null);
  const bed = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevBody = document.body.style.backgroundColor;
    const prevHtml = document.documentElement.style.backgroundColor;
    document.body.style.backgroundColor = '#09090b';
    document.documentElement.style.backgroundColor = '#09090b';
    return () => {
      document.body.style.backgroundColor = prevBody;
      document.documentElement.style.backgroundColor = prevHtml;
    };
  }, []);

  // /workshop/#onix opens on that project; the homepage tiles link this way.
  useEffect(() => {
    const read = () => {
      const p = fromHash();
      if (p) setSlug(p.slug);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const pick = useCallback((next: string) => {
    trackEvent('workshop_pick', { project: next });
    setSlug(next);
    window.history.replaceState(window.history.state, '', `#${next}`);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bed.current?.scrollIntoView({
      behavior: still ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  const project = PROJECTS.find((p) => p.slug === slug)!;
  const shelf = PROJECTS.filter((p) => !group || p.group === group);
  const surprise = () => {
    const others = PROJECTS.filter((p) => p.slug !== slug);
    pick(others[Math.floor(Math.random() * others.length)].slug);
  };

  const chip = (on: boolean) =>
    `rounded border px-2 py-0.5 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
      on
        ? 'border-emerald-400 text-emerald-300'
        : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
    }`;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200">
      <Seo path="/workshop/" title="Workshop" description={DESCRIPTION} />
      <main className="mx-auto max-w-4xl px-2 py-6 sm:px-4 sm:py-10">
        <div ref={bed} className="scroll-mt-4">
          <TerminalWindow title="mvolz@intervolz: ~/workshop">
            <h1 className="mb-1 text-emerald-400">$ cd ~/workshop</h1>
            <p className="mb-4 text-xs text-zinc-500">
              things I design for a 3D printer - drag to turn
            </p>
            <PrintBed project={project} model={MODELS[project.slug]} />
            <div className="mt-6 border-t border-zinc-800 pt-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h2 className="text-lg text-emerald-300">{project.title}</h2>
                <span className="text-xs text-zinc-500">
                  {project.material}
                </span>
                {project.status && (
                  <span className={`text-xs ${STATUS_COLOR[project.status]}`}>
                    {project.status}
                  </span>
                )}
              </div>
              <p className="mt-2 text-zinc-300">{project.blurb}</p>
              {project.lesson && (
                <p className="mt-2 text-zinc-400">
                  <span className="text-amber-400"># </span>
                  {project.lesson}
                </p>
              )}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 underline hover:bg-emerald-500/10"
                  >
                    full preview ↗
                  </a>
                )}
                <button
                  type="button"
                  onClick={surprise}
                  className="text-emerald-300 underline hover:bg-emerald-500/10"
                >
                  show me another
                </button>
              </p>
            </div>
          </TerminalWindow>
        </div>

        <div className="mt-8">
          <TerminalWindow title="mvolz@intervolz: ~/workshop/shelf">
            <h2 className="mb-1 text-emerald-400">$ ls ~/workshop/shelf</h2>
            <p className="mb-4 text-xs text-zinc-500">
              {PROJECTS.length} projects - click one to put it on the bed
            </p>
            <div className="mb-4 flex flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                aria-pressed={!group}
                onClick={() => setGroup(null)}
                className={chip(!group)}
              >
                all
              </button>
              {(Object.keys(GROUPS) as GroupKey[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={group === g}
                  onClick={() => setGroup(g)}
                  className={chip(group === g)}
                >
                  {GROUPS[g]}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {shelf.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={p.slug === slug}
                  onClick={() => pick(p.slug)}
                  className={`group overflow-hidden rounded border bg-zinc-900 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                    p.slug === slug
                      ? 'border-emerald-400'
                      : 'border-zinc-700 hover:border-emerald-400'
                  }`}
                >
                  <img
                    src={`/workshop/${p.slug}.webp`}
                    alt=""
                    width={480}
                    height={480}
                    loading="lazy"
                    className="aspect-square w-full p-2 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
                  />
                  <span className="block border-t border-zinc-800 px-2 py-1 text-xs">
                    <span className="block truncate text-emerald-300">
                      {p.title}
                    </span>
                    <span
                      className={
                        p.status ? STATUS_COLOR[p.status] : 'text-zinc-500'
                      }
                    >
                      {p.status ?? p.material}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </TerminalWindow>
        </div>

        <div className="mt-8">
          <TerminalWindow title="mvolz@intervolz: ~/workshop/setup">
            <h2 className="mb-1 text-emerald-400">$ cat ~/workshop/setup</h2>
            <p className="mb-4 text-xs text-zinc-500">
              what is hanging on the wall
            </p>
            <Pegboard />
            <h3 className="mb-3 mt-6 text-emerald-400">$ make</h3>
            <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {STEPS.map(([name, what], i) => (
                <li key={name} className="flex gap-3">
                  <span className="text-zinc-600">{i + 1}</span>
                  <span>
                    <span className="text-emerald-300">{name}</span>{' '}
                    <span className="text-zinc-400">{what}</span>
                  </span>
                </li>
              ))}
            </ol>
          </TerminalWindow>
        </div>

        <div className="mt-8">
          <TerminalWindow title="mvolz@intervolz: ~/workshop/fit">
            <h2 className="mb-1 text-emerald-400">$ ./fit --try</h2>
            <p className="mb-4 text-xs text-zinc-500">
              most of this hobby is deciding how much air to leave between two
              parts
            </p>
            <FitTester />
          </TerminalWindow>
        </div>

        <div className="mt-8 text-center font-mono text-xs text-zinc-600">
          <p>
            <Link href="/" className="underline hover:text-emerald-400">
              cd ~
            </Link>{' '}
            ·{' '}
            <Link href="/privacy" className="underline hover:text-emerald-400">
              privacy
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
