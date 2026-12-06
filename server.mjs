// Tiny static server for the Vite build.
// - 301s www.ileri.lol to ileri.lol
// - long-caches hashed /assets, short-caches everything else, never caches index.html
// - serves real files (robots.txt, sitemap.xml, og.jpg...) as themselves; only unknown
//   routes without a file extension fall back to index.html; missing files 404
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import handler from 'serve-handler'
import compression from 'compression'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist')
const port = Number(process.env.PORT) || 3000
const CANONICAL = 'ileri.lol'
const compress = compression()

const config = {
  public: root,
  cleanUrls: false,
  directoryListing: false,
  etag: true,
  headers: [
    { source: '**', headers: [
      { key: 'Cache-Control', value: 'public, max-age=3600' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] },
    { source: 'assets/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: 'fonts/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    { source: '{video,bg,posts}/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    { source: 'index.html', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    { source: '**/*.html', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
  ],
}

const ROUTE_FILES = {
  '/': '/index.html',
  '/posts': '/index.html',
  '/packages': '/packages/index.html',
  '/proof': '/proof/index.html',
  '/media': '/media/index.html',
  '/ai-content': '/ai-content/index.html',
  '/faq': '/faq/index.html',
  '/articles': '/articles/index.html',
  '/articles/ai-explainer-video-tutorial': '/articles/ai-explainer-video-tutorial/index.html',
  '/articles/3d-animated-videos-ai-blender': '/articles/3d-animated-videos-ai-blender/index.html',
  '/guides/ai-demo-to-x-clips': '/guides/ai-demo-to-x-clips/index.html',
  '/guides/ai-tool-breakdowns': '/guides/ai-tool-breakdowns/index.html',
  '/guides/brand-voice-on-x': '/guides/brand-voice-on-x/index.html',
  '/compare/ai-content-tools-vs-creator': '/compare/ai-content-tools-vs-creator/index.html',
}

const server = http.createServer((req, res) => {
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase()
  if (host.startsWith('www.')) {
    res.writeHead(301, { Location: `https://${CANONICAL}${req.url}`, 'Cache-Control': 'public, max-age=86400' })
    return res.end()
  }
  const [rawPath, query] = (req.url || '/').split('?')
  const pathname = decodeURIComponent(rawPath)
  const route = pathname.replace(/\/+$/, '') || '/'
  if (ROUTE_FILES[route]) {
    req.url = `${ROUTE_FILES[route]}${query ? `?${query}` : ''}`
  } else if (path.extname(pathname)) {
    const file = path.join(root, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ''))
    if (!file.startsWith(root) || !fs.existsSync(file)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      return res.end('Not found')
    }
  } else {
    req.url = `/index.html${query ? `?${query}` : ''}`
  }
  compress(req, res, () => handler(req, res, config))
})

server.listen(port, '0.0.0.0', () => console.log(`ileri-site on :${port}`))
