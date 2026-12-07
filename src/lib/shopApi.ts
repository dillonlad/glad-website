import { useCallback, useEffect, useState } from 'react'

// Client for the read-only shop endpoints in glad-pharmacy-chatbot (routers/website/shop).
// Types mirror routers/website/shop/*/data_structures.py.

export type StockStatus = 'IN_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED'
export type ProductSort = 'name' | 'price_asc' | 'price_desc' | 'newest'

export interface ProductSummary {
  id: number
  name: string
  slug: string
  /** Decimal strings, VAT included. "0.00" means the price wasn't set: show "Price in store". */
  price: string
  discounted_price: string | null
  discount_percent: string | null
  stock: StockStatus
  pharmacy_only: boolean
  max_per_order: number | null
  image_url: string | null
}

export interface ProductPage {
  items: ProductSummary[]
  page: number
  page_size: number
  total: number
  total_pages: number
}

export interface ProductDetail extends ProductSummary {
  description: string | null
  barcode: string | null
  pipcode: string | null
  images: { url: string; alt_text: string | null }[]
  categories: { name: string; slug: string; parent_slug: string | null }[]
  tags: { name: string; slug: string }[]
}

export interface Subcategory {
  name: string
  slug: string
  product_count: number
}

export interface Department extends Subcategory {
  children: Subcategory[]
}

export interface CategoryDetail extends Subcategory {
  description: string | null
  parent: { name: string; slug: string } | null
  children: Subcategory[]
}

export interface ProductQuery {
  category?: string
  tag?: string
  name?: string
  barcode?: string
  pipcode?: string
  initial?: string
  sort?: ProductSort
  page?: number
  page_size?: number
}

export const MAX_PAGE_SIZE = 30

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
const API_KEY = import.meta.env.VITE_WEBSITE_API_KEY

export class ShopApiError extends Error {
  readonly status: number | null
  constructor(message: string, status: number | null) {
    super(message)
    this.status = status
  }
}

// Responses are cached for the session, so going back is instant.
const cache = new Map<string, unknown>()

function buildUrl(path: string, params: object = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const qs = search.toString()
  return `${API_URL}/website/shop${path}${qs ? `?${qs}` : ''}`
}

/** GETs `${VITE_API_URL}/website/shop${path}`. Throws ShopApiError (status 404 for a missing product). */
export async function getShop<T>(path: string, params?: object, signal?: AbortSignal): Promise<T> {
  if (!API_URL || !API_KEY) throw new ShopApiError('The shop is not configured (VITE_API_URL / VITE_WEBSITE_API_KEY).', null)
  const url = buildUrl(path, params)
  if (cache.has(url)) return cache.get(url) as T
  let res: Response
  try {
    res = await fetch(url, { headers: { 'x-access-key': API_KEY }, signal })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ShopApiError('We couldn’t reach the shop. Check your connection and try again.', null)
  }
  if (!res.ok) throw new ShopApiError(`GET ${path} failed: ${res.status}`, res.status)
  const data = (await res.json()) as T
  cache.set(url, data)
  return data
}

export interface QueryState<T> {
  data: T | undefined
  error: ShopApiError | undefined
  loading: boolean
  retry: () => void
}

/** Fetches on mount and whenever `key` changes. Pass `null` as the path to skip. */
export function useShopQuery<T>(path: string | null, params?: object): QueryState<T> {
  const key = path === null ? null : buildUrl(path, params)
  const [state, setState] = useState<{ key: string | null; data?: T; error?: ShopApiError }>({ key: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (path === null || key === null) return
    const controller = new AbortController()
    getShop<T>(path, params, controller.signal).then(
      (data) => setState({ key, data }),
      (error: Error) => {
        if (error.name !== 'AbortError')
          setState({ key, error: error instanceof ShopApiError ? error : new ShopApiError(error.message, null) })
      },
    )
    return () => controller.abort()
    // `key` covers path and params; `attempt` re-runs after a failure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const current = state.key === key
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: key !== null && !current,
    retry,
  }
}

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

/** "£4.99", or null when the price wasn't set (0.00). */
export function formatGbp(value: string | null): string | null {
  if (value === null) return null
  const n = Number(value)
  return n > 0 ? gbp.format(n) : null
}

/** What a search box string is: a barcode (8–14 digits), a PIP code (1–7 digits) or words in a name. */
export function classifySearch(raw: string): Pick<ProductQuery, 'name' | 'barcode' | 'pipcode'> {
  const q = raw.trim()
  const digits = q.replace(/\s+/g, '')
  if (/^\d{8,14}$/.test(digits)) return { barcode: digits }
  if (/^\d{1,7}$/.test(digits)) return { pipcode: digits }
  return q ? { name: q.slice(0, 100) } : {}
}

/** Supplier names arrive in capitals ("GAVISCON LIQUID PEPPERMINT 150ML"); make them readable. */
export function displayName(name: string): string {
  if (name !== name.toUpperCase()) return name
  return name
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(\d+)(Ml|Mg|Gm|G|Kg|Cm|Mm|S|Tab|Caps?|Ct|X)\b/g, (_m, n: string, u: string) => n + u.toLowerCase())
    .replace(/\b(Spf|Nhs|Uv|Bp|Hc|Pmp|Fsa|Otc|Ag|Mps)\b/g, (m) => m.toUpperCase())
}
