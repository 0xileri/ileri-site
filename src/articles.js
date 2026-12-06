import { explainerMarkdown, blenderMarkdown } from './articles.generated.js'

function parseMarkdown(source) {
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, '').trim()
  const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
  const inline = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
  const blocks = []
  let paragraph = []
  let list = []
  let ordered = false
  const flushParagraph = () => {
    if (paragraph.length) blocks.push(`<p>${inline(paragraph.join(' '))}</p>`)
    paragraph = []
  }
  const flushList = () => {
    if (list.length) {
      const tag = ordered ? 'ol' : 'ul'
      blocks.push(`<${tag}>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</${tag}>`)
    }
    list = []
    ordered = false
  }

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) { flushParagraph(); flushList(); continue }
    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    if (heading) {
      flushParagraph(); flushList()
      const level = heading[1].length
      blocks.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      continue
    }
    if (/^(What you need|The shortcut:|Step \d+:|Tips:|Why this works$)/.test(line)) {
      flushParagraph(); flushList()
      blocks.push(`<h2>${inline(line)}</h2>`)
      continue
    }
    const item = line.match(/^[-*]\s+(.+)$/)
    if (item) { flushParagraph(); list.push(item[1]); continue }
    const orderedItem = line.match(/^\d+\.\s+(.+)$/)
    if (orderedItem) {
      flushParagraph()
      if (list.length && !ordered) flushList()
      ordered = true
      list.push(orderedItem[1])
      continue
    }
    flushList()
    paragraph.push(line)
  }
  flushParagraph(); flushList()
  return blocks.join('\n')
}

export const articles = [
  {
    tab: 'article-ai-explainer-video-tutorial',
    path: '/articles/ai-explainer-video-tutorial',
    title: "How to make a 60-second AI explainer video that doesn't look like AI slop (full tutorial)",
    date: '2026-12-05',
    publishedAt: '2026-12-05T05:11:06.000Z',
    url: 'https://x.com/0xileri/status/2129081106880217235',
    description: 'A step-by-step tutorial for making a clean 60-second AI explainer video for any project.',
    html: parseMarkdown(explainerMarkdown).replace(/^<p>How to make a 60-second AI explainer video that doesn't look like AI slop \(full tutorial\)<\/p>\n?/, ''),
  },
  {
    tab: 'article-3d-animated-videos-ai-blender',
    path: '/articles/3d-animated-videos-ai-blender',
    title: 'How I Make 3D Animated Videos With AI and Blender (No GPU Needed)',
    date: '2026-12-03',
    publishedAt: '2026-12-03T15:23:26.000Z',
    url: 'https://x.com/0xileri/status/2128510427634032702',
    description: 'Making short 3D animated videos by having AI write Blender Python scripts, no GPU needed.',
    html: parseMarkdown(blenderMarkdown),
  },
]
