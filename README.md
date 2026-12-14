# Zax Labs

Next.js (App Router) site for Zax Labs. Static pages:

- `/` default landing page (social, search, everything else)
- `/business` for brands
- `/freelance` Zach as a freelance motion designer (experiments, no case study)
- `/case-study` the full PerceptView case study (copy in `app/case-study/page.tsx`, media in `public/case-study/`)
- `/contact`
- `/work` every project and experiment
- `/projects/<name>` one page per project: film, brief, process material, credits (same URLs as zaxlabs.com)

The three landing pages share one layout (`components/Landing.tsx`); only the hero and the case study change.
Below the hero each runs: clients → reel → work → case study → lab experiments → about.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

Needs Node 20.9 or newer.

- `app/` — layout, pages, styles and favicons
- `components/` — nav, hero title, WebGL carousel, brand hex field, decode titles, contact form
- `content/` — work, experiments, case studies and project pages (see below)
- `lib/` — content loader, shared card frame, carousel shaders, fixed copy (deliverables, reel)
- `public/videos/` — hero, carousel and card videos
- `public/projects/` — project page stills, storyboards and style frames

Type is Geist and Geist Mono (SIL OFL, from the `geist` package), self-hosted through next/font so
every visitor sees the same fonts. PP Neue Machina and SF Mono aren't licensed for web hosting.

## Adding work, experiments and case studies

Each item is one JSON file. Copy the folder's `_template.json`, rename it, fill it in, and put its video in
`public/videos/`. The new item shows up in its section on the next build (or straight away in `npm run dev`).

| Folder | Shows in | Fields |
| --- | --- | --- |
| `content/work/` | the carousel | `title`, `client`, `type` (`Client` or `Concept`), `roles`, `video` (a loop) or `poster` (a still, held 5 s), `date` |
| `content/experiments/` | the lab, on every landing page | `title`, `summary` (optional), `video`, `date` |
| `content/projects/` | `/projects/<file name>` and `/work` | `label`, `title`, `client`, `roles`, `film` (Vimeo id and aspect), `poster`, `brief`, `made`, `feature`, `films`, `sections` (images, clips or phone), `credits`, `next`, `order` |
| `content/case-studies/` | case study, on `/` and `/business` only | `client`, `stat`, `headline`, `summary`, `video`, `project` and `year` (optional, for the facts row), `href` (optional), `date` |

A work card or experiment links to the project page with the same file name, when there is one. Every section
lists items newest first by `date` (`YYYY-MM-DD`); `/work` lists projects by `order`. Files starting with `_` are ignored. A missing
field or a malformed date stops the build with a message naming the file.

The demo reel (a Vimeo id, its poster, title and note) lives in `REEL` in `lib/projects.ts`.

## Contact form

The form on `/contact` sends through [Web3Forms](https://web3forms.com): no backend or DNS needed.

1. Enter the inbox that should receive inquiries on web3forms.com; the access key arrives by email.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WEB3FORMS_KEY`.
3. On Vercel, add the same variable under Settings → Environment Variables, then redeploy.

To send inquiries somewhere else, make a key for the new inbox and swap the variable. Without a key the
form validates but says it isn't set up yet.
