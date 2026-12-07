// Health advice articles: Markdown files in src/content/blog/<slug>.md, bundled at build time.
// Files whose name starts with "_" are drafts and are skipped.
//
// Frontmatter (plain strings, optionally in double quotes):
//   title, description (≤ ~160 chars), date (YYYY-MM-DD), author, tag
// Callouts are blockquotes whose first line is a marker:
//   > [!TIP] Optional title        → mint "Pharmacist's tip" box
//   > [!URGENT] When to get help   → amber urgent-help alert

export interface Post {
  slug: string
  title: string
  description: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  /** e.g. "7 December 2026". */
  dateLabel: string
  author: string
  tag: string
  /** Markdown body without the frontmatter. */
  body: string
  readingMinutes: number
}

export type Segment =
  | { kind: 'markdown'; text: string }
  | { kind: 'tip' | 'urgent'; title: string; text: string }

const DEFAULT_AUTHOR = 'The Glad Pharmacy team'
const REQUIRED = ['title', 'description', 'date', 'tag'] as const

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } | null {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text)
  if (!match) return null
  const data: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const sep = line.indexOf(':')
    if (sep < 1) continue
    const key = line.slice(0, sep).trim()
    let value = line.slice(sep + 1).trim()
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1).replace(/\\"/g, '"')
    data[key] = value
  }
  return { data, body: text.slice(match[0].length) }
}

function isValidDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso)
}

function readingMinutes(body: string) {
  const words = body
    .replace(/\[!(TIP|URGENT)\]/gi, ' ')
    .replace(/\]\([^)]*\)/g, ' ') // drop link targets, keep link text
    .replace(/[#>*_`[\]-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function toPost(path: string, raw: string): Post | null {
  const slug = path.split('/').pop()!.replace(/\.md$/, '')
  const parsed = parseFrontmatter(raw)
  const fail = (why: string) => {
    console.error(`[blog] Skipping ${path}: ${why}`)
    return null
  }
  if (!parsed) return fail('no frontmatter block (--- … ---) at the top of the file')
  const { data, body } = parsed
  const missing = REQUIRED.filter((k) => !data[k])
  if (missing.length) return fail(`missing ${missing.join(', ')} in the frontmatter`)
  if (!isValidDate(data.date)) return fail(`date "${data.date}" is not a real YYYY-MM-DD date`)
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return fail('file name should be lower-case words joined by hyphens')
  return {
    slug,
    title: data.title,
    description: data.description,
    date: data.date,
    dateLabel: dateFormat.format(new Date(`${data.date}T00:00:00Z`)),
    author: data.author || DEFAULT_AUTHOR,
    tag: data.tag,
    body,
    readingMinutes: readingMinutes(body),
  }
}

const files = import.meta.glob<string>('../content/blog/*.md', { query: '?raw', import: 'default', eager: true })

/** All published articles, newest first. */
export const posts: Post[] = Object.entries(files)
  .filter(([path]) => !path.split('/').pop()!.startsWith('_'))
  .map(([path, raw]) => toPost(path, raw))
  .filter((p): p is Post => p !== null)
  .sort((a, b) => (a.date === b.date ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date)))

export const postBySlug = (slug?: string) => posts.find((p) => p.slug === slug)
export const blogPath = (slug: string) => `/blog/${slug}`

const CALLOUT = /^ {0,3}>\s?\[!(TIP|URGENT)\][ \t]*(.*)$/i
const FENCE = /^ {0,3}(```|~~~)/

/** Splits a Markdown body into plain Markdown and [!TIP] / [!URGENT] callout segments. */
export function splitCallouts(body: string): Segment[] {
  const segments: Segment[] = []
  let buffer: string[] = []
  let inFence = false
  const lines = body.split('\n')
  const flush = () => {
    const text = buffer.join('\n')
    if (text.trim()) segments.push({ kind: 'markdown', text })
    buffer = []
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (FENCE.test(line)) inFence = !inFence
    const marker = inFence ? null : CALLOUT.exec(line)
    if (!marker) {
      buffer.push(line)
      continue
    }
    flush()
    const inner: string[] = []
    while (i + 1 < lines.length && /^ {0,3}>/.test(lines[i + 1])) {
      inner.push(lines[++i].replace(/^ {0,3}> ?/, ''))
    }
    segments.push({
      kind: marker[1].toUpperCase() === 'TIP' ? 'tip' : 'urgent',
      title: marker[2].trim(),
      text: inner.join('\n'),
    })
  }
  flush()
  return segments
}
