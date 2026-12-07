import { AlertTriangle, ArrowRight, ArrowUpRight, CirclePlus, Phone } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import Markdown, { type Components } from 'react-markdown'
import { Link, useParams } from 'react-router-dom'
import { blogPath, postBySlug, posts, splitCallouts, type Post, type Segment } from '../data/blog'
import { branches } from '../data/site'
import { openStatus, useUkClock } from '../lib/hours'
import { useDialogs } from './askContext'
import { Breadcrumb, NotFound } from './ServicePages'

const INDEX_DESCRIPTION =
  'Plain-English health advice from the pharmacists at Glad Pharmacy in Lowdham and Calverton, and when to come and see us.'

/** Sets the tab title and, when given, the meta description; puts the previous description back on leave. */
function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = `${title} · Glad Pharmacy`
    if (description === undefined) return
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const created = !meta
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.append(meta)
    }
    const previous = meta.content
    meta.content = description
    return () => {
      if (created) meta.remove()
      else meta.content = previous
    }
  }, [title, description])
}

function MdLink({ href = '', children }: { href?: string; children?: ReactNode }) {
  // Root-relative links stay in the app, so /#contact scrolls via the ScrollManager.
  if (/^\/(?!\/)/.test(href)) return <Link to={href}>{children}</Link>
  if (/^https?:\/\//i.test(href))
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
        <ArrowUpRight className="post-ext" aria-hidden="true" size={16} strokeWidth={2.25} />
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    )
  return <a href={href}>{children}</a>
}

/** react-markdown passes a `node` prop to custom components; keep it off the DOM. */
function withoutNode<T extends { node?: unknown }>(props: T): Omit<T, 'node'> {
  const rest = { ...props }
  delete rest.node
  return rest
}

const mdComponents: Components = {
  h1: (props) => <h2 {...withoutNode(props)} />,
  a: ({ href, children }) => <MdLink href={href}>{children}</MdLink>,
  blockquote: (props) => <blockquote className="post-quote" {...withoutNode(props)} />,
}

/** Level of the last heading in a Markdown segment (h1 counts as h2, since the page title is the h1). */
function lastHeadingLevel(text: string) {
  let level = 0
  let inFence = false
  for (const line of text.split('\n')) {
    if (/^ {0,3}(```|~~~)/.test(line)) inFence = !inFence
    const m = inFence ? null : /^ {0,3}(#{1,6})\s/.exec(line)
    if (m) level = Math.max(2, m[1].length)
  }
  return level
}

function Callout({ segment, id, level }: { segment: Extract<Segment, { kind: 'tip' | 'urgent' }>; id: string; level: number }) {
  const Heading = `h${Math.min(level, 4)}` as 'h2' | 'h3' | 'h4'
  const urgent = segment.kind === 'urgent'
  const title = segment.title || (urgent ? 'When to get help' : 'Pharmacist’s tip')
  return (
    <aside className={`post-callout ${urgent ? 'svc-alert post-urgent' : 'post-tip'}`} aria-labelledby={id}>
      <Heading id={id} className="post-callout-title">
        {urgent ? <AlertTriangle aria-hidden="true" size={22} /> : <CirclePlus aria-hidden="true" size={22} />}
        {title}
      </Heading>
      <div className="post-callout-body">
        <Markdown components={mdComponents}>{segment.text}</Markdown>
      </div>
    </aside>
  )
}

function ArticleBody({ post }: { post: Post }) {
  const segments = splitCallouts(post.body)
  let level = 0
  return (
    <div className="post-prose">
      {segments.map((s, i) => {
        if (s.kind === 'markdown') {
          level = lastHeadingLevel(s.text) || level
          return (
            <Markdown key={i} components={mdComponents}>
              {s.text}
            </Markdown>
          )
        }
        return <Callout key={i} segment={s} id={`callout-${i}`} level={level ? level + 1 : 2} />
      })}
    </div>
  )
}

function AdvicePanel() {
  const { openAsk } = useDialogs()
  const now = useUkClock()
  return (
    <aside className="post-advice" aria-labelledby="advice-title">
      <div className="post-advice-copy">
        <h2 id="advice-title" className="post-advice-title">
          Need some advice?
        </h2>
        <p>Ask your pharmacist, not the internet. Send us a question, or call either branch and talk to us.</p>
        <button type="button" className="btn btn-blue" onClick={openAsk}>
          Ask your pharmacist
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
      <ul className="svc-branches post-advice-branches">
        {branches.map((b) => {
          const st = openStatus(b.hours, now)
          return (
            <li key={b.id}>
              <p className="svc-branch-name">{b.shortName}</p>
              <p className={`svc-branch-status ${st.open ? 'is-open' : ''}`}>{st.label}</p>
              <a className="svc-branch-call" href={b.phoneHref}>
                <Phone aria-hidden="true" size={18} />
                <span className="visually-hidden">Call {b.shortName} on </span>
                {b.phoneDisplay}
              </a>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

function PostMeta({ post, showAuthor = false }: { post: Post; showAuthor?: boolean }) {
  return (
    <>
      <span className="post-tag">
        <span className="visually-hidden">Topic: </span>
        {post.tag}
      </span>
      {showAuthor && (
        <>
          <span>{post.author}</span>
          {/* Hidden on narrow screens, where the date group wraps under the author anyway. */}
          <span className="post-meta-sep" aria-hidden="true">
            ·
          </span>
        </>
      )}
      {/* Kept on one line so a wrap never leaves a dangling separator. */}
      <span className="post-meta-group">
        <time dateTime={post.date}>{post.dateLabel}</time>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </span>
    </>
  )
}

export function BlogPost() {
  const { slug } = useParams()
  const post = postBySlug(slug)
  usePageMeta(post?.title ?? 'Page not found', post?.description)
  if (!post) return <NotFound />

  const others = posts.filter((p) => p.slug !== post.slug)

  return (
    <article className="post">
      <header className="svc-hero">
        <div className="wrap post-wrap">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Health advice', to: '/blog' }, { label: post.title }]} />
          <div className="svc-hero-copy">
            <h1 className="svc-title post-title">{post.title}</h1>
            <p className="svc-lede">{post.description}</p>
            <p className="post-meta post-byline">
              <PostMeta post={post} showAuthor />
            </p>
          </div>
        </div>
      </header>

      <div className="wrap post-wrap post-body">
        <ArticleBody post={post} />
        <AdvicePanel />
      </div>

      {others.length > 0 && (
        <nav className="svc-more" aria-labelledby="more-title">
          <div className="wrap">
            <h2 id="more-title" className="svc-more-title">
              More health advice
            </h2>
            <ul className="svc-more-list">
              {others.slice(0, 6).map((p) => (
                <li key={p.slug}>
                  <Link to={blogPath(p.slug)}>
                    <span className="svc-more-name">{p.title}</span>
                    <ArrowRight aria-hidden="true" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </article>
  )
}

export function BlogIndex() {
  usePageMeta('Health advice', INDEX_DESCRIPTION)
  const { openAsk } = useDialogs()
  return (
    <div className="blog">
      <header className="svc-hero">
        <div className="wrap">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Health advice' }]} />
          <div className="svc-hero-copy">
            <h1 className="svc-title">Health advice</h1>
            <p className="svc-lede">
              Plain-English advice from our pharmacy team in Lowdham and Calverton: how to look after yourself at home,
              and when to come and see us.
            </p>
          </div>
        </div>
      </header>

      <div className="wrap blog-body">
        {posts.length > 0 ? (
          <ul className="blog-list">
            {posts.map((p) => (
              <li key={p.slug} className="blog-card">
                <h2 className="blog-card-title">
                  <Link className="blog-card-link" to={blogPath(p.slug)}>
                    {p.title}
                    <ArrowRight aria-hidden="true" size={20} />
                  </Link>
                </h2>
                <p className="blog-card-desc">{p.description}</p>
                <p className="post-meta blog-card-meta">
                  <PostMeta post={p} />
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="blog-empty">
            <h2 className="blog-empty-title">Our first articles are on their way</h2>
            <p>Until then, our pharmacists are happy to answer your questions in person, by phone or online.</p>
            <div className="blog-empty-actions">
              <button type="button" className="btn btn-blue" onClick={openAsk}>
                Ask your pharmacist
              </button>
              <Link className="blog-empty-link" to="/services">
                See our services
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
