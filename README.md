# Zax Labs

Next.js (App Router) site for Zax Labs. Two static pages: `/` and `/contact`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

Needs Node 20.9 or newer.

- `app/` — layout, pages, styles, bundled fallback fonts and favicons
- `components/` — nav, hero title, WebGL carousel, CRT field, decode titles, contact form
- `lib/` — carousel projects and shaders
- `public/videos/` — hero, carousel and card videos

PP Neue Machina and SF Mono load only from the visitor's own machine (`local()`), because their licenses
don't allow web hosting. Everyone else gets Inter Tight and JetBrains Mono (SIL OFL).
