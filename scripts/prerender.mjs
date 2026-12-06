import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PAGE_META, pathFromTab } from '../src/routes.js'
import { faqEntries, recentArticles } from '../src/seo-content.js'
import { articles } from '../src/articles.js'
import { guides } from '../src/guides.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const dist = path.join(root, 'dist')
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8')
const serverEntry = pathToFileURL(path.join(root, '.prerender', 'entry-server.js')).href
const { render } = await import(serverEntry)

const pages = [
  { tab: 'posts', route: '' },
  { tab: 'packages', route: 'packages' },
  { tab: 'proof', route: 'proof' },
  { tab: 'media', route: 'media' },
  { tab: 'ai-content', route: 'ai-content' },
  { tab: 'faq', route: 'faq' },
  { tab: 'articles', route: 'articles' },
  ...articles.map((article) => ({ tab: article.tab, route: article.path.slice(1) })),
  ...guides.map((guide) => ({ tab: guide.tab, route: guide.path.slice(1) })),
]

const person = {
  '@type': 'Person',
  '@id': 'https://ileri.lol/#ileri',
  name: 'ileri 𖣂',
  alternateName: ['ileri', '@0xileri'],
  url: 'https://ileri.lol/',
  sameAs: ['https://x.com/0xileri'],
  jobTitle: 'AI content creator',
  description: 'AI content creator and builder on X. Makes AI and tech clips, AI tool breakdowns, explainers, news reactions, threads and campaigns for AI projects and startups; also builds and ships projects using AI tools.',
  knowsAbout: ['AI content creation', 'AI tools', 'AI and tech video explainers', 'AI product testing and demos', 'building with AI tools', 'AI startup content campaigns'],
  award: [
    { '@type': 'Award', name: '$3,000 OKX hackathon win for LEAPSY' },
    { '@type': 'Award', name: '1st place in the LaunchMyNFT creator campaign' },
  ],
}

const professionalService = {
  '@type': 'ProfessionalService',
  '@id': 'https://ileri.lol/ai-content#service',
  name: 'AI content by ileri',
  url: 'https://ileri.lol/ai-content',
  description: 'AI and tech clips, tool breakdowns, explainers, news reactions, threads and content campaigns for AI projects and startups on X. Packages are shaped around the project budget.',
  provider: { '@id': person['@id'] },
  serviceType: ['AI content creation', 'X content campaigns'],
}

const articleSchemas = recentArticles.map((article) => ({
  '@type': 'Article',
  headline: article.title,
  description: article.description,
  datePublished: article.date,
  author: { '@id': person['@id'] },
  publisher: { '@id': person['@id'] },
  url: `https://ileri.lol${article.url}`,
  sameAs: [article.sourceUrl],
  mainEntityOfPage: `https://ileri.lol${article.url}`,
}))

function schemasFor(tab) {
  if (tab === 'faq') return [{
    '@context': 'https://schema.org',
    '@graph': [person, {
      '@type': 'FAQPage',
      mainEntity: faqEntries.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    }],
  }]

  if (tab === 'posts') return [{
    '@context': 'https://schema.org',
    '@graph': [person, professionalService, ...articleSchemas],
  }]

  if (tab === 'ai-content') return [{
    '@context': 'https://schema.org',
    '@graph': [person, professionalService],
  }]

  const article = articles.find((item) => item.tab === tab)
  if (article) return [{
    '@context': 'https://schema.org',
    '@graph': [person, {
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      datePublished: article.publishedAt,
      author: { '@id': person['@id'] },
      publisher: { '@id': person['@id'] },
      url: `https://ileri.lol${article.path}`,
      sameAs: [article.url],
      mainEntityOfPage: `https://ileri.lol${article.path}`,
    }],
  }]

  const guide = guides.find((item) => item.tab === tab)
  if (guide) return [{
    '@context': 'https://schema.org',
    '@graph': [person, {
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: '2026-12-06',
      dateModified: '2026-12-06',
      author: { '@type': 'Person', name: 'ileri', alternateName: '@0xileri', url: 'https://ileri.lol' },
      url: `https://ileri.lol${guide.path}`,
      mainEntityOfPage: `https://ileri.lol${guide.path}`,
    }, {
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map(({ question, answer }) => ({
        '@type': 'Question', name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    }],
  }]

  return []
}

for (const { tab, route } of pages) {
  const canonical = `https://ileri.lol${pathFromTab(tab)}`
  const meta = PAGE_META[tab]
  let html = template.replace('<div id="root"></div>', `<div id="root">${render(tab)}</div>`)
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)
  html = html.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${meta.description}" />`)
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`)
  html = html.replace(/(<meta property="og:url" content=")[^"]*("\s*\/?>)/, `$1${canonical}$2`)
  html = html.replace(/(<meta property="og:title" content=")[^"]*("\s*\/?>)/, `$1${meta.title}$2`)
  html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*("\s*\/?>)/, `$1${meta.description}$2`)
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*("\s*\/?>)/, `$1${meta.title}$2`)
  html = html.replace(/(<meta name="twitter:description" content=")[^"]*("\s*\/?>)/, `$1${meta.description}$2`)
  const jsonLd = schemasFor(tab)
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
    .join('\n    ')
  if (jsonLd) html = html.replace('</head>', `    ${jsonLd}\n  </head>`)
  const output = route ? path.join(dist, route, 'index.html') : path.join(dist, 'index.html')
  await fs.mkdir(path.dirname(output), { recursive: true })
  await fs.writeFile(output, html)
  console.log(`Prerendered /${route ? `${route}/` : ''}`)
}

await fs.rm(path.join(root, '.prerender'), { recursive: true, force: true })
