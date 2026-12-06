export const ARTICLE_TABS = ['articles', 'article-ai-explainer-video-tutorial', 'article-3d-animated-videos-ai-blender']
export const PRERENDERED_TABS = ['posts', 'packages', 'proof', 'media', 'ai-content', 'faq', ...ARTICLE_TABS]

const ARTICLE_PATHS = {
  articles: '/articles/',
  'article-ai-explainer-video-tutorial': '/articles/ai-explainer-video-tutorial',
  'article-3d-animated-videos-ai-blender': '/articles/3d-animated-videos-ai-blender',
}

export function tabFromPath(pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  const articleTab = Object.entries(ARTICLE_PATHS).find(([, route]) => route.replace(/\/+$/, '') === normalized)?.[0]
  if (articleTab) return articleTab
  const segment = normalized.split('/').pop()
  return PRERENDERED_TABS.includes(segment) ? segment : 'posts'
}

export function pathFromTab(tab) {
  if (ARTICLE_PATHS[tab]) return ARTICLE_PATHS[tab]
  if (tab === 'posts') return '/'
  return tab === 'ai-content' || tab === 'faq' ? `/${tab}` : `/${tab}/`
}

export const PAGE_META = {
  posts: {
    title: 'ileri 𖣂 | AI Content Creator on X',
    description: 'AI and tech clips, tool breakdowns, explainers, news reactions, threads and campaigns for AI startups. Work with ileri (@0xileri), creator on X.',
  },
  packages: {
    title: 'AI Content Packages | ileri 𖣂',
    description: "AI content and X campaign packages for AI projects, scoped around your project's budget.",
  },
  proof: {
    title: 'AI Content Examples and Campaign Work | ileri 𖣂',
    description: 'See public AI content, X campaign work and project posts by ileri (@0xileri).',
  },
  media: {
    title: 'AI Videos and Clips | ileri 𖣂',
    description: 'AI clips, tool breakdowns, explainers and other video work by ileri (@0xileri) on X.',
  },
  'ai-content': {
    title: 'AI Content for Startups | ileri 𖣂',
    description: 'AI clips, tool breakdowns, explainers, news reactions, threads and X campaigns for AI startups. Made by ileri (@0xileri), an AI content creator on X.',
  },
  faq: {
    title: 'AI Content Creator FAQ | ileri 𖣂',
    description: 'Answers for AI startup founders about working with ileri (@0xileri), AI content on X, campaign scope, timing and budget.',
  },
  articles: {
    title: 'Articles on AI Video and Tools | ileri 𖣂',
    description: 'Full tutorials by ileri (@0xileri) on making AI explainer videos and 3D animated videos with AI and Blender.',
  },
  'article-ai-explainer-video-tutorial': {
    title: "How to Make a 60-Second AI Explainer Video | ileri",
    description: 'A step-by-step tutorial for making a clean 60-second AI explainer video for any project.',
  },
  'article-3d-animated-videos-ai-blender': {
    title: 'How I Make 3D Animated Videos With AI and Blender | ileri',
    description: 'A practical walkthrough of making short 3D animated videos with AI-written Blender Python scripts, without a GPU.',
  },
}

export function updatePageMeta(tab) {
  const meta = PAGE_META[tab] || PAGE_META.posts
  const canonical = `https://ileri.lol${pathFromTab(tab)}`
  document.title = meta.title
  const set = (selector, attribute, value) => {
    const element = document.querySelector(selector)
    if (element) element.setAttribute(attribute, value)
  }
  set('meta[name="description"]', 'content', meta.description)
  set('link[rel="canonical"]', 'href', canonical)
  set('meta[property="og:url"]', 'content', canonical)
  set('meta[property="og:title"]', 'content', meta.title)
  set('meta[property="og:description"]', 'content', meta.description)
  set('meta[name="twitter:title"]', 'content', meta.title)
  set('meta[name="twitter:description"]', 'content', meta.description)
}
