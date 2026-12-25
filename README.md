# intervolzdotcom — Next.js + MDX + Decap CMS

A modern blog setup with Git-backed content, visual editing, and automatic deployment by Vercel.
- [intervolzdotcom — Next.js + MDX + Decap CMS](#intervolzdotcom--nextjs--mdx--decap-cms)
  - [Stack Overview](#stack-overview)
  - [Development](#development)
    - [Install dependencies](#install-dependencies)
    - [Run dev server](#run-dev-server)
    - [Run the tests](#run-the-tests)
    - [Fill in bookshelf titles](#fill-in-bookshelf-titles)
  - [Writing Posts](#writing-posts)
    - [Option 1: Use Decap CMS](#option-1-use-decap-cms)
    - [Option 2: Manually edit or create `.mdx` files in `/content/posts`](#option-2-manually-edit-or-create-mdx-files-in-contentposts)
  - [Deployment](#deployment)
  - [Build \& Export](#build--export)
  - [References](#references)
  - [Earth](#earth)

---

## Stack Overview

| Tech          | Desc                                       |
| ------------- | ------------------------------------------ |
| Next.js + MDX | static site generation                     |
| Decap         | CMS at `/admin` for visual editing         |
| Git           | as the content store (no DB)               |
| Github Auth   | Auth for CMS (via token or OAuth)          |
| Vercel        | builds and serves the site on every push   |
| Cloudflare    | DNS only, not a proxy                      |

---

## Development

### Install dependencies

```bash
npm install
```

### Run dev server

```bash
npm run dev
```

Preview Site: [http://localhost:3000](http://localhost:3000)

### Run the tests

```bash
npm test
```

### Fill in bookshelf titles

Fetches missing titles and writes them into `content/bookshelf.yml` to commit:

```bash
npm run bookshelf
```

---

## Writing Posts

### Option 1: Use Decap CMS

1. Visit [http://localhost:3000/admin](http://localhost:3000/admin)
2. Log in with GitHub (OAuth or token)
3. Create/edit posts
4. Publish → Git commit → Vercel deploys

### Option 2: Manually edit or create `.mdx` files in `/content/posts`

## Deployment

A push to `master` triggers a Vercel build (`npm run build`, including its
`prebuild` and `postbuild` steps), and Vercel serves `out/`. Response headers are
set in `vercel.json`. `intervolz.com` and `www.intervolz.com` are DNS-only records
at Cloudflare pointing at Vercel.

The earlier Jenkins to NGINX path is retired; the `Jenkinsfile` and
`scripts/deploy_blog.sh` are left over from it and serve nothing.

---

## Build & Export

```bash
npm run build
```

Output is in `/out`.

---

## References

* [Next.js Docs](https://nextjs.org/docs)
* [MDX Docs](https://mdxjs.com/)
* [Decap CMS](https://decapcms.org/docs/)
* [Vercel Docs](https://vercel.com/docs)


## Earth

[NASA Image Links](https://visibleearth.nasa.gov/collection/1484/blue-marble)

