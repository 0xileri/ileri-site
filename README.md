# ileri.lol

Personal site for ileri ([@0xileri](https://x.com/0xileri)), an AI content creator on X. I make AI and tech clips, tool breakdowns, explainers, news reactions and threads, and run content campaigns for AI projects and startups.

The site is styled like a social timeline: a dark 3-column layout with a nav rail, a feed of posts from @0xileri and a sidebar, plus a bottom tab bar on mobile. It's ileri's own site and isn't affiliated with any social network.

Built with Vite + React. Fonts (Fraunces, Inter, JetBrains Mono, all SIL OFL 1.1), the favicon, `og.jpg` and the receipt screenshots are carried over from the previous version of the site.

## Run it locally

```bash
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # production build into dist/
npm start        # serves dist/ on $PORT (defaults to 3000)
```

## Edit the content

All copy, prices, wins and links live in `src/data.js`. Layout is in `src/App.jsx`, icons in `src/icons.jsx`, styles in `src/styles.css`. Post dates on wins come from the real post IDs, so they're never made up. Meta and Open Graph tags are in `index.html`.

## Deploy on Railway

1. In Railway, create a new service and pick **Deploy from GitHub repo**, then choose `0xileri/ileri-site`.
2. Railway detects Node with Nixpacks/Railpack. The defaults work:
   - **Build command:** `npm run build`
   - **Start command:** `npm start` (runs `server.mjs` on Railway's `$PORT`, serving the prerendered HTML routes with an SPA fallback)
3. Under **Settings > Networking**, generate a Railway domain to check it, then add the custom domain `ileri.lol` and point DNS at the target Railway gives you.

Node 18 or newer is required (`engines` in `package.json`).

## Prerendered pages

`npm run build` creates static HTML for `/`, `/packages/`, `/proof/`, `/media/` and `/ai-content` before deployment. The React app hydrates those pages in the browser, so the existing tabs and interactions continue to work while crawlers can read the page copy from the original HTML response. The site server maps these routes to their generated HTML files and keeps the existing fallback behavior for other extensionless paths.

## Previews

`preview-desktop.png` and `preview-mobile.png` are full-page screenshots of the build.
