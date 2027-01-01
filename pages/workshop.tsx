import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import TerminalWindow from '@/components/v2/TerminalWindow';
import Seo from '@/components/Seo';
import PrintBed from '@/components/workshop/PrintBed';
import FitTester from '@/components/workshop/FitTester';
import Pegboard from '@/components/workshop/Pegboard';
import SkillGuide from '@/components/workshop/SkillGuide';
import { trackEvent } from '@/lib/analytics';
import {
  GROUPS,
  ALL_VERSIONS,
  PROJECTS,
  projectOf,
  type GroupKey,
  type Model,
  type Status,
} from '@/lib/workshop.ts';
import models from '@/content/workshop-models.json';

// The owner's print files. Fetched only after a click on "owner", or on a browser
// that has signed in before, so visitors load none of it.
const Vault = dynamic(() => import('@/components/workshop/Vault'), {
  ssr: false,
});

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

const fromHash = () => {
  const slug = window.location.hash.slice(1);
  return projectOf(slug) ? slug : null;
};

export default function WorkshopPage() {
  const [slug, setSlug] = useState(PROJECTS[0].slug);
  const [group, setGroup] = useState<GroupKey | null>(null);
  const [vault, setVault] = useState(false);
  const bed = useRef<HTMLDivElement>(null);
  const vaultBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem('workshop-owner')) setVault(true);
    } catch {
      // Storage can be blocked. The link in the footer still works.
    }
  }, []);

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

  // /workshop/#coit-tower opens on that project; the homepage tiles link this way.
  useEffect(() => {
    const read = () => {
      const next = fromHash();
      if (next) setSlug(next);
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

  const project = projectOf(slug)!;
  const version = project.versions?.find((v) => v.slug === slug);
  const shelf = PROJECTS.filter((p) => !group || p.group === group);
  const surprise = () => {
    const others = PROJECTS.filter((p) => p !== project);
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
            <PrintBed slug={slug} title={project.title} model={MODELS[slug]} />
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
              {project.versions && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {project.versions.map((v) => (
                      <button
                        key={v.slug}
                        type="button"
                        aria-pressed={v.slug === slug}
                        onClick={() => pick(v.slug)}
                        className={`flex items-center gap-1.5 pr-3 text-xs ${chip(v.slug === slug)}`}
                      >
                        <img
                          src={`/workshop/${v.slug}.webp`}
                          alt=""
                          width={36}
                          height={36}
                          loading="lazy"
                          className="h-9 w-9"
                        />
                        {v.name}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 min-h-[1.25rem] text-zinc-400">
                    {version?.note}
                  </p>
                </div>
              )}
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

        <div ref={vaultBox} className="scroll-mt-4">
          {vault && (
            <div className="mt-8">
              <Vault slug={project.slug} onClose={() => setVault(false)} />
            </div>
          )}
        </div>

        <div className="mt-8">
          <TerminalWindow title="mvolz@intervolz: ~/workshop/shelf">
            <h2 className="mb-1 text-emerald-400">$ ls ~/workshop/shelf</h2>
            <p className="mb-4 text-xs text-zinc-500">
              {PROJECTS.length} projects, {ALL_VERSIONS.length} models - click
              one to put it on the bed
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
                  aria-pressed={p === project}
                  onClick={() => pick(p.slug)}
                  className={`group overflow-hidden rounded border bg-zinc-900 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 ${
                    p === project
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
                    {p.versions && (
                      <span className="float-right text-zinc-500">
                        ×{p.versions.length}
                      </span>
                    )}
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

        <div id="skill" className="mt-8 scroll-mt-4">
          <TerminalWindow title="mvolz@intervolz: ~/workshop/skill">
            <h2 className="mb-1 text-emerald-400">$ /3d-print</h2>
            <p className="mb-4 text-xs text-zinc-500">
              everything on that wall, as a Claude Code skill
            </p>
            <p className="mb-6 text-zinc-300">
              It looks up the printer, the fits, the stock and what broke last
              time, one page of notes at a time instead of all of them. It lives
              in my utilities repo, which is private, so these are mostly notes
              to myself.
            </p>
            <SkillGuide />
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
            </Link>{' '}
            ·{' '}
            <button
              type="button"
              onClick={() => {
                setVault(true);
                vaultBox.current?.scrollIntoView({ block: 'start' });
              }}
              className="underline hover:text-emerald-400"
            >
              owner
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
