import { useEffect, useMemo, useRef, useState } from 'react';
import TerminalWindow from '@/components/v2/TerminalWindow';
import {
  byDir,
  claudeCommand,
  claudeLink,
  fileUrl,
  locate,
  promptFor,
  search,
  sizeOf,
  type StlFile,
  type Vault as Files,
  type VaultProject,
} from '@/lib/workshopVault.ts';

// Set once the owner has signed in on this browser, so the panel opens by itself.
// pages/workshop.tsx reads the same key.
const OWNER_FLAG = 'workshop-owner';
const ZIP_LIMIT = 150e6; // a zip is built in the tab's memory

const LINK =
  'text-emerald-300 underline hover:bg-emerald-500/10 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400';
const BUTTON =
  'rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 transition-colors hover:border-emerald-400 hover:text-emerald-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400 disabled:opacity-50';

type State =
  | { step: 'checking' }
  | { step: 'signin'; clientId: string; note?: string }
  | { step: 'open'; files: Files }
  | { step: 'error'; note: string };

const remember = (on: boolean) => {
  try {
    if (on) localStorage.setItem(OWNER_FLAG, '1');
    else localStorage.removeItem(OWNER_FLAG);
  } catch {
    // Private windows can refuse storage. The panel just will not reopen itself.
  }
};

// The site redirects addresses without a trailing slash, so ask with one.
const api = (path: string, init?: RequestInit) =>
  fetch(`/api/workshop/${path}`, { credentials: 'same-origin', ...init });

function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

function GoogleButton({
  clientId,
  onCredential,
}: {
  clientId: string;
  onCredential: (credential: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const done = useRef(onCredential);
  done.current = onCredential;

  useEffect(() => {
    let live = true;
    const draw = () => {
      const id = (window as any).google?.accounts?.id;
      if (!live || !id || !box.current) return;
      id.initialize({
        client_id: clientId,
        callback: (r: { credential: string }) => done.current(r.credential),
      });
      id.renderButton(box.current, { theme: 'filled_black', size: 'large' });
    };
    if ((window as any).google?.accounts?.id) {
      draw();
      return () => {
        live = false;
      };
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = draw;
    script.onerror = () => live && setFailed(true);
    document.head.appendChild(script);
    return () => {
      live = false;
    };
  }, [clientId]);

  return failed ? (
    <p className="text-amber-400">Google sign-in could not load.</p>
  ) : (
    <div ref={box} className="min-h-[44px]" />
  );
}

function ZipButton({ files, name }: { files: StlFile[]; name: string }) {
  const [state, setState] = useState<string | null>(null);
  const total = files.reduce((n, f) => n + f.size, 0);
  if (files.length < 2 || total > ZIP_LIMIT) return null;

  const run = async () => {
    try {
      const packed: Record<string, Uint8Array> = {};
      for (const [i, f] of files.entries()) {
        setState(`${i + 1}/${files.length}`);
        const r = await api(fileUrl(f).replace('/api/workshop/', ''));
        if (!r.ok) throw new Error(String(r.status));
        packed[f.name] = new Uint8Array(await r.arrayBuffer());
      }
      setState('zipping');
      const { zip } = await import('three/examples/jsm/libs/fflate.module.js');
      const out = await new Promise<Uint8Array>((ok, no) =>
        zip(packed, { level: 1 }, (e, data) => (e ? no(e) : ok(data)))
      );
      save(new Blob([out], { type: 'application/zip' }), `${name}.zip`);
      setState(null);
    } catch {
      setState('failed, try again');
    }
  };
  const busy = state !== null && !state.startsWith('failed');
  return (
    <button type="button" className={BUTTON} onClick={run} disabled={busy}>
      {state ?? `zip ${files.length} files, ${sizeOf(total)}`}
    </button>
  );
}

function OpenInClaude({ project }: { project: VaultProject }) {
  const [change, setChange] = useState('');
  const [copied, setCopied] = useState(false);
  const prompt = promptFor(change);
  const id = `change-${project.folder}`;
  return (
    <form
      className="mb-4 rounded border border-zinc-800 bg-zinc-900/60 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = claudeLink(project.path, prompt);
      }}
    >
      <label htmlFor={id} className="mb-1 block text-xs text-zinc-400">
        what should change? (optional)
      </label>
      <input
        id={id}
        value={change}
        onChange={(e) => setChange(e.target.value)}
        placeholder="make the lid 1 mm looser"
        autoComplete="off"
        className="mb-2 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-base text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none sm:text-sm"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="rounded bg-emerald-400 px-3 py-1 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        >
          open in Claude
        </button>
        <button
          type="button"
          className={BUTTON}
          onClick={async () => {
            await navigator.clipboard.writeText(
              claudeCommand(project.path, prompt)
            );
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? 'copied' : 'copy command'}
        </button>
        <span className="text-xs text-zinc-500">
          on the Mac that has {project.path.replace(/^\/Users\/[^/]+/, '~')}
        </span>
      </div>
    </form>
  );
}

function Project({
  project,
  dir,
  open,
}: {
  project: VaultProject;
  /** Subfolder to unfold first. */
  dir?: string;
  open: boolean;
}) {
  const [shown, setShown] = useState(open);
  const total = project.files.reduce((n, f) => n + f.size, 0);
  const dirs = byDir(project.files);
  return (
    <details
      open={shown}
      onToggle={(e) => {
        if (e.target === e.currentTarget) setShown(e.currentTarget.open);
      }}
      className="border-t border-zinc-800"
    >
      <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-3 py-2 hover:bg-emerald-500/5 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400">
        <span className="text-emerald-300">{project.folder}/</span>
        <span className="text-xs text-zinc-500">
          {project.files.length} STL{project.files.length === 1 ? '' : 's'},{' '}
          {sizeOf(total)}, {project.status}
        </span>
      </summary>
      {shown && (
        <div className="pb-4 pl-2 sm:pl-4">
          <OpenInClaude project={project} />
          {dirs.map(([d, files]) => (
            <details
              key={d}
              open={dirs.length === 1 || d === (dir ?? '')}
              className="mb-2"
            >
              <summary className="cursor-pointer text-xs text-zinc-400 hover:text-zinc-200">
                {d ? `${d}/` : './'} ({files.length})
              </summary>
              <div className="mb-1 mt-2">
                <ZipButton
                  files={files}
                  name={`${project.folder}/${d}`
                    .replace(/\/$/, '')
                    .replace(/\//g, '_')}
                />
              </div>
              <ul>
                {files.map((f) => (
                  <li key={f.name} className="flex items-baseline gap-3">
                    <a
                      href={fileUrl(f)}
                      download={f.name}
                      className={`min-w-0 break-all py-1 text-sm ${LINK}`}
                    >
                      {f.name}
                    </a>
                    <span className="ml-auto shrink-0 text-xs text-zinc-500">
                      {sizeOf(f.size)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      )}
    </details>
  );
}

export default function Vault({
  slug,
  onClose,
}: {
  slug: string;
  onClose: () => void;
}) {
  const [state, setState] = useState<State>({ step: 'checking' });
  const [query, setQuery] = useState('');

  const load = async (note?: string) => {
    try {
      const r = await api('session/');
      if (!r.ok) throw new Error('session');
      const { owner, clientId } = await r.json();
      if (!owner) {
        remember(false);
        setState(
          clientId
            ? { step: 'signin', clientId, note }
            : { step: 'error', note: 'Google sign-in is not set up yet.' }
        );
        return;
      }
      const list = await api('files/');
      if (!list.ok) throw new Error('files');
      remember(true);
      setState({ step: 'open', files: await list.json() });
    } catch {
      setState({ step: 'error', note: 'Could not reach the file list.' });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const signIn = async (credential: string) => {
    const r = await api('session/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential }),
    }).catch(() => null);
    load(r?.ok ? undefined : 'That account does not have access.');
  };

  const signOut = async () => {
    await api('session/', { method: 'DELETE' }).catch(() => null);
    remember(false);
    onClose();
  };

  const files = state.step === 'open' ? state.files : null;
  const here = files ? locate(slug, files.projects) : undefined;
  const found = useMemo(
    () => (files ? search(files.projects, query) : []),
    [files, query]
  );
  const searching = query.trim() !== '';
  const rest = searching ? found : found.filter((p) => p !== here?.project);

  return (
    <TerminalWindow title="mvolz@intervolz: ~/_art">
      <h2 className="mb-1 text-emerald-400">$ sudo ls ~/_art</h2>
      {state.step === 'checking' && <p className="text-zinc-500">checking…</p>}
      {state.step === 'error' && (
        <p className="text-amber-400" role="alert">
          {state.note}
        </p>
      )}
      {state.step === 'signin' && (
        <div>
          <p className="mb-3 text-xs text-zinc-500">
            print files, for the person who made them
          </p>
          {state.note && (
            <p className="mb-3 text-amber-400" role="alert">
              {state.note}
            </p>
          )}
          <GoogleButton clientId={state.clientId} onCredential={signIn} />
        </div>
      )}
      {files && (
        <div>
          <p className="mb-3 flex flex-wrap gap-x-3 text-xs text-zinc-500">
            <span>
              {files.projects.reduce((n, p) => n + p.files.length, 0)} STLs in{' '}
              {files.projects.length} projects, synced{' '}
              {new Date(files.synced).toLocaleString()}
            </span>
            <button type="button" onClick={signOut} className={LINK}>
              sign out
            </button>
            <a href="/darkroom/" className={LINK}>
              darkroom
            </a>
          </p>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="find a file"
            aria-label="Find a file"
            className="mb-3 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-base text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-400 focus:outline-none sm:text-sm"
          />
          {!searching && here && (
            <Project key={slug} project={here.project} dir={here.dir} open />
          )}
          {rest.map((p) => (
            <Project
              key={`${p.folder}${searching ? '?' : ''}`}
              project={p}
              open={searching && found.length <= 2}
            />
          ))}
          {searching && !found.length && (
            <p className="text-zinc-500">no file matches</p>
          )}
        </div>
      )}
    </TerminalWindow>
  );
}
