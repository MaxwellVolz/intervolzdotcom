// Pieces of the owner's file panel on /workshop/ that need no browser.

export type StlFile = { id: string; dir: string; name: string; size: number };
export type VaultProject = {
  folder: string;
  path: string;
  group: string;
  status: string;
  what: string;
  material: string;
  files: StlFile[];
};
export type Vault = {
  synced: string;
  root: string;
  projects: VaultProject[];
};

/** Where each project on the page lives in ~/_art. A deeper path is its subfolder. */
export const FOLDERS: Record<string, string> = {
  'coit-tower': 'coit_tower_ornament',
  'balisong-lighter': 'balisong_lighter',
  'balisong-sfog': 'balisong_lighter/sfog',
  'nesting-dudes': 'nesting_dudes',
  'curb-club': 'nesting_crews/skate',
  'matchbook-press': 'matchbook_press',
  'bings-cigarettes': 'bings_cigarettes',
  'ghost-tack': 'ghost_tack',
  'the-block': 'nesting_crews/block',
  transamerica: 'transamerica_ornament',
  'bings-sign-case': 'bings_cigarettes/sign_case',
  'boom-bap': 'nesting_crews/boombap',
  'muscatine-water-tower': 'muscatine_iowa_watertower',
  homegirls: 'nesting_crews/homegirls',
  'happy-hallowbings': 'happy_hallowbings',
  'bings-sign': 'bings_sign',
  'bings-lounge-case': 'bings_cigarettes/lounge_case',
  'xolp-magnets': 'xolpmagnets',
  blacktop: 'nesting_crews/hoops',
  'rub-club': 'rub_club',
  'pocket-break': 'pocket_break',
  'nesting-dudes-human': 'nesting_dudes_human',
  'parts-kit': '3d/utilities',
  'super-cable-clamp': 'super_cable_clamp',
  'posca-rack': 'posca_rack/rail',
  'posca-knuckles': 'posca_knuckles',
  'inky-frame-case': 'inky_frame_case',
  'fib-dot-plate': 'fib_dot_plate',
  'earring-case': 'earring_case',
};

/** The vault project a page project belongs to, and the subfolder to open. */
export function locate(slug: string, projects: VaultProject[]) {
  const at = FOLDERS[slug] ?? '';
  const project = projects.find(
    (p) => at === p.folder || at.startsWith(`${p.folder}/`)
  );
  return project && { project, dir: at.slice(project.folder.length + 1) };
}

const START =
  'Read README.md first, and CLAUDE.md if there is one. When the STLs change, run `npm run stls` in ~/_git/intervolzdotcom to update the workshop.';

export const promptFor = (change: string) =>
  `${change.trim().slice(0, 4000) || 'I want to keep working on this project. Ask me what to change.'}\n\n${START}`;

/** Opens Claude Code in a folder with the prompt typed in, not sent. */
export const claudeLink = (cwd: string, prompt: string) =>
  `claude-cli://open?cwd=${encodeURIComponent(cwd)}&q=${encodeURIComponent(prompt)}`;

const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

export const claudeCommand = (cwd: string, prompt: string) =>
  `cd ${quote(cwd)} && claude ${quote(prompt)}`;

export const fileUrl = (f: StlFile) =>
  `/api/workshop/file/?id=${f.id}&name=${encodeURIComponent(f.name)}`;

export const sizeOf = (bytes: number) =>
  bytes < 1e6
    ? `${Math.max(1, Math.round(bytes / 1e3))} KB`
    : `${(bytes / 1e6).toFixed(1)} MB`;

/** Files by subfolder, the project's own folder first. */
export function byDir(files: StlFile[]) {
  const out = new Map<string, StlFile[]>();
  for (const f of files) out.set(f.dir, [...(out.get(f.dir) ?? []), f]);
  return [...out].sort(([a], [b]) => a.localeCompare(b));
}

/** Every word must appear in the project, the subfolder or the file name. */
export function search(projects: VaultProject[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return projects;
  return projects
    .map((p) => ({
      ...p,
      files: p.files.filter((f) => {
        const text = `${p.folder} ${p.what} ${f.dir} ${f.name}`
          .toLowerCase()
          .replace(/_/g, ' ');
        return words.every((w) => text.includes(w.replace(/_/g, ' ')));
      }),
    }))
    .filter((p) => p.files.length);
}
