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
  led?: boolean;
  /** Came from a shop: never printed, slid in once the print is done. */
  bought?: boolean;
};

export type Model = {
  /** Real size in mm: x, y, z. */
  size: [number, number, number];
  lo: [number, number, number];
  step: number;
  parts: Part[];
  /** Height of the printed parts, when something bought sticks out above. */
  printed?: number;
  /** Only on models with a bought LED inside. Heights in mm. */
  light?: { lens: number; reach: number; windows?: number };
};

// What the project's own README can back up, not what looks good on a shelf.
export type Status = 'printed' | 'test prints' | 'not printed yet';

/** Another model of the same thing. The first one listed is the project itself. */
export type Version = { slug: string; name: string; note?: string };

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
  versions?: Version[];
};

export const GROUPS = {
  toys: 'toys',
  desk: 'desk',
  pocket: 'pocket',
  ornaments: 'ornaments',
} as const;
export type GroupKey = keyof typeof GROUPS;

export const PROJECTS: Project[] = [
  {
    slug: 'coit-tower',
    title: 'Coit Tower Ornament',
    group: 'ornaments',
    blurb:
      'Five inches of Coit Tower for the tree. It is hollow all the way up, so one mini LED in the base lights the windows at the top.',
    material: 'PLA + PETG + LED',
    status: 'not printed yet',
    lesson:
      'It started as a two-piece container with an upside-down lid. Now the crown is fused on, right way up. The glow here is a simulation.',
  },
  {
    slug: 'balisong-lighter',
    title: 'Balisong Lighter',
    group: 'pocket',
    blurb:
      'A butterfly-knife holder where the blade is a BIC. It flips out of two engraved handles on printed snap-in pins.',
    material: 'PLA + PETG + TPU',
    status: 'not printed yet',
    versions: [
      {
        slug: 'balisong-lighter',
        name: 'v2 Classic',
        note: 'For the big BIC, with a latch and a side slider that lights it shut.',
      },
      {
        slug: 'balisong-lighter-mini',
        name: 'v2 Mini',
        note: 'The same thing for a BIC Mini.',
      },
      {
        slug: 'balisong-lighter-v1',
        name: 'v1 Classic',
        note: 'Before the latch and the slider.',
      },
      {
        slug: 'balisong-lighter-v1-mini',
        name: 'v1 Mini',
        note: 'The first small one.',
      },
    ],
  },
  {
    slug: 'balisong-sfog',
    title: 'SFOG Balisong',
    group: 'pocket',
    blurb:
      'The BIC Mini version for San Francisco: SFOG down the edges, and North Beach flowing over the handles. Magnets in the tips hold it shut.',
    material: 'PLA + magnets',
    status: 'not printed yet',
    url: 'https://claude.ai/artifact/GCeSxA7q4a2X5m9Duvx8JE',
    versions: [
      {
        slug: 'balisong-sfog',
        name: 'v3',
        note: 'Lettering that swells and shrinks with the flow.',
      },
      {
        slug: 'balisong-sfog-v2',
        name: 'v2',
        note: 'Smaller lettering in three bands.',
      },
      {
        slug: 'balisong-sfog-v1',
        name: 'v1',
        note: 'Straight rows, no magnets.',
      },
    ],
  },
  {
    slug: 'posca-knuckles',
    title: 'Posca Knuckles',
    group: 'pocket',
    blurb:
      'A pen stand for the bar, shaped like knuckles you cannot wear. It holds four paint pens, folds to 16 mm for the pocket, and has a snap-in nameplate in my own handwriting. The dents are on purpose, like old copper.',
    material: 'PLA',
    status: 'not printed yet',
    lesson:
      'The first hinge turned on two bits of filament. Now the foot clips onto studs printed on the plate.',
    versions: [
      { slug: 'posca-knuckles', name: 'Open' },
      {
        slug: 'posca-knuckles-folded',
        name: 'Folded',
        note: 'The foot swings up flat against the back and plugs the middle holes.',
      },
      {
        slug: 'posca-knuckles-v1',
        name: 'v1',
        note: 'A fixed foot, too deep for a pocket.',
      },
    ],
  },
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
      'A nesting crew that skates. Biggest to smallest: Dozer, Moss, Mumbles, Static and Crumb.',
    material: 'PLA + paint',
    status: 'not printed yet',
  },
  {
    slug: 'matchbook-press',
    title: 'Matchbook Press',
    group: 'desk',
    blurb:
      'A three-colour rotary stamp press for matchbooks. Crank the drum to the next colour, pull the lever, repeat. No hardware at all.',
    material: 'PLA + PETG springs',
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
    versions: [
      {
        slug: 'bings-cigarettes',
        name: 'v8',
        note: 'Two hidden catches inside a collar. Just lift the lid.',
      },
      {
        slug: 'bings-cigarettes-v7',
        name: 'v7',
        note: 'A clasp on the front. Too short to bend, so pushing it did nothing.',
      },
      {
        slug: 'bings-cigarettes-v6',
        name: 'v6',
        note: 'A lip all round and a ramped catch.',
      },
      {
        slug: 'bings-cigarettes-v5',
        name: 'v5',
        note: 'Locked shut so well that the lid snapped.',
      },
      {
        slug: 'bings-cigarettes-v4',
        name: 'v4',
        note: 'The seam is scalloped like the hem of his ghost.',
      },
      {
        slug: 'bings-cigarettes-v3',
        name: 'v3',
        note: 'The first one with a hinge.',
      },
      {
        slug: 'bings-cigarettes-v1',
        name: 'v1',
        note: 'Two pieces, and the cap slides off.',
      },
    ],
  },
  {
    slug: 'the-block',
    title: 'The Block',
    group: 'toys',
    blurb:
      'Sunday on the block. Biggest to smallest: Don Chuy, Papa Ray, Lalo, Vero and Memo.',
    material: 'PLA + paint',
    status: 'not printed yet',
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
    versions: [
      {
        slug: 'transamerica',
        name: 'v2',
        note: 'A thin shell that lets the light through.',
      },
      {
        slug: 'transamerica-v1',
        name: 'v1',
        note: 'No light, just a secret stash. The printed one lost its hanging loop.',
      },
    ],
  },
  {
    slug: 'bings-sign',
    title: "Mr Bing's Headband",
    group: 'ornaments',
    blurb:
      "The Mr Bing's Cocktail Lounge sign, four inches wide, wobbling over your head on a printed coil spring. Turn it round: there is a pair of three-lens glasses on the back.",
    material: 'PLA',
    status: 'test prints',
    lesson:
      'The first coil clicked onto a post, and the post tore out of the sign. Now the coil and the black tray are one part.',
    versions: [
      {
        slug: 'bings-sign',
        name: 'Headband',
        note: 'Coil, clip and tray print in one piece, and slide onto a plain 1 cm headband.',
      },
      {
        slug: 'bings-sign-magnet',
        name: 'Magnet',
        note: 'The same sign for the fridge, with three disc magnets inside.',
      },
    ],
  },
  {
    slug: 'bings-sign-case',
    title: 'Bings Sign Case',
    group: 'pocket',
    blurb: "Mr. Bing's Cocktail Lounge sign, as a case for ten.",
    material: 'PLA',
    lesson:
      'The first one copied the perspective in the hand-drawn logo and came out skewed.',
  },
  {
    slug: 'boom-bap',
    title: 'Boom Bap',
    group: 'toys',
    blurb:
      'The crew with the boombox: Radiator, Penthouse, Slipmat, Footnote and D-Cell.',
    material: 'PLA + paint',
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
    slug: 'homegirls',
    title: 'The Homegirls',
    group: 'toys',
    blurb: 'Queenie, Breeze, Rolla, Dot and Lil Bit, nested in that order.',
    material: 'PLA + paint',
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
    slug: 'bings-lounge-case',
    title: 'Bings Lounge Case',
    group: 'pocket',
    blurb:
      'A flat cigarette case that opens like a book and shuts on four magnets.',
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
    versions: [
      { slug: 'xolp-magnets', name: 'magnet' },
      {
        slug: 'xolp-stamp',
        name: 'stamp',
        note: 'The same heart, mirrored and printed in rubbery TPU.',
      },
    ],
  },
  {
    slug: 'blacktop',
    title: 'Blacktop',
    group: 'toys',
    blurb:
      'Five dolls and a basketball: Freight, Swish, Yap, Coach Nope and Half-Pint.',
    material: 'PLA + paint',
    status: 'not printed yet',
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
    versions: [
      { slug: 'rub-club', name: 'original' },
      { slug: 'rub-club-city', name: 'San Francisco' },
      { slug: 'rub-club-spooky', name: 'spooky' },
      { slug: 'rub-club-sea', name: 'under the sea' },
      { slug: 'rub-club-road', name: 'road trip' },
      {
        slug: 'rub-club-frame',
        name: 'the frame',
        note: 'Holds the three plates still while you rub.',
      },
    ],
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
    versions: [
      { slug: 'pocket-break', name: 'the wave' },
      {
        slug: 'pocket-break-surfer',
        name: 'the surfer',
        note: 'Prints in one piece, every joint already loose.',
      },
    ],
  },
  {
    slug: 'nesting-dudes-human',
    title: 'Nesting Dudes, Human Cut',
    group: 'toys',
    blurb:
      'The same joke with arms, ears and hats. Lumpy and lopsided on purpose.',
    material: 'PLA',
    status: 'not printed yet',
    versions: [
      {
        slug: 'nesting-dudes-human',
        name: 'v4',
        note: 'Baseball caps and a beanie.',
      },
      { slug: 'nesting-dudes-human-v3', name: 'v3' },
      { slug: 'nesting-dudes-human-v2', name: 'v2' },
      { slug: 'nesting-dudes-human-v1', name: 'v1' },
    ],
  },
  {
    slug: 'parts-kit',
    title: 'The Parts Kit',
    group: 'desk',
    blurb:
      'The hinges, snaps and threads that every other project borrows, each one drawn by a function.',
    material: 'PLA',
    versions: [
      {
        slug: 'parts-kit',
        name: 'printed hinge',
        note: 'Comes off the bed already assembled.',
      },
      {
        slug: 'parts-kit-living-hinge',
        name: 'living hinge',
        note: 'One thin strip that bends.',
      },
      {
        slug: 'parts-kit-pin-hinge',
        name: 'pin hinge',
        note: 'A bit of filament makes the pin.',
      },
      { slug: 'parts-kit-snap-hook', name: 'snap hook' },
      { slug: 'parts-kit-dovetail', name: 'dovetail' },
      {
        slug: 'parts-kit-bayonet',
        name: 'bayonet',
        note: 'Push, twist, done.',
      },
      { slug: 'parts-kit-thread', name: 'threads' },
      {
        slug: 'parts-kit-fasteners',
        name: 'fasteners',
        note: 'Pockets for screws, nuts and magnets.',
      },
      {
        slug: 'parts-kit-coupon',
        name: 'test coupon',
        note: 'Print this first. It tells you what every fit means on your printer.',
      },
    ],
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
    versions: [
      { slug: 'super-cable-clamp', name: 'v2' },
      {
        slug: 'super-cable-clamp-v1',
        name: 'v1',
        note: 'The push-on clip that needed tape.',
      },
    ],
  },
  {
    slug: 'posca-rack',
    title: 'Posca Rack',
    group: 'desk',
    blurb:
      'One slim rail on the wall and a springy clip for each paint pen. Clips hook on anywhere, and a pen in its clip locks the clip to the rail.',
    material: 'PETG + screws',
    status: 'not printed yet',
    lesson:
      'It started as stepped boxes that took 212 g for eleven pens. The rail holds the same eleven with about 60 g.',
    versions: [
      {
        slug: 'posca-rack',
        name: 'v3 Rail',
        note: 'Lying on its back here, so the bed is the wall.',
      },
      {
        slug: 'posca-rack-v2',
        name: 'v2 Modules',
        note: 'Stepped boxes that slide together on a dovetail.',
      },
      {
        slug: 'posca-rack-v1',
        name: 'v1',
        note: 'One solid piece, one fixed size.',
      },
    ],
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

export const ALL_VERSIONS: Version[] = PROJECTS.flatMap(
  (p) => p.versions ?? [{ slug: p.slug, name: p.title }]
);

/** The project a model belongs to, whether it is the current one or an old version. */
export function projectOf(slug: string): Project | undefined {
  return PROJECTS.find(
    (p) => p.slug === slug || p.versions?.some((v) => v.slug === slug)
  );
}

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
    why: 'PLA for almost everything, PETG for springs and clamps, and TPU for grips and soft pads.',
  },
  {
    icon: 'magnet',
    name: 'Disc magnets',
    what: '100 neodymium discs, 10 to 30 mm',
    why: 'They close lids and hold signs to shirts. Measure one before trusting the listing.',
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

/** The /3d-print skill, from the private utilities repo. Its README has the long version. */
export const SKILL: {
  title: string;
  note: string;
  rows: { run: string; what: string }[];
}[] = [
  {
    title: 'use',
    note: 'In Claude Code, from any folder.',
    rows: [
      {
        run: '/3d-print a hook for my headphones',
        what: 'Asks for the sizes it needs, then goes from a brief to a live preview.',
      },
      {
        run: '/3d-print the lid is too tight',
        what: 'Finds the cause, changes it, and says which parts to reprint.',
      },
      {
        run: '/3d-print setup',
        what: 'The printer, the fits and what is on the shelf right now.',
      },
    ],
  },
  {
    title: 'configure',
    note: 'After printing the test coupon, or coming home with something new.',
    rows: [
      {
        run: 'p3d.py set slide=0.18',
        what: 'Shows what a new clearance would change. Add --write to keep it.',
      },
      {
        run: '/3d-print I bought M3 inserts',
        what: 'Adds them to the stock list that every design starts from.',
      },
      {
        run: '/3d-print the snap broke',
        what: 'Fixes the part. If it is a new way to fail, it joins the list of what not to do.',
      },
    ],
  },
  {
    title: 'install',
    note: 'Once per computer, from the utilities folder.',
    rows: [
      {
        run: 'ln -s "$PWD/3d-print" ~/.claude/skills/3d-print',
        what: 'Links the skill, so there is only ever one copy.',
      },
      {
        run: 'python3 3d-print/p3d.py doctor',
        what: 'Says what is missing, and how to fix it.',
      },
    ],
  },
  {
    title: 'update',
    note: 'The skill knows where to look. The facts stay with the prints.',
    rows: [
      {
        run: 'git pull',
        what: 'In utilities, for the skill. It is a link, so that is all.',
      },
      {
        run: './art sync',
        what: 'In the prints folder, for the sizes, the stock and the lessons.',
      },
    ],
  },
];
