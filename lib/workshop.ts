// Words and small rules for /workshop/. The 3D files come from
// scripts/bake-workshop.py; a project needs a recipe there and an entry here,
// under the same slug. lib/workshop.test.ts fails when the two disagree.

export type Part = {
  color: string;
  /** Byte offset and count of the vertices, then of the triangles. */
  v: number;
  vn: number;
  f: number;
  fn: number;
  explode?: [number, number, number];
};

export type Model = {
  /** Real size in mm: x, y, z. */
  size: [number, number, number];
  lo: [number, number, number];
  step: number;
  parts: Part[];
};

// What the project's own README can back up, not what looks good on a shelf.
export type Status = 'printed' | 'test prints' | 'not printed yet';

export type Project = {
  slug: string;
  title: string;
  group: GroupKey;
  blurb: string;
  material: string;
  /** Left out when the project's notes do not say. */
  status?: Status;
  /** What broke, or what the next version had to fix. */
  lesson?: string;
  /** Only links that are already public. */
  url?: string;
};

export const GROUPS = {
  toys: 'toys',
  stamps: 'stamps',
  desk: 'desk',
  pocket: 'pocket',
  ornaments: 'ornaments',
} as const;
export type GroupKey = keyof typeof GROUPS;

export const PROJECTS: Project[] = [
  {
    slug: 'nesting-dudes',
    title: 'Nesting Dudes',
    group: 'toys',
    blurb:
      'Five round, silly nesting dolls. Each one is a different body with a flat face left blank to paint.',
    material: 'PLA',
    status: 'printed',
    lesson:
      'The first set came out with loose lids. The fix was moving the grip ribs out by 0.10 mm.',
    url: 'https://claude.ai/artifact/QL9XcHPh1tZtnufJ7pqKoW',
  },
  {
    slug: 'curb-club',
    title: 'Curb Club',
    group: 'toys',
    blurb:
      'One of five nesting crews in 90s street style. Biggest to smallest: Dozer, Moss, Mumbles, Static and Crumb.',
    material: 'PLA + paint',
    status: 'not printed yet',
  },
  {
    slug: 'matchbook-press',
    title: 'Matchbook Press',
    group: 'stamps',
    blurb:
      'A three-colour rotary stamp press for matchbooks. Crank the drum to the next colour, pull the lever, repeat. No hardware at all.',
    material: 'PLA + PETG springs',
    status: 'not printed yet',
  },
  {
    slug: 'balisong-lighter',
    title: 'Balisong Lighter',
    group: 'pocket',
    blurb:
      'A butterfly-knife holder where the blade is a BIC. It flips out of two engraved handles on printed snap-in pins.',
    material: 'PLA + PETG + TPU',
    status: 'not printed yet',
  },
  {
    slug: 'bings-cigarettes',
    title: "Mr. Bing's Case",
    group: 'pocket',
    blurb:
      'A flip-top case that prints in one piece, already closed, with the hinge printed in place.',
    material: 'PLA',
    status: 'test prints',
    lesson:
      'Eight versions so far. The lid on v5 snapped along its layer lines, and the clasp on v7 was too short to bend.',
    url: 'https://bings-cigarettes.vercel.app',
  },
  {
    slug: 'transamerica',
    title: 'Transamerica Ornament',
    group: 'ornaments',
    blurb:
      'The Pyramid at 1:1706, one thin shell with a mini LED clipped into a snap-on base.',
    material: 'PLA + PETG + LED',
    status: 'test prints',
    lesson:
      'The tower was easy. The clip that holds the light is on its sixth design.',
  },
  {
    slug: 'coit-tower',
    title: 'Coit Tower Ornament',
    group: 'ornaments',
    blurb:
      'Five inches of Coit Tower for the tree, with a hanging loop on the roof and a light in the base.',
    material: 'PLA + PETG + LED',
    status: 'not printed yet',
  },
  {
    slug: 'muscatine-water-tower',
    title: 'Muscatine Water Tower',
    group: 'ornaments',
    blurb:
      'The water tower in Muscatine, Iowa, as a lit ornament. Modelled from a single photo.',
    material: 'PETG + LED',
    status: 'not printed yet',
  },
  {
    slug: 'happy-hallowbings',
    title: 'Happy HallowBings',
    group: 'ornaments',
    blurb:
      'A cocktail lounge sign shrunk to a name tag. A magnet holds it on through your shirt.',
    material: 'PLA + magnets',
  },
  {
    slug: 'xolp-magnets',
    title: 'XOLP Magnets',
    group: 'ornaments',
    blurb:
      "Laura Palmer's XO LP heart as a fridge magnet. The print pauses, the magnet drops in, and the printer seals it shut.",
    material: 'PLA + magnets',
    status: 'test prints',
    lesson:
      'Magnets listed at 15 mm measured about 14, and a 14.25 mm pocket was still too tight.',
    url: 'https://claude.ai/artifact/NbrNF6gRFZD3CdesWKRqQ2',
  },
  {
    slug: 'rub-club',
    title: 'Rub Club',
    group: 'toys',
    blurb:
      "Mix-and-match rubbing plates in Laura Palmer's artwork, after the fashion plates of 1989. Swap a head, a top and a bottom, then rub with a crayon.",
    material: 'PLA',
    status: 'not printed yet',
    url: 'https://claude.ai/artifact/Ck5dsY6e4DaxMJmTfbERGk',
  },
  {
    slug: 'onix',
    title: 'Onix',
    group: 'toys',
    blurb:
      'A posable rock snake. A horned head and ten boulders, joined by magnets in ball-and-cup joints.',
    material: 'PLA + magnets',
    status: 'not printed yet',
  },
  {
    slug: 'pocket-break',
    title: 'Pocket Break',
    group: 'toys',
    blurb:
      'Tabletop surfing. One hand steers the board, the other works the surfer, and this is the wave they ride.',
    material: 'PLA + magnets',
    status: 'not printed yet',
    url: 'https://pocket-break.vercel.app',
  },
  {
    slug: 'nesting-dudes-human',
    title: 'Nesting Dudes, Human Cut',
    group: 'toys',
    blurb:
      'The same joke with arms, ears and hats. Lumpy and lopsided on purpose.',
    material: 'PLA',
    status: 'not printed yet',
  },
  {
    slug: 'logo-roller',
    title: 'Logo Roller',
    group: 'stamps',
    blurb:
      'A rolling stamp with a paint marker for a handle. The marker inks the wheel, the wheel prints the logo.',
    material: 'PLA + TPU wheel',
  },
  {
    slug: 'dauber-roller',
    title: 'Dauber Roller',
    group: 'stamps',
    blurb:
      'The roller again, inked by a bingo dauber. Screwing the head on sets how hard the foam presses.',
    material: 'PLA + TPU wheel',
  },
  {
    slug: 'pad-roller',
    title: 'Pad Roller',
    group: 'stamps',
    blurb:
      'Third try at the roller: a printed ink pad, pushed onto the wheel by a printed spring.',
    material: 'PLA + TPU + PETG',
    status: 'not printed yet',
    url: 'https://claude.ai/artifact/WshaebrETjVGwfoguEBrzo',
  },
  {
    slug: 'super-cable-clamp',
    title: 'Super Cable Clamp',
    group: 'desk',
    blurb:
      'A thumbscrew clamp for the edge of a standing desk, with a comb that catches cables under their plugs.',
    material: 'PETG + TPU pad',
    lesson:
      'v1 was a push-on clip. It needed tape to stay on, so v2 got a screw.',
  },
  {
    slug: 'posca-rack',
    title: 'Posca Rack',
    group: 'desk',
    blurb:
      'A stepped wall rack for paint pens. Modules slide together on a dovetail, so it grows with the collection.',
    material: 'PLA + screws',
    status: 'not printed yet',
  },
  {
    slug: 'inky-frame-case',
    title: 'Inky Frame Case',
    group: 'desk',
    blurb:
      'A snap-shut case for an e-ink display. The buttons are thin tongues of the case itself, so nothing can fall out.',
    material: 'PLA',
    status: 'not printed yet',
  },
  {
    slug: 'fib-dot-plate',
    title: 'Fibonacci Dot Plate',
    group: 'desk',
    blurb:
      'A stencil with 256 holes in a sunflower spiral. Dot every hole with a paint pen and lift.',
    material: 'PLA',
  },
  {
    slug: 'earring-case',
    title: 'Earring Case',
    group: 'pocket',
    blurb:
      'A wardrobe trunk for earrings, with a page in the middle and a spine printed in place.',
    material: 'PLA + magnets',
    status: 'test prints',
    lesson:
      'The first one was 44 mm thick and a single magnet could not hold it shut. The spine worked first time.',
  },
];

export const LAYER_MM = 0.2;
export const BED_MM = 220;

export function layerCount(heightMm: number): number {
  return Math.max(1, Math.round(heightMm / LAYER_MM));
}

/** Some sets are wider than the printer; those are drawn smaller to fit the bed. */
export function bedScale([x, y]: readonly number[]): number {
  return Math.min(1, (BED_MM - 14) / Math.max(x, y));
}

// Clearance per side in mm, from the shared parts kit's printer profile. Each
// name covers up to the midpoint between it and the next one.
export const FITS = [
  { name: 'press', mm: 0, says: 'Stuck halfway. This one needs a hammer.' },
  { name: 'tight', mm: 0.05, says: 'Goes in with a shove and stays there.' },
  { name: 'snug', mm: 0.1, says: 'Goes in by hand and holds itself.' },
  { name: 'slide', mm: 0.15, says: 'Slides in and out. Good for lids.' },
  { name: 'free', mm: 0.2, says: 'Drops straight in and spins.' },
  { name: 'loose', mm: 0.3, says: 'Falls in and rattles. That is a maraca.' },
] as const;
export type Fit = (typeof FITS)[number];

export function fitFor(mm: number): Fit {
  let best: Fit = FITS[0];
  for (const f of FITS) {
    if (Math.abs(f.mm - mm) < Math.abs(best.mm - mm)) best = f;
  }
  return best;
}

export type ToolIcon =
  | 'printer'
  | 'spool'
  | 'magnet'
  | 'light'
  | 'ruler'
  | 'code'
  | 'bot'
  | 'eye'
  | 'box'
  | 'pen';

export type Tool = { icon: ToolIcon; name: string; what: string; why: string };

export const TOOLS: Tool[] = [
  {
    icon: 'printer',
    name: 'Adventurer 5M Pro',
    what: 'Flashforge, 220 mm cube, 0.4 mm nozzle',
    why: 'Everything here is sized for this bed. The door stays cracked open for PLA, or the closed chamber gets warm enough to clog it.',
  },
  {
    icon: 'spool',
    name: 'Filament',
    what: 'PLA, PETG and TPU 95A',
    why: 'PLA for almost everything, PETG for springs and clamps, and TPU for stamp wheels and pads.',
  },
  {
    icon: 'magnet',
    name: 'Disc magnets',
    what: '100 neodymium discs, 10 to 30 mm',
    why: 'They close lids, join boulders and hold signs to shirts. Measure one before trusting the listing.',
  },
  {
    icon: 'light',
    name: 'Balloon lights',
    what: 'Mini LEDs, 12 mm across',
    why: 'Made for party balloons. They also fit inside a six inch skyscraper.',
  },
  {
    icon: 'ruler',
    name: 'Calipers, or a photo',
    what: 'And a known square in the frame',
    why: 'A phone photo beside something of known size gets within about 1 mm. Test pieces find the rest.',
  },
  {
    icon: 'code',
    name: 'Python + manifold3d',
    what: 'Every part is a build.py',
    why: 'No CAD app. Parts are code, so a new size is a flag, and the build refuses to write a file with a hole in it.',
  },
  {
    icon: 'bot',
    name: 'Claude Code',
    what: 'Turns a brief into a build script',
    why: 'I write down what the part has to do and what it has to fit. We argue about the geometry from there.',
  },
  {
    icon: 'eye',
    name: 'three.js previews',
    what: 'One web page per project',
    why: 'Assembled, exploded and on the bed, before any plastic is spent. The bed above grew out of these.',
  },
  {
    icon: 'box',
    name: 'The parts kit',
    what: 'Hinges, snaps, threads, dovetails, pockets',
    why: 'Shared by every project. Calibrate it once per filament and every fit in every project follows.',
  },
  {
    icon: 'pen',
    name: 'Posca pens',
    what: 'Paint markers, for the faces',
    why: 'The dolls come off the printer blank. The faces on this page are drawn in.',
  },
];
