# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a statically-generated blog/portfolio site built with Next.js, MDX, and Decap CMS. Content is Git-backed and deployed by Vercel on every push to `master` (the Jenkins to NGINX path is retired). The homepage alternates hand-listed grids of things you can open with lists of things to read: `~/utilities` (live products), then `~/blog` (build stories, `devlog: true`), then `~/art` (generative art and 3D), then a panel for hotfreshgames.com (where the games live now), then `~/bookshelf` (things to read elsewhere), then `~/all` as the complete archive.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Build for production (outputs to /out)
npm run build

# Format code
npm run format

# Run the unit tests (node --test; covers lib/bookshelf.ts and the title fetch)
npm test

# Fill in bookshelf titles locally and pin them into content/bookshelf.yml
npm run bookshelf
```

## Architecture

### Static Site Generation

- **Next.js**: Configured with `output: 'export'` for static export
- **Content**: MDX files in `/content/posts` with gray-matter frontmatter
- **Routes**: Dynamic routing via `pages/[slug].tsx` for blog posts
- **Rendering**: `next-mdx-remote` for MDX serialization with remark/rehype plugins

### Content Management

- **Decap CMS**: Visual editor accessible at `/admin` route
- **Config**: `public/admin/config.yml` defines content schema
- **Frontmatter fields**:
  - `title`, `date`, `description` (meta description, 150-160 chars — required),
    `cover` (optional image)
  - `devlog` (build stories — the only flag the homepage reads, it fills
    `~/blog`), `draft` (hidden from the homepage, still builds at its URL).
    `work`, `technical` and `pinned` are inert: the homepage stopped filtering
    on them when `~/work` and `~/tutorials` were removed as article buckets, and
    only `/old` still reads them. Every list is ordered by `date`, newest first.
  - `tags` (space-separated or array)
- **Media**: Uploaded to `public/uploads`

### Bookshelf

A curated reading list of other people's articles, shown as a
searchable list with a preview pane. The source is one file, `content/bookshelf.yml`, a map with an `items`
list. `url` is the only required field; `note` (one line), `category` (a post
tag name, sets its colour), `added` (orders the shelf, newest first),
`title` and `author` are optional.

- **Titles are fetched, not typed.** `scripts/fetch-bookshelf-titles.mjs` runs
  as part of `prebuild`, fetches `og:title` or `<title>` for entries without a
  `title`, and writes them back into the YAML. A local `npm run build` or
  `npm run bookshelf` pins titles for you to commit; on Vercel the write-back
  is discarded and missing titles are refetched each build. A failed fetch is
  never fatal: the entry shows the hostname plus first path segment instead.
  Set `title:` by hand to override a site's junk title.
- **Adding from a phone**: the Decap "Bookshelf" collection in
  `public/admin/config.yml` edits the same file. Adding from a laptop: paste a
  block into the YAML and push.
- **Where it renders**: a `~/bookshelf` terminal window on the homepage between
  the arcade panel and `~/all` (newest 10, hidden while the file is empty), and every entry
  at `/bookshelf/` (`pages/bookshelf.tsx`). Both are `components/Bookshelf.tsx`, a
  fuzzy-finder layout: a filter prompt, titles, and a preview pane for the
  selected one (on phones the note sits under the title instead). The homepage
  filter searches every entry, not just the ten shown. `lib/bookshelf.ts` holds
  the topic colours, sort and filter (unit-tested with `npm test`);
  `lib/getBookshelf.ts` reads the file in `getStaticProps`.
- **Adding a category**: one line in `CATEGORY_FAMILY` in `lib/bookshelf.ts`
  (maps the tag to one of six colours) and one option in the Decap select, plus a
  `TAG_COLORS` entry if posts use the tag too.
- `content/bookshelf.yml` is in `.prettierignore` so `npm run format`, the
  title script and Decap do not take turns reformatting it. Dates are loaded as
  strings (js-yaml `CORE_SCHEMA`), so quoted and unquoted dates behave the same.

### Workshop

`/workshop/` shows the 3D-print projects from `~/_art` on an interactive print
bed (print layer by layer, scrub, explode, recolour), plus a
shelf, a pegboard of tools and a peg-and-hole fit toy. The homepage links it
from the Workshop tile in `~/art`.

- **Words** live in `lib/workshop.ts`. `status` says only what the project's own
  README can back up; leave it out when the README does not say. Link only pages
  that are already public.
- **Models** are baked by hand with `scripts/bake-workshop.py` on the laptop that
  has `~/_art` and Blender, and the output is committed (`public/workshop/`,
  `content/workshop-models.json`). Vercel never runs it. They are simplified for
  viewing and are not printable files.
- **Adding a project**: a recipe in the baker, an entry in `PROJECTS`, then
  `npm test`, which checks that the two lists and the binary files agree.
- **Versions**: old or sibling models of one project go in its `versions` list,
  the project's own slug first. Each has its own recipe and shows as a button
  under the blurb, not as a shelf tile.
- **Light**: a model listed in `LIGHTS` in the baker gets an LED the page can
  switch on. Coit Tower is first in `PROJECTS`, so the page opens on it, lit.
- **Bought parts** (LED, lighter, magnets, the Inky board) are marked `ref` or
  `ghost` in the project's preview and baked as `bought`. They are never printed
  or recoloured: they slide in once the print is done.
- `lib/workshopScene.ts` is the three.js side with no React in it. It is loaded
  with a dynamic `import()`, so nothing else on the site pays for it, and it
  stops drawing when scrolled out of view.
- `/workshop/#<slug>` opens with that project on the bed.
- **The `/3d-print` skill** has its own panel (`components/workshop/SkillGuide.tsx`, words in
  `SKILL` in `lib/workshop.ts`). The skill is `3d-print/` in the private `utilities` repo; when
  its commands change there, change them here.

### Workshop owner login

The "owner" link at the bottom of `/workshop/` opens `components/workshop/Vault.tsx`:
Google sign-in for one account, then every STL in `~/_art` to download, and
"open in Claude" (a `claude-cli://` link that opens Claude Code in the project's
folder with the prompt typed in but not sent). Visitors load none of it.

- **The only server code on the site** is `api/workshop/` (Vercel Functions, which
  Vercel picks up beside the static export). `npm run dev` does not run it; use a
  preview deployment. The rules for who gets in are in `lib/workshopAuth.mjs`.
- **Settings are Vercel environment variables**, because this repository is public:
  `GOOGLE_CLIENT_ID`, `WORKSHOP_OWNER_EMAIL`, `WORKSHOP_SESSION_SECRET`,
  `BLOB_READ_WRITE_TOKEN`. Changing the owner or the secret signs everyone out.
- **The STLs are never committed.** `npm run stls` copies new and changed ones from
  `~/_art` to the private Vercel Blob store `workshop-stls` (add `-- --dry` to
  look first). Run it after a build changes an STL. The free plan locks file storage for
  30 days past 2,000 uploads a month, so the script stops at 1,400.
- **`/darkroom/` uses this login too.** It is a private app in its own private repository
  (`darkroom`), passed through by the rewrites in `vercel.json`. It sends the visitor's
  `__Host-workshop` cookie to `/api/workshop/session/` and goes by the `owner` in the answer,
  so keep that route, the cookie's name and the answer's shape.
- **`/mom/` is a separate app with its own login.** Mom's Holiday Press lives in the `holiday_press`
  repository and the Vercel project `moms-holiday-press`, passed through by the same kind of rewrite.
- **A new project** shows up in the panel once it is in `~/_art/catalog.json`. If it
  is on the page too, add its folder to `FOLDERS` in `lib/workshopVault.ts`.

### MDX Processing Pipeline

Blog posts are processed with these plugins (configured in `pages/[slug].tsx`):

1. **remarkSubstitutions** (`lib/remarkSubstitutions.ts`): Custom text replacements
   - `->` → `→`, `<-` → `←`, `<3` → `♥`
   - `::text::` → `<Kbd>text</Kbd>` component
2. **remarkGfm**: GitHub-flavored markdown support
3. **rehypePrettyCode**: Syntax highlighting with `github-dark` theme

### SEO Files

`scripts/generate-seo-files.mjs` runs as the npm `prebuild` step and writes
`robots.txt`, `sitemap.xml`, `rss.xml` and `llms.txt` into `public/` (they are
gitignored — the build regenerates them). They must be produced by the build:
`deploy_blog.sh` does `rm -rf` on the web root, so hand-placed files do not survive.

Add new standalone apps under `public/` to the `SUB_APPS` list in that script so
they land in the sitemap, and to `SUB_APP_DIRS` in
`scripts/inject-subapp-analytics.mjs` so they are measured. Thin or duplicate routes
go in `EXCLUDED` and should also carry `<Seo noindex>`.

All page metadata goes through `components/Seo.tsx`; site-level constants live in
`lib/site.ts`. Do not hand-write `<Head>` meta in a page.

### Analytics

**Two things collect: Google Analytics 4 and Vercel Web Analytics.** GA4 is the
primary source. `GA_ID` lives in `lib/site.ts`; `pages/_app.tsx` loads it through
`next/script` with `strategy="afterInteractive"`, gated on
`NODE_ENV === 'production'` so `next dev` no longer reports into the same property.

`@vercel/analytics` and `@vercel/speed-insights` are mounted only when
`NEXT_PUBLIC_ON_VERCEL` is set, which `next.config.js` derives from Vercel's own
`VERCEL` env var. **Both have been live since the Vercel cutover on 2026-09-28**,
so the gate is now true on every production build. Keep the gate anyway: on any
non-Vercel host `/_vercel/insights/script.js` hits the SPA fallback and returns
`index.html` with a 200, so the browser parses the homepage as JavaScript and
reports nothing. Vercel Web Analytics was mounted ungated from 2026-07-30 on the
old NGINX box and collected nothing that whole time; its history starts at the
cutover. Vercel Analytics only sees the site's own pages, not the standalone apps.

The standalone apps under `public/` are static exports built in other repos, so
they carry no tag of their own and were invisible in analytics. They are tagged
at build time by `scripts/inject-subapp-analytics.mjs`, which runs as `postbuild`
against `out/` and leaves `public/` untouched, so re-dropping an app cannot
silently undo it. Vercel's build runs `postbuild` too (verified: the live
`/sollewitt/` page carries the snippet). **Adding a new standalone app means
adding it to `SUB_APP_DIRS` in that script as well as `SUB_APPS` in the SEO
script**; the script warns about listed apps missing from `out/` but cannot know
about an app nobody listed. It deliberately never walks the site's own pages: GA
reaches those through the JS bundle, not the markup, so a markup scan would tag
them a second time.

Custom events go through `lib/analytics.ts`, which no-ops when `gtag` is absent.
`product_click` fires on the homepage `ZONES` tiles and carries `product`, `zone`,
`destination` and `outbound`, because GA4's built-in outbound-click tracking
cannot tell one product from another. These land in GA4 only.

**Reading the numbers.** GA4 (property for `G-D0Q7TRRTCS`) is the only view that
covers the main site and the sub-apps together and has the click events, so it
is the source for "how many people read the site". Vercel Analytics is a second
opinion from the cutover onward; it is not blocked by most ad blockers, so its
visitor counts run higher than GA4's. The Cloudflare dashboard is dead as a
source: both DNS records are DNS-only to Vercel, so Cloudflare sees no requests
since the cutover, and its pre-cutover numbers counted every bot and scanner IP.

Two things are left to the GA4 dashboard and are not verifiable from the repo:
SPA pageviews depend on the enhanced-measurement "page changes based on browser
history events" toggle (on by default, worth confirming), and localhost traffic
before this change is only excluded if an internal-traffic filter was configured.

`/privacy/` discloses all of the above. Update it when what is collected changes.

### Deployment Flow

**Vercel is the live path since 2026-09-28.** Pushes to `master` trigger a Vercel
build (`npm run build`, which runs `prebuild` and `postbuild`), and Vercel serves
`out/` directly. Both `intervolz.com` and `www.intervolz.com` are A records at
Cloudflare pointing at Vercel's anycast IP, set to DNS-only, so Cloudflare is DNS
only and not a proxy. Verified live: `server: Vercel` in responses, the `www` to
apex 308 redirect fires, and the security and cache headers from `vercel.json`
are present. `.vercel/` holds the CLI project link and is gitignored.

The old path is retired but its files remain: `Jenkinsfile` (build plus
`sudo /usr/local/bin/deploy_blog.sh intervolz out` to NGINX at
`/var/www/intervolz` behind a Cloudflare Tunnel). Nothing routes to that box
now. Delete the Jenkinsfile once the homeserver job is disabled.

### Page Organization

- **`pages/index.tsx`**: Homepage. Holds `ZONES` (hand-listed grids: `~/utilities`, `~/art`) and `SECTIONS` (one `ls`-styled article bucket, `~/blog/`, filtered on `devlog: true`). They interleave rather than grouping, so the page order is the call order in the return: `renderZone('~/utilities')`, the sections, `renderZone('~/art')`, `renderArcade()`, `renderBookshelf()`, then `renderAll()` for the full paged archive. Also holds the `TAG_COLORS` map.
  A live product is a `ZONES` item, never a post flag: `~/utilities` answers "what is running," which is a fact about a URL. A zone item with `draft: true` keeps its URL and preview in the list but renders nowhere and is left out of the count. Games are not listed here: `renderArcade()` is one unboxed link to hotfreshgames.com, their home.
- **`pages/[slug].tsx`**: Individual blog post template
- **`pages/bookshelf.tsx`**: The full reading list, shelves plus a plain list. Indexable, in the sitemap. See Bookshelf above.
- **Decap CMS**: served statically from `public/admin/` (there is no `pages/admin.tsx`)
- **`components/layout/`**: IDE-themed layout components (unused in current build).
  They live in `components/` deliberately — inside `pages/` Next exported each one
  as its own indexable URL.
- **`pages/scenes/`**: Three.js experimental pages
- **Special pages**: `room.tsx`, `earth.tsx` (interactive demos), `old.tsx` (previous
  homepage), `404.tsx`. All are `noindex`.

### Styling

- **`pages/workshop.tsx`**: The 3D-print showcase. Indexable, in the sitemap. See Workshop above.
- **Tailwind CSS**: Primary styling system with custom theme
- **Typography**: `@tailwindcss/typography` for prose content
- **Fonts**: Orbitron (display), Roboto Mono (monospace), both self-hosted WOFF2 in
  `public/fonts/`. `sans` is the system stack — Inter was shipped but never applied,
  and was removed.
- **Color scheme**: VSCode-inspired dark theme colors, plus muted tag colors
- **Dark mode**: Managed via `data-theme` attribute on `<html>`, persisted to localStorage

### Path Aliases

TypeScript configured with `@/*` alias mapping to project root:

```typescript
import { Kbd } from '@/components/Kbd';
```

## Content Workflow

### Writing Style — READ THIS FIRST

**Before drafting or editing any article, read [`docs/writing-style.md`](docs/writing-style.md).**

It is the derived house style for `content/posts/`: frontmatter semantics (what each
flag actually does), the article skeleton, voice rules with examples from the corpus,
the table / ASCII-diagram / code-excerpt conventions, the MDX substitution gotchas,
and a pre-publish checklist. Do not re-derive the voice by reading the archive.

### Creating Posts

**Via Decap CMS (Recommended)**:

1. Visit http://localhost:3000/admin
2. Authenticate with GitHub
3. Create/edit post with visual editor
4. Publish triggers Git commit and deployment

**Manual**:

1. Create `.mdx` file in `content/posts/`
2. Add frontmatter with required fields (`title`, `date`, `tags`)
3. Use `devlog: true` to put the post in `~/blog`. Without it the post is
   reachable only from `~/all` (`work`, `technical` and `pinned` are inert)
4. Commit and push to trigger deployment

**Staging a post for review**: set `draft: true`. It is hidden from the homepage
but still builds at `/<slug>/`, so a branch preview deploy is readable on a phone.

### Tag System

Tags use predefined colors in the `TAG_COLORS` map in `pages/index.tsx`. A tag with
no entry renders grey, so add new tags there when introducing one. Current families:

- Frontend: `web`, `react`, `threeJS`, `dataviz`, `javascript`
- Languages/backend: `python`, `rust`, `swift`, `fastapi`, `backend`
- AI: `ai`, `llm`, `ml`
- 3D/creative: `blender`, `art`, `unity`
- Automation/devops: `automation`, `n8n`, `docker`, `windows`, `CI/CD`
- Writing/meta: `howto`, `blog`, `rant`, `@meta`

## Special Features

### Copy Code Buttons

Automatic copy buttons added to code blocks via `useEffect` in `pages/[slug].tsx`. No configuration needed.

### SVG Support

Webpack configured to handle SVG imports as React components via `@svgr/webpack`.

### Three.js Integration

Experimental 3D scenes in `/lib` directory:

- `initEarth.tsx`, `initScene.tsx`: Scene setup utilities
- `loadGLTFRoom.tsx`: GLTF model loading
- `RendererManager.tsx`: Three.js renderer lifecycle

## Important Notes

- Site uses `trailingSlash: true` - all routes end with `/`
- TypeScript strict mode is disabled (`strict: false`)
- Development uses `next dev`, production builds use `next build` (not `next start`)
- Static export means no server-side runtime features in Next (no `pages/api`). The one exception is `api/workshop/`, see Workshop owner login
- Blog posts require `.mdx` extension (not `.md`)

## Just send it, and "gg"

This is a non-serious repo. The default is to send it: when the work is done and the checks pass, commit and push
straight to `master`. No PR, no asking first.

When Maxwell says "gg", do the entire thing until it is live, without stopping to ask in between:

1. Run `npm test` and `npm run build`, commit, push `master`. Vercel deploys every push to `master`; the Jenkins
   and NGINX path is retired.
2. Wait for the Production deployment, then open the changed page on https://intervolz.com and check it.

Then say it's live, with the link. If a check or a deploy fails, fix it and carry on; stop only when it needs
something you can't do yourself, such as a login.
