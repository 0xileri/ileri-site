import { useEffect, useRef, useState } from 'react'
import { useReveal, ReceiptsTrack } from './motion.jsx'
import {
  X_URL, DM_URL, TG_URL, AI_EXAMPLE_VIDEO_URL, AVATAR, AVATAR_SM, BANNER, BANNER_SM, services, packages, oneOff, steps,
  featured, builds, wins, receipts, roles, contacts, profile, whoToFollow, article, videos, projects, highlights, MUSIC,
} from './data.js'
import * as I from './icons.jsx'
import Background from './Background.jsx'
import XEmbed from './XEmbed.jsx'
import { postIdFrom, mediaThumb, getPost } from './posts-lib.js'
import { useTheme, useMusic, THEME_LABELS, prefersReducedMotion, saveData } from './hooks.js'
import { GUIDE_TABS, pathFromTab, tabFromPath, updatePageMeta } from './routes.js'
import { recentArticles, faqEntries } from './seo-content.js'
import { articles } from './articles.js'
import { guides, guideLinks } from './guides.js'

const ext = { target: '_blank', rel: 'noopener noreferrer' }

// Real post date from the post ID (snowflake), so dates are never made up.
const dateFromUrl = (url) => {
  const m = url && url.match(/status\/(\d+)/)
  if (!m) return null
  const ms = Number(BigInt(m[1]) >> 22n) + 1288834974657
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const NAV = [
  { id: 'top', label: 'Home', Icon: I.Home },
  { id: 'services', label: 'Services', Icon: I.Bolt },
  { id: 'packages', label: 'Packages', Icon: I.Tag },
  { id: 'proof', label: 'Proof', Icon: I.Trophy },
  { id: 'how', label: 'How it works', Icon: I.Steps },
  { id: 'contact', label: 'Contact', Icon: I.Mail },
]
// Sections that live behind "Show more" on the Posts tab.
const HIDDEN = ['services', 'how', 'shipped', 'more-videos']
const TABS = [
  { id: 'posts', label: 'Posts' },
  { id: 'ai-content', label: 'AI content' },
  { id: 'packages', label: 'Packages' },
  { id: 'proof', label: 'Proof' },
  { id: 'media', label: 'Media' },
]

// Render @handles in real post text as links.
function Linkify({ text }) {
  return text.split('\n\n').map((para, i) => (
    <p key={i}>
      {para.split(/(@\w+)/g).map((part, j) => (part.startsWith('@')
        ? <a key={j} className="mention" href={`https://x.com/${part.slice(1)}`} {...ext}>{part}</a>
        : part))}
    </p>
  ))
}

function Avatar({ size = 40, src = AVATAR_SM, letter }) {
  if (letter) return <span className="avatar avatar-letter" style={{ width: size, height: size, fontSize: size * 0.42 }}>{letter}</span>
  return <img className="avatar" src={src} alt="" width={size} height={size} style={{ width: size, height: size }} loading="lazy" decoding="async" />
}

/* Hover cards (desktop only, CSS gated on hover-capable pointers) */
function projectInfo(name) {
  const p = projects.find((x) => x.name === name || name.startsWith(x.name))
  const results = wins.filter((w) => w.name === name || w.name.startsWith(name) || (p && w.name.startsWith(p.name)))
  const role = roles.find((r) => r.name === name)
  return { name: p ? p.name : name, handle: p && p.handle, logo: p && p.logo, results, role }
}

function Hover({ name, children }) {
  const info = projectInfo(name)
  const href = info.handle ? `https://x.com/${info.handle}` : (info.results[0] && info.results[0].href)
  return (
    <span className="hov">
      {children}
      <span className="hc" role="tooltip">
        <span className="hc-top">
          {info.logo ? <img className="avatar" src={info.logo} alt="" width="48" height="48" loading="lazy" /> : <Avatar size={48} letter={info.name[0]} />}
          {href && <a className="btn btn-light btn-sm" href={href} {...ext}>{info.handle ? 'View on X' : 'View post'}</a>}
        </span>
        <strong>{info.name}</strong>
        {info.handle && <span className="dim">@{info.handle}</span>}
        <span className="hc-lines">
          {info.role && <span>Current role: {info.role.role}</span>}
          {info.results.map((r) => <span key={r.name + r.result}>{r.result} <span className="dim">· {dateFromUrl(r.href)}</span></span>)}
          {!info.role && !info.results.length && <span className="dim">Worked with ileri</span>}
        </span>
      </span>
    </span>
  )
}

function ProfileHover({ children }) {
  return (
    <span className="hov">
      {children}
      <span className="hc" role="tooltip">
        <span className="hc-top">
          <img className="avatar" src={AVATAR_SM} alt="" width="56" height="56" loading="lazy" />
          <a className="btn btn-accent btn-sm" href={DM_URL} {...ext}>DM me</a>
        </span>
        <strong>{profile.name}</strong>
        <span className="dim">{profile.handle}</span>
        <span className="hc-bio">{profile.bio}</span>
        <span className="hc-follow"><span><strong>{profile.following}</strong> <span className="dim">Following</span></span><span><strong>{profile.followers}</strong> <span className="dim">Followers</span></span></span>
      </span>
    </span>
  )
}

function Actions({ counts }) {
  const [liked, setLiked] = useState(false)
  const [reposted, setReposted] = useState(false)
  const [copied, setCopied] = useState(false)
  const share = () => {
    navigator.clipboard?.writeText('https://ileri.lol').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    }).catch(() => {})
  }
  const c = counts || {}
  const lbl = (n, word, rest) => (n ? `${n} ${word}. ${rest}` : rest)
  return (
    <div className="actions">
      <a className="act act-reply" href={DM_URL} {...ext} aria-label={lbl(c.replies, 'replies', 'Reply with a DM')}><I.Reply size={18} />{counts && <span aria-hidden="true">{c.replies}</span>}</a>
      <button className={`act act-repost${reposted ? ' on' : ''}`} onClick={() => setReposted(!reposted)} aria-pressed={reposted} aria-label={lbl(c.reposts, 'reposts', 'Repost')}>
        <I.Repost size={18} />{counts && <span aria-hidden="true">{c.reposts}</span>}{reposted && <span className="act-note">nice</span>}
      </button>
      <button className={`act act-like${liked ? ' on' : ''}`} onClick={() => setLiked(!liked)} aria-pressed={liked} aria-label={lbl(c.likes, 'likes', 'Like')}>
        <span className="heart"><I.Heart size={18} filled={liked} /></span>{counts && <span aria-hidden="true">{c.likes}</span>}{liked && <span className="act-note">ty ❤️</span>}
      </button>
      {counts
        ? <span className="act act-views" role="img" aria-label={`${c.views} views`}><I.Views size={18} /><span aria-hidden="true">{c.views}</span></span>
        : <span className="act act-views" aria-hidden="true"><I.Views size={18} /></span>}
      <button className="act act-share" onClick={share} aria-label="Copy site link">
        <I.Share size={18} />{copied && <span className="act-note">copied</span>}
      </button>
    </div>
  )
}

function Post({ children, id, pinned, label, time, thread, threadEnd, compact, counts, dot }) {
  return (
    <article className={`post reveal${thread ? ' in-thread' : ''}${threadEnd ? ' thread-end' : ''}${compact ? ' compact' : ''}`} id={id}>
      {pinned && <p className="post-ctx"><I.Pin /> Pinned</p>}
      {label && !pinned && <p className="post-ctx">{label}</p>}
      <div className="post-row">
        <div className="post-gutter">
          {dot && <span className="receipt-dot" aria-hidden="true" />}
          <Avatar />
          {thread && !threadEnd && <span className="thread-line" />}
        </div>
        <div className="post-main">
          <header className="post-head">
            <ProfileHover><strong>{profile.name}</strong></ProfileHover>
            <span className="dim">{profile.handle}</span>
            {time && <><span className="dim">·</span><span className="dim">{time}</span></>}
          </header>
          <div className="post-body">{children}</div>
          <Actions counts={counts} />
        </div>
      </div>
    </article>
  )
}

function Pinned() {
  return (
    <Post id="offer" pinned>
      <p>I'm an AI content creator on X with 11K followers.</p>
      <p>I make AI and tech clips, tool breakdowns, explainers, news reactions and threads. I also run content campaigns that put AI projects and startups in front of an audience on X.</p>
      <p>I'm also a builder. I've built and shipped projects through several hackathons, including LEAPSY's $3,000 OKX hackathon win. The Proof section also lists 1st place in the LaunchMyNFT creator campaign. I can use, test and build with AI tools, not just talk about them.</p>
      <p>For AI startup founders and marketing leads who need clear content for a product, launch or campaign.</p>
      <div className="btn-row">
        <a className="btn btn-accent" href="/ai-content">AI content for startups</a>
        <a className="btn btn-outline" href={X_URL} {...ext}>Follow on X</a>
        <a className="btn btn-outline" href={TG_URL} {...ext}><I.Send size={16} /> Telegram</a>
      </div>
    </Post>
  )
}

function RecentArticles() {
  return (
    <section id="recent-articles" aria-label="Recent articles">
      <Post label="Recent articles">
        <h2 className="post-title">Recent articles</h2>
        <p><a className="inline-link" href="/articles/">Browse all articles</a></p>
        <div className="recent-articles">
          {recentArticles.map((article) => {
            const [year, month, day] = article.date.split('-').map(Number)
            const displayDate = new Intl.DateTimeFormat('en-US', {
              month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
            }).format(Date.UTC(year, month - 1, day))
            return (
              <div className="recent-article" key={article.url}>
                <h3><a className="inline-link" href={article.url}>{article.title}</a></h3>
                <p>{article.description}</p>
                <time className="dim" dateTime={article.date}>{displayDate}</time>
              </div>
            )
          })}
        </div>
      </Post>
    </section>
  )
}

function GuideLinks() {
  return (
    <Post label="Guides">
      <details className="guide-links-toggle">
        <summary><span className="guide-toggle-heading">Guides for AI startups on X</span></summary>
        <ul>{guideLinks.map((guide) => <li key={guide.path}><a className="inline-link" href={guide.path}>{guide.title}</a> — {guide.description}</li>)}</ul>
      </details>
    </Post>
  )
}

function GuidePage({ guide }) {
  return (
    <article className="full-article">
      <Post label="Guide">
        <h1 className="post-title">{guide.title}</h1>
        <p>{guide.directAnswer}</p>
        <p><time dateTime="2026-12-06">Updated Dec 2026</time></p>
        <div className="article-copy" dangerouslySetInnerHTML={{ __html: guide.bodyHtml }} />
        <section aria-label="Related pages">
          <h2>Related pages</h2>
          <ul>
            <li><a className="inline-link" href="/articles/ai-explainer-video-tutorial">60-second AI explainer video tutorial</a></li>
            <li><a className="inline-link" href="/articles/3d-animated-videos-ai-blender">AI and Blender video article</a></li>
            <li><a className="inline-link" href="/ai-content">AI content for startups</a></li>
          </ul>
        </section>
        <section aria-label="Frequently asked questions">
          <h2>Frequently asked questions</h2>
          {guide.faqs.map(({ question, answer }) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
        </section>
      </Post>
      <GuideLinks />
    </article>
  )
}

function ArticlesIndex() {
  const displayDate = (value) => new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
  return (
    <Post label="Articles">
      <h1 className="post-title">Articles</h1>
      <div className="recent-articles">
        {articles.map((article) => (
          <div className="recent-article" key={article.path}>
            <h2><a className="inline-link" href={article.path}>{article.title}</a></h2>
            <p>{article.description}</p>
            <time className="dim" dateTime={article.date}>{displayDate(article.date)}</time>
          </div>
        ))}
      </div>
    </Post>
  )
}

function ArticlePage({ article }) {
  const displayDate = new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${article.date}T00:00:00Z`))
  return (
    <article className="full-article">
      <Post label="Article">
        <h1 className="post-title">{article.title}</h1>
        <p>By ileri (@0xileri) · <time dateTime={article.date}>{displayDate}</time></p>
        <p><a className="inline-link" href={article.url} {...ext}>Original post on X <I.Ext /></a></p>
        <div className="article-copy" dangerouslySetInnerHTML={{ __html: article.html }} />
        <p className="article-contact">Want this made for your AI product? <a className="inline-link" href="https://x.com/0xileri" {...ext}>DM me</a></p>
      </Post>
    </article>
  )
}

function AIContentDetails() {
  return (
    <section id="ai-content-details" aria-label="AI content service">
      <Post label="What I do">
        <h2 className="post-title">What I do</h2>
        <p>I make AI and tech clips, AI tool breakdowns, explainer videos, AI news reactions and threads for X.</p>
        <p>I also plan and run content campaigns that put AI projects and startups in front of an audience on X.</p>
      </Post>
      <Post label="Who it's for">
        <h2 className="post-title">Who it's for</h2>
        <p>AI startup founders and marketing leads who want to explain a product clearly, support a launch or reach people who follow AI on X.</p>
      </Post>
      <Post label="How it works">
        <h2 className="post-title">How it works</h2>
        <p>Tell me what you're building, who you want to reach, your timing and your budget. We agree on the format and scope first. I make the content or coordinate the campaign, then share links to the published work.</p>
      </Post>
      <Post label="What you get">
        <h2 className="post-title">What you get</h2>
        <p>A plan for the project, finished clips or posts in my own voice, and campaign coordination when that's part of the brief.</p>
        <p>Packages are shaped around the project's budget.</p>
        <a className="inline-link" href={AI_EXAMPLE_VIDEO_URL} {...ext}>Watch an example video on X <I.Ext /></a>
      </Post>
    </section>
  )
}

function AIContentServicePage() {
  return (
    <>
      <Post label="AI content for startups">
        <h2 className="post-title">AI content for projects that want to reach people on X.</h2>
        <p>I'm ileri (@0xileri), an AI content creator on X with 11K followers. I make clips, tool breakdowns, explainers, news reactions and threads, and run content campaigns for AI projects and startups.</p>
        <p>I'm also a builder. I've built and shipped projects through several hackathons, including LEAPSY's $3,000 OKX hackathon win. My Proof section also lists 1st place in the LaunchMyNFT creator campaign. I can use, test and build with AI tools, not just talk about them.</p>
        <a className="inline-link" href={AI_EXAMPLE_VIDEO_URL} {...ext}>Watch an example video on X <I.Ext /></a>
      </Post>
      <AIContentDetails />
      <Post label="Start a conversation">
        <p>Tell me what you're building and what you want the content to do. We'll work out a scope that fits the project and its budget.</p>
        <div className="btn-row">
          <a className="btn btn-accent" href={X_URL} {...ext}>Message me on X</a>
          <a className="btn btn-outline" href={TG_URL} {...ext}><I.Send size={16} /> Telegram</a>
        </div>
      </Post>
      <RecentArticles />
    </>
  )
}

function FAQPage() {
  return (
    <>
      <Post label="Frequently asked questions">
        <h1 className="post-title">AI content for startups on X: FAQ</h1>
        <p>Answers about working with ileri (@0xileri) on AI content and campaigns for X.</p>
      </Post>
      <section aria-label="Frequently asked questions">
        {faqEntries.map(({ question, answer }) => (
          <Post key={question}>
            <h2 className="post-title">{question}</h2>
            <p>{answer}</p>
          </Post>
        ))}
      </section>
      <Post label="Get in touch">
        <p>Have a project in mind? Share what you're building, your timing and budget.</p>
        <div className="btn-row">
          <a className="btn btn-accent" href={X_URL} {...ext}>Message me on X</a>
          <a className="btn btn-outline" href={TG_URL} {...ext}><I.Send size={16} /> Telegram</a>
        </div>
      </Post>
      <GuideLinks />
    </>
  )
}

/* Autoplay video: muted, looped, plays only while on screen. Reduced motion or data saver shows the poster. */
function AutoVideo({ v }) {
  const ref = useRef(null)
  const [still] = useState(() => prefersReducedMotion() || saveData())
  const [src, setSrc] = useState(null)
  useEffect(() => {
    const el = ref.current
    if (!el || still || !('IntersectionObserver' in window)) return
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSrc(v.src); near.disconnect() } }, { rootMargin: '300px' })
    const vis = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !document.hidden) el.play?.().catch(() => {})
      else el.pause?.()
    }, { threshold: 0.4 })
    const onHide = () => { if (document.hidden) el.pause() }
    near.observe(el); vis.observe(el)
    document.addEventListener('visibilitychange', onHide)
    return () => { near.disconnect(); vis.disconnect(); document.removeEventListener('visibilitychange', onHide) }
  }, [still, v.src])
  return (
    <a className="media video-media" href={v.href} {...ext} aria-label={`${v.label} by ileri. Watch the full video on X`} style={{ aspectRatio: `${v.w} / ${v.h}` }}>
      {still
        ? <img src={v.poster} alt="" width={v.w} height={v.h} loading="lazy" decoding="async" />
        : <video ref={ref} src={src || undefined} poster={v.poster} muted loop playsInline preload="none" width={v.w} height={v.h} aria-hidden="true" />}
      <span className="vid-chip"><I.Muted /> 0:12 clip</span>
      <span className="vid-cta"><I.Play size={14} /> Watch full video on X</span>
    </a>
  )
}

function VideoPost({ v, pinnedLabel }) {
  return (
    <Post id={`video-${v.id}`} label={pinnedLabel || 'AI video'} time={dateFromUrl(v.href)} counts={v.counts}>
      <Linkify text={v.text} />
      <AutoVideo v={v} />
    </Post>
  )
}

function ArticlePost() {
  const p = getPost(postIdFrom(article.href))
  return (
    <Post id="ai-video" label="Article" time={(p && p.created) || dateFromUrl(article.href)}>
      <p>wrote down exactly how I make my AI videos, start to finish. if you're new to it, start here 👇</p>
      <XEmbed id={postIdFrom(article.href)} href={article.href} />
    </Post>
  )
}

function ServicesThread() {
  return (
    <section id="services" aria-label="Services">
      <Post thread label="Thread">
        <p>What I do for your project. Four things, pick one or stack them into one campaign 🧵</p>
      </Post>
      {services.map((s, i) => (
        <Post key={s.n} thread threadEnd={i === services.length - 1}>
          <p className="post-title">{i + 1}/ {s.title}</p>
          <p>{s.body}</p>
          <ul className="chips">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          {s.link && <a className="inline-link" href={s.link.href} {...ext}>{s.link.label} <I.Ext /></a>}
        </Post>
      ))}
    </section>
  )
}

function Poll() {
  const [pick, setPick] = useState(null)
  const chosen = packages.find((p) => p.name === pick)
  return (
    <div className="poll">
      {packages.map((p) => (
        <button key={p.name} className={`poll-opt${pick === p.name ? ' picked' : ''}${pick && pick !== p.name ? ' faded' : ''}`} onClick={() => setPick(p.name)} aria-pressed={pick === p.name}>
          <span className="poll-fill" style={{ width: pick === p.name ? '100%' : '0%' }} />
          <span className="poll-label">{p.name}</span>
          {pick === p.name && <I.Check />}
        </button>
      ))}
      <p className="dim poll-foot" aria-live="polite">
        {chosen
          ? <>Good pick. <a href={DM_URL} {...ext}>DM me about {chosen.name}</a> and we'll get going.</>
          : 'Tap one. No one sees your vote, it just helps you decide.'}
      </p>
    </div>
  )
}

function PackagesBlock() {
  return (
    <section id="packages" aria-label="Packages">
      <Post label="Packages">
        <p>Packages are shaped around your project's budget. Which scope fits what you're building?</p>
        <Poll />
      </Post>
      {packages.map((p) => (
        <Post key={p.name}>
          <div className={`card plan${p.featured ? ' plan-featured' : ''}`}>
            <div className="plan-top">
              <span className="plan-name">{p.name}</span>
              <span className="plan-price">Shaped around your project's budget</span>
            </div>
            <ul className="checks">{p.items.map((it) => <li key={it}><I.Check /> {it}</li>)}</ul>
            <a className={`btn ${p.featured ? 'btn-accent' : 'btn-outline'} btn-block`} href={DM_URL} {...ext}>Ask about {p.name}</a>
          </div>
        </Post>
      ))}
      <Post>
        <p>Just need a single post or a video? That works too.</p>
        <div className="card table">
          {oneOff.map((o) => <div key={o.item}><span>{o.item}</span><strong>Ask about scope</strong></div>)}
        </div>
      </Post>
    </section>
  )
}

function HowThread() {
  return (
    <section id="how" aria-label="How it works">
      <Post thread label="Thread">
        <p>How working with me goes. Pitch, plan, launch 👇</p>
      </Post>
      {steps.map((s, i) => (
        <Post key={s.n} thread threadEnd={i === steps.length - 1}>
          <p className="post-title">{i + 1}/ {s.title}</p>
          <p>{s.body}</p>
        </Post>
      ))}
    </section>
  )
}

// Spotify's iframe API, loaded once and shared. A plain embed cannot be
// started or advanced from our code: it is cross-origin, so a controller is
// the only way to call play() and loadUri() ourselves.
let spotifyApi = null
function loadSpotifyApi() {
  if (spotifyApi) return spotifyApi
  spotifyApi = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve
    const el = document.createElement('script')
    el.src = 'https://open.spotify.com/embed/iframe-api/v1'
    el.async = true
    el.onerror = reject
    document.head.appendChild(el)
  }).catch(() => null)
  return spotifyApi
}

const QUEUE = (Array.isArray(MUSIC) ? MUSIC : []).filter((t) => t && t.id)

// The player is mounted only while the dock is open, so hiding it is also how
// you stop the sound - the stop mechanism WCAG 1.4.2 asks for when audio
// starts on its own.
//
// On autoplay: no page may start audio before the visitor has interacted with
// it. Chrome, Safari and Firefox all refuse and an embed cannot opt out. So
// nothing Spotify-related is fetched on load - the dock shows a plain label -
// and the first pointerdown, keydown or touch builds the player and starts
// it. Chrome's activation is sticky, so creating the controller after the
// gesture still plays, which keeps ~700KB of third-party payload off the page
// for everyone who never interacts.
//
// Each track runs to the end of its 30s preview, then the next is loaded and
// played; the queue wraps at the end.
function MusicDock({ on, toggle }) {
  const host = useRef(null)
  const ctrl = useRef(null)
  const at = useRef(0)
  const moving = useRef(false)
  const wanted = useRef(false)
  const going = useRef(false)
  const [built, setBuilt] = useState(false)
  const [fallback, setFallback] = useState(false)
  const first = QUEUE[0]

  // Build the player once the page has gone quiet. It has to exist *before*
  // the visitor interacts: Spotify's audio needs the transient activation
  // window, which is a few seconds wide, so loading the API and only then
  // calling play() loses the race whenever the network is not warm. Waiting
  // for idle keeps it off the critical path.
  useEffect(() => {
    if (!on || !QUEUE.length) return
    let dead = false
    let idle = 0
    const uri = (i) => `spotify:track:${QUEUE[i].id}`

    const build = () => loadSpotifyApi().then((api) => {
      if (dead) return
      if (!api || !host.current) { setFallback(true); return }
      api.createController(host.current, { uri: uri(0), width: '100%', height: 152 }, (c) => {
        if (dead) { try { c.destroy() } catch { /* already gone */ } return }
        ctrl.current = c
        setBuilt(true)
        // If they already interacted while this was loading, start now.
        c.addListener('ready', () => { if (wanted.current) { try { c.play() } catch { /* blocked */ } } })
        c.addListener('playback_update', (e) => {
          const { position, duration } = e.data || {}
          if (position > 0) going.current = true
          // Updates land about a second apart, so catch the end a little
          // early. `moving` stops the next few re-triggering the same skip.
          if (!duration || moving.current || position < duration - 1500) return
          moving.current = true
          at.current = (at.current + 1) % QUEUE.length
          try { c.loadUri(uri(at.current)); c.play() } catch { /* blocked */ }
          setTimeout(() => { moving.current = false }, 3000)
        })
      })
    })

    if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(build, { timeout: 2500 })
    else idle = setTimeout(build, 1200)

    return () => {
      dead = true
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle); else clearTimeout(idle)
      try { ctrl.current?.destroy() } catch { /* already gone */ }
      ctrl.current = null
    }
  }, [on])

  // Start on the first gesture, synchronously inside the handler - that is
  // what keeps the activation valid. Scroll is deliberately absent: browsers
  // do not count it as activation.
  useEffect(() => {
    if (!on) return
    const evs = ['pointerdown', 'keydown', 'touchend']
    const go = () => {
      wanted.current = true
      // Someone who clicks in the first second or two gets here before the
      // player exists. Rather than lose that, keep listening and try again on
      // their next interaction - but stop the moment sound is actually
      // playing, so we never restart a track they paused on purpose.
      if (going.current) { evs.forEach((e) => window.removeEventListener(e, go)); return }
      try { ctrl.current?.play() } catch { /* blocked */ }
    }
    evs.forEach((e) => window.addEventListener(e, go, { passive: true }))
    return () => evs.forEach((e) => window.removeEventListener(e, go))
  }, [on])

  if (!on || !first) return null
  return (
    <aside className="music" aria-label="Music player">
      <button className="music-hide" onClick={toggle} aria-label="Hide music"><I.Close size={16} /></button>
      {!built && !fallback && (
        <div className="music-cue" aria-hidden="true">
          <I.Music size={20} />
          <span className="music-cue-text">
            <strong>{first.title}</strong>
            <span className="dim">{first.artist} · {QUEUE.length} tracks</span>
          </span>
        </div>
      )}
      <div ref={host} className="music-host" hidden={!built} />
      {fallback && (
        <iframe
          title="Music player"
          src={`https://open.spotify.com/embed/track/${first.id}?utm_source=generator`}
          width="100%" height="152" style={{ border: 0 }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      )}
    </aside>
  )
}

function LogoChip({ p, plain }) {
  const chip = (
    <span className={`logo${p.logo ? '' : ' logo-word'}`} tabIndex={plain ? -1 : 0} aria-hidden={plain || undefined}>
      {p.logo && <img src={p.logo} alt="" width="28" height="28" loading="lazy" />}
      <span>{p.name}</span>
    </span>
  )
  // The duplicate track is decorative: no hover card, nothing focusable.
  return plain ? chip : <Hover name={p.name}>{chip}</Hover>
}

function LogoRow() {
  return (
    <div className="logos" aria-label="Projects I've worked with">
      <div className="logo-track">
        {projects.map((p) => <LogoChip key={p.name} p={p} />)}
      </div>
      <div className="logo-track" aria-hidden="true">
        {projects.map((p) => <LogoChip key={`dup-${p.name}`} p={p} plain />)}
      </div>
    </div>
  )
}

function HighlightsBlock() {
  return (
    <section id="highlights" aria-label="Highlights">
      <Post label="Highlights">
        <p>The posts that travelled furthest. Live numbers from X, not screenshots.</p>
      </Post>
      {highlights.map((h) => {
        const href = `https://x.com/0xileri/status/${h.id}`
        return (
          <Post key={h.id} time={dateFromUrl(href)}>
            <p>{h.note}</p>
            <XEmbed id={h.id} href={href} />
          </Post>
        )
      })}
    </section>
  )
}

function ProofBlock({ full }) {
  const [more, setMore] = useState(full)
  const extraReceipts = receipts.filter((r) => !featured.some((f) => f.name === r.name))
  const rest = wins.filter((w) => !receipts.some((r) => r.name === w.name) && !featured.some((f) => f.name === w.name || w.name.startsWith(f.name)))
  return (
    <section id="proof" aria-label="Proof">
      <Post label="Receipts">
        <p>The receipts. Wins from open campaigns and hackathons, judged against everyone else who entered. Each one links to the public post.</p>
        <p className="post-title logos-title">Projects I've worked with</p>
        <LogoRow />
      </Post>
      <ReceiptsTrack>
        {featured.map((f) => (
          <Post key={f.name} time={dateFromUrl(f.href)} dot>
            <p><Hover name={f.name}><strong>{f.name}</strong></Hover>: {f.body}</p>
            <XEmbed id={postIdFrom(f.href)} href={f.href} badge={f.badge} />
          </Post>
        ))}
        {full && more && extraReceipts.map((r) => (
          <Post key={r.name} time={dateFromUrl(r.href)} dot>
            <p><Hover name={r.name}><strong>{r.name}</strong></Hover>: {r.label}</p>
            <XEmbed id={postIdFrom(r.href)} href={r.href} badge={r.label} />
          </Post>
        ))}
        {full && more && rest.map((w) => (
          <Post key={w.name} compact time={dateFromUrl(w.href)} dot>
            <p><Hover name={w.name}><strong>{w.name}</strong></Hover>: {w.result} <span className="badge badge-dim">{w.type}</span></p>
            <a className="inline-link" href={w.href} {...ext}>View the original post <I.Ext /></a>
          </Post>
        ))}
      </ReceiptsTrack>
      {full && (
        <button className="show-more" onClick={() => setMore(!more)} aria-expanded={more}>
          {more ? 'Show fewer posts' : `Show ${extraReceipts.length + rest.length} more wins`}
        </button>
      )}
    </section>
  )
}

function ShippedBlock() {
  return (
    <section id="shipped" aria-label="Shipped projects">
      <Post label="Builds">
        <p>Projects I built and shipped myself. Click through to check them.</p>
      </Post>
      {builds.map((b) => (
        <Post key={b.name} time={dateFromUrl(b.href)}>
          <p>{b.tag}</p>
          <a className="card quote" href={b.href} {...ext}>
            <div className="quote-head">
              <Avatar size={20} letter={b.name[0]} />
              <strong>{b.name}</strong>
            </div>
            <p>{b.body}</p>
            <span className="inline-link">{b.cta} <I.Ext /></span>
          </a>
        </Post>
      ))}
      <Post>
        <p>Current roles:</p>
        <ul className="roles">{roles.map((r) => <li key={r.name}><Hover name={r.name}><strong>{r.name}</strong></Hover><span className="dim">{r.role}</span></li>)}</ul>
      </Post>
    </section>
  )
}

/* X style compose box. No backend: it opens a prefilled X DM, or copies the text and opens Telegram. */
const IDEAS = ['AI tool breakdown', 'Explainer video', 'AI news reaction', 'X content campaign']
function Compose() {
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const max = 500
  const msg = () => (text.trim() ? `Hey ileri, found you on ileri.lol.\n\n${text.trim()}` : 'Hey ileri, found you on ileri.lol. I want to talk about my project.')
  const add = (idea) => setText((t) => (t.includes(idea) ? t : `${t}${t && !t.endsWith(' ') ? ' ' : ''}Interested in: ${idea}.`))
  const toTelegram = () => {
    navigator.clipboard?.writeText(msg()).then(() => setNote('Message copied. Paste it in Telegram.')).catch(() => {})
    window.open(TG_URL, '_blank', 'noopener')
  }
  const left = max - text.length
  return (
    <div className="compose" id="compose">
      <Avatar size={40} />
      <div className="compose-main">
        <label htmlFor="compose-text" className="sr-only">What's your project?</label>
        <textarea id="compose-text" rows={3} maxLength={max} placeholder="What's your project?" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="compose-ideas">{IDEAS.map((i) => <button key={i} type="button" onClick={() => add(i)}>+ {i}</button>)}</div>
        <div className="compose-bar">
          <span className={`compose-count${left < 40 ? ' warn' : ''}`} aria-live="polite">{left < 100 ? left : ''}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={toTelegram}><I.Send size={14} /> Telegram</button>
          <a className="btn btn-accent btn-sm" href={`${DM_URL}&text=${encodeURIComponent(msg())}`} {...ext}>Post to DM</a>
        </div>
        {note && <p className="dim compose-note" role="status">{note}</p>}
      </div>
    </div>
  )
}

function ContactBlock() {
  return (
    <section id="contact" aria-label="Contact">
      <Post label="Contact">
        <p>Building an AI product? Tell me what you're launching and who you want to reach on X. I'll tell you straight if I can help.</p>
      </Post>
      <Compose />
      <div className="contacts-wrap">
        <div className="card contacts">
          {contacts.map((c) => (
            <a key={c.label} href={c.href} {...(c.href.startsWith('http') ? ext : {})} className={c.primary ? 'primary' : ''}>
              <span className="dim">{c.label}</span><strong>{c.value}</strong>
            </a>
          ))}
        </div>
      </div>
      <p className="end">You're all caught up ✨</p>
    </section>
  )
}

function MediaGrid() {
  return (
    <section id="media" className="media-grid" aria-label="Media">
      {videos.map((v) => (
        <a key={v.id} href={v.href} {...ext} className="tile tile-video">
          <img src={v.thumb} alt={`${v.label} by ileri, video still`} width="320" height={Math.round(320 * v.h / v.w)} loading="lazy" decoding="async" />
          <span className="play" aria-hidden="true"><I.Play size={22} /></span>
          <span>{v.label}</span>
        </a>
      ))}
      {receipts.map((r) => {
        const id = postIdFrom(r.href)
        const thumb = mediaThumb(getPost(id))
        return (
          <a key={r.name} href={r.href} {...ext} className={`tile${thumb?.video ? ' tile-video' : ''}${thumb ? '' : ' tile-text'}`}>
            {thumb
              ? <img src={thumb.src} width={thumb.w} height={thumb.h} alt={`${r.name} ${r.label}`} loading="lazy" decoding="async" />
              : <span className="tile-fallback">{r.name}</span>}
            {thumb?.video && <span className="play" aria-hidden="true"><I.Play size={22} /></span>}
            <span>{r.name} · {r.label}</span>
          </a>
        )
      })}
    </section>
  )
}

function ProfileHeader({ tab, setTab }) {
  const refs = useRef([])
  const ProfileNameTag = GUIDE_TABS.includes(tab) ? 'p' : 'h1'
  const onKey = (e, i) => {
    let n = null
    if (e.key === 'ArrowRight') n = (i + 1) % TABS.length
    if (e.key === 'ArrowLeft') n = (i - 1 + TABS.length) % TABS.length
    if (e.key === 'Home') n = 0
    if (e.key === 'End') n = TABS.length - 1
    if (n === null) return
    e.preventDefault()
    setTab(TABS[n].id)
    refs.current[n]?.focus()
  }
  return (
    <div className="profile" id="top">
      <div className="banner">
        <img src={BANNER} srcSet={`${BANNER_SM} 640w, ${BANNER} 1200w`} sizes="(max-width: 700px) 100vw, 600px" alt="ileri's X banner" width="1200" height="400" fetchpriority="high" />
      </div>
      <div className="profile-inner">
        <div className="profile-row">
          <img className="profile-avatar" src={AVATAR} alt="ileri's profile picture" width="134" height="134" />
          <div className="profile-btns">
            <a className="btn btn-icon btn-outline" href={TG_URL} {...ext} aria-label="Message on Telegram" title="Telegram"><I.Send size={18} /></a>
            <a className="btn btn-outline" href={X_URL} {...ext}>Follow</a>
            <a className="btn btn-accent" href={DM_URL} {...ext}>DM me</a>
          </div>
        </div>
        <ProfileNameTag className={GUIDE_TABS.includes(tab) ? 'profile-name' : undefined}>{profile.name}</ProfileNameTag>
        <p className="profile-tagline">AI content creator on X</p>
        <p className="dim">{profile.handle}</p>
        <p className="bio">{profile.bio}</p>
        <p className="meta dim">
          <span><I.Link /> <a href="https://ileri.lol">{profile.site}</a></span>
          <span><I.Calendar /> DMs open</span>
        </p>
        <p className="follow-row">
          <a href={X_URL} {...ext}><strong>{profile.following}</strong> <span className="dim">Following</span></a>
          <a href={X_URL} {...ext}><strong>{profile.followers}</strong> <span className="dim">Followers</span></a>
        </p>
      </div>
      <div className="tabs" role="tablist" aria-label="Profile sections">
        {TABS.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el }} id={`tab-${t.id}`} role="tab" aria-selected={tab === t.id} aria-controls="feed-panel" tabIndex={tab === t.id ? 0 : -1} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)} onKeyDown={(e) => onKey(e, i)}>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Ticker() {
  const items = wins
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (prefersReducedMotion() || paused) return
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 3200)
    return () => clearInterval(t)
  }, [paused, items.length])
  const shown = [0, 1, 2].map((k) => items[(i + k) % items.length])
  return (
    <div className="ticker" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {shown.map((w, k) => (
        <a className="trend" key={`${w.name}-${i}-${k}`} href={w.href} {...ext} style={{ animationDelay: `${k * 60}ms` }}>
          <span className="dim">{k === 0 ? 'Trending in Wins' : `${w.type} · Trending`}</span>
          <strong>{w.name}</strong>
          <span className="dim">{w.result} · {dateFromUrl(w.href)}</span>
        </a>
      ))}
    </div>
  )
}

function Display({ theme, setTheme, themes }) {
  return (
    <div className="box">
      <h2 id="display-h">Display</h2>
      <div className="display" role="radiogroup" aria-labelledby="display-h">
        {themes.map((t) => (
          <button key={t} role="radio" aria-checked={theme === t} className={`display-opt display-${t}${theme === t ? ' on' : ''}`} onClick={() => setTheme(t)}>
            <span className="display-dot" aria-hidden="true" />{THEME_LABELS[t]}
          </button>
        ))}
      </div>
    </div>
  )
}

function Sidebar({ go, themeCtl }) {
  return (
    <aside className="right" aria-label="Sidebar">
      <div className="right-inner">
        <a className="search" href="#proof" onClick={(e) => { e.preventDefault(); go('proof', 'proof') }}><I.Search /> <span>Search the receipts</span></a>
        <div className="box">
          <h2>What's happening</h2>
          <Ticker />
          {roles.map((r) => (
            <div className="trend" key={r.name}>
              <span className="dim">Current role</span>
              <strong>{r.name}</strong>
              <span className="dim">{r.role}</span>
            </div>
          ))}
          <button className="show-more box-more" onClick={() => go('proof', 'proof')}>Show all wins</button>
        </div>
        <Display {...themeCtl} />
        <div className="box">
          <h2>Who to follow</h2>
          {whoToFollow.map((w) => (
            <a className="wtf" key={w.handle} href={w.href} {...ext}>
              <Avatar size={40} src={w.avatar} letter={w.letter} />
              <span className="wtf-text"><strong>{w.name}</strong><span className="dim">{w.handle}</span></span>
              <span className="btn btn-light btn-sm">{w.cta}</span>
            </a>
          ))}
        </div>
        <p className="legal dim">© 2026 ILERI · ileri's personal site, styled like a timeline. Not affiliated with any social network.</p>
      </div>
    </aside>
  )
}

export default function App({ initialTab = 'posts' }) {
  const [tab, setTab] = useState(initialTab)
  const [scrolled, setScrolled] = useState(false)
  const [fab, setFab] = useState(false)
  const [active, setActive] = useState('top')
  const [expanded, setExpanded] = useState(false)
  const themeCtl = useTheme()
  const music = useMusic()
  const hasMusic = QUEUE.length > 0
  const [toTop, setToTop] = useState(false)
  useReveal('.feed', '.reveal')

  useEffect(() => {
    updatePageMeta(tab)
  }, [tab])

  useEffect(() => {
    const onPopState = () => setTab(tabFromPath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      setToTop(y > 1400)
      // X style: hide the floating button while scrolling down, bring it back on scroll up
      if (Math.abs(y - last) > 8) {
        const nearEnd = y + window.innerHeight > document.documentElement.scrollHeight - 700
        setFab(y < last && y > 600 && !nearEnd)
        last = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id, nextTab = 'posts') => {
    if (nextTab === 'posts' && HIDDEN.includes(id)) setExpanded(true)
    if (pathFromTab(nextTab) !== window.location.pathname) history.pushState({}, '', pathFromTab(nextTab))
    setTab(nextTab)
    setActive(id)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    }))
  }
  const changeTab = (t) => {
    if (pathFromTab(t) !== window.location.pathname) history.pushState({}, '', pathFromTab(t))
    setTab(t)
    const el = document.querySelector('.tabs')
    if (el && window.scrollY > el.offsetTop) window.scrollTo({ top: el.offsetTop - 53 })
  }
  const [lead, ...moreVideos] = videos

  return (
    <div className="shell">
      <Background />
      <a href="#main" className="skip">Skip to content</a>

      <nav className="rail" aria-label="Main">
        <a href="#top" className="rail-logo" onClick={(e) => { e.preventDefault(); go('top') }}>ILERI<span>.</span></a>
        {NAV.map(({ id, label, Icon }) => (
          <a key={id} href={`#${id}`} className={`rail-item${active === id ? ' active' : ''}`} aria-current={active === id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); go(id) }}>
            <Icon size={26} /><span>{label}</span>
          </a>
        ))}
        <button className="rail-item rail-theme" onClick={themeCtl.cycle} aria-label={`Theme: ${THEME_LABELS[themeCtl.theme]}. Switch theme`}>
          <I.Theme size={26} /><span>{THEME_LABELS[themeCtl.theme]}</span>
        </button>
        {hasMusic && (
          <button className={`rail-item rail-music${music.on ? ' active' : ''}`} onClick={music.toggle} aria-pressed={music.on}>
            <I.Music size={26} /><span>{music.on ? 'Hide music' : 'Music'}</span>
          </button>
        )}
        <a className="btn btn-accent rail-post" href={DM_URL} {...ext} aria-label="DM me on X"><span>DM me</span><I.Quill size={24} /></a>
        <a className="rail-me" href={X_URL} {...ext} aria-label="ileri on X">
          <Avatar size={40} />
          <span><strong>{profile.name}</strong><span className="dim">{profile.handle}</span></span>
        </a>
      </nav>

      <main className="center" id="main">
        <header className={`top-bar${scrolled ? ' scrolled' : ''}`}>
          <a href="#top" className="mobile-avatar" aria-label="Back to top" onClick={(e) => { e.preventDefault(); go('top') }}><Avatar size={32} /></a>
          <div>
            <strong>{profile.name}</strong>
            <span className="dim">AI clips, explainers and campaigns</span>
          </div>
          {hasMusic && (
            <button className={`top-music${music.on ? ' active' : ''}`} onClick={music.toggle} aria-pressed={music.on} aria-label={music.on ? 'Hide music' : 'Play music'}><I.Music size={20} /></button>
          )}
          <button className="top-theme" onClick={themeCtl.cycle} aria-label={`Theme: ${THEME_LABELS[themeCtl.theme]}. Switch theme`}><I.Theme size={20} /></button>
        </header>

        <ProfileHeader tab={tab} setTab={changeTab} />

        <div className="feed" id="feed-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={-1}>
          {tab === 'posts' && <>
            <Pinned />
            <AIContentDetails />
            <RecentArticles />
            <GuideLinks />
            <VideoPost v={lead} />
            <HighlightsBlock />
            <ProofBlock />
            <PackagesBlock />
            {expanded ? <>
              <ServicesThread />
              <section id="more-videos" aria-label="More AI videos">{moreVideos.map((v) => <VideoPost key={v.id} v={v} />)}</section>
              <ArticlePost />
              <HowThread />
              <ShippedBlock />
            </> : (
              <button className="show-more show-more-big" onClick={() => setExpanded(true)} aria-expanded={false}>
                Show more posts <span className="dim">services, more AI videos, the AI video article, how it works, builds</span>
              </button>
            )}
            <ContactBlock />
          </>}
          {tab === 'ai-content' && <AIContentServicePage />}
          {tab === 'faq' && <FAQPage />}
          {tab === 'articles' && <ArticlesIndex />}
          {articles.some((article) => article.tab === tab) && <ArticlePage article={articles.find((article) => article.tab === tab)} />}
          {guides.some((guide) => guide.tab === tab) && <GuidePage guide={guides.find((guide) => guide.tab === tab)} />}
          {tab === 'packages' && <><PackagesBlock /><ServicesThread /><HowThread /><ContactBlock /></>}
          {tab === 'proof' && <><ProofBlock full /><ShippedBlock /><ContactBlock /></>}
          {tab === 'media' && <>{videos.map((v) => <VideoPost key={v.id} v={v} />)}<ArticlePost /><MediaGrid /></>}
        </div>
      </main>

      <Sidebar go={go} themeCtl={themeCtl} />

      <button className={`to-top${toTop ? ' on' : ''}`} onClick={() => go('top')} aria-label="Back to top" tabIndex={toTop ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 4l7 7-1.4 1.4L13 7.8V20h-2V7.8l-4.6 4.6L5 11z"/></svg>
      </button>
      <MusicDock on={music.on} toggle={music.toggle} />
      <a className={`fab${fab ? '' : ' fab-hide'}`} href={DM_URL} {...ext} aria-label="DM me on X"><I.Quill size={24} /></a>
      <nav className="bottom-bar" aria-label="Mobile">
        {NAV.map(({ id, label, Icon }) => (
          <a key={id} href={`#${id}`} aria-label={label} aria-current={active === id ? 'true' : undefined} className={active === id ? 'active' : ''} onClick={(e) => { e.preventDefault(); go(id) }}>
            <Icon size={24} />
          </a>
        ))}
      </nav>
    </div>
  )
}
