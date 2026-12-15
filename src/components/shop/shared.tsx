import { ChevronLeft, ChevronRight, Plus, RotateCcw, ShieldCheck } from 'lucide-react'
import { type ReactNode, useCallback, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import type { ShopOutlet } from '../../lib/basket'
import { DEV_ALLOW_OUT_OF_STOCK, ECOMMERCE_ENABLED } from '../../lib/flags'
import {
  classifySearch,
  displayName,
  formatGbp,
  MAX_PAGE_SIZE,
  type ProductQuery,
  type ProductSort,
  type ProductSummary,
  type ShopApiError,
} from '../../lib/shopApi'

export const SORTS: { value: ProductSort; label: string }[] = [
  { value: 'name', label: 'Name, A to Z' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
  { value: 'newest', label: 'Newest first' },
]

/** Shop state lives in the URL, so sharing a link or going back keeps it. */
export function useShopParams() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const sort = (SORTS.find((s) => s.value === params.get('sort'))?.value ?? 'name') as ProductSort
  const page = Math.max(1, Number(params.get('page')) || 1)

  /** Changes some params; any change other than `page` itself goes back to page 1. */
  const update = useCallback(
    (patch: Record<string, string | number | null>, options?: { replace?: boolean }) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          if (!('page' in patch)) next.delete('page')
          if (next.get('page') === '1') next.delete('page')
          if (next.get('sort') === 'name') next.delete('sort')
          return next
        },
        { replace: options?.replace },
      )
    },
    [setParams],
  )

  const query: ProductQuery = {
    ...classifySearch(q),
    category: category || undefined,
    sort,
    page,
    page_size: MAX_PAGE_SIZE,
  }
  return { q, category, sort, page, query, update }
}

/** Product photo, or a quiet "no photo" tile when there isn't one or it fails to load. */
export function ProductImage({ product, className = '' }: { product: ProductSummary; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!product.image_url || failed)
    return (
      <span className={`shop-img shop-img-none ${className}`} aria-hidden="true">
        <span>No photo yet</span>
      </span>
    )
  return (
    <span className={`shop-img ${className}`}>
      <img src={product.image_url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </span>
  )
}

/** Green chamfered price tag. Shows the sale price over the struck normal price, or "Price in store". */
export function PriceTag({ product, size = 'md' }: { product: ProductSummary; size?: 'sm' | 'md' | 'lg' }) {
  const price = formatGbp(product.price)
  const sale = formatGbp(product.discounted_price)
  if (!price)
    return (
      <span className={`price-tag price-tag-${size} price-tag-none`}>
        <span className="price-tag-eyelet" aria-hidden="true" />
        Price in store
      </span>
    )
  return (
    <span className={`price-tag price-tag-${size}`}>
      <span className="price-tag-eyelet" aria-hidden="true" />
      {sale ? (
        <>
          <span className="price-tag-now">{sale}</span>
          <s className="price-tag-was">
            <span className="visually-hidden">was </span>
            {price}
          </s>
        </>
      ) : (
        <span className="price-tag-now">{price}</span>
      )}
    </span>
  )
}

const STOCK_TEXT = { IN_STOCK: 'In stock', OUT_OF_STOCK: 'Out of stock', DISCONTINUED: 'No longer sold' } as const

export function StockNote({ product }: { product: ProductSummary }) {
  return <span className={`stock-note stock-${product.stock.toLowerCase().replace(/_/g, '-')}`}>{STOCK_TEXT[product.stock]}</span>
}

export function PharmacyBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="p-badge" title="A pharmacy medicine: our pharmacist checks your order before it is sent">
      <ShieldCheck aria-hidden="true" size={16} strokeWidth={2.25} />
      {compact ? 'Pharmacy medicine' : 'Pharmacy medicine · pharmacist checks your order'}
    </span>
  )
}

/** Unit price a basket line uses: the sale price when there is one. 0 when the price isn't set. */
function unitPrice(product: ProductSummary) {
  const sale = Number(product.discounted_price)
  return sale > 0 ? sale : Number(product.price) || 0
}

/**
 * "Add to basket", or a disabled button saying why not: out of stock, priced in store only,
 * or online ordering switched off (VITE_ECOMMERCE_ENABLED, see lib/flags.ts).
 */
export function AddButton({ product, className = '' }: { product: ProductSummary; className?: string }) {
  const { add } = useOutletContext<ShopOutlet>()
  const name = displayName(product.name)
  const price = unitPrice(product)
  const blocked =
    product.stock !== 'IN_STOCK' && !DEV_ALLOW_OUT_OF_STOCK ? STOCK_TEXT[product.stock] : !price ? 'Buy in store' : !ECOMMERCE_ENABLED ? 'Online orders soon' : null
  if (blocked)
    return (
      <button type="button" className={`btn shop-add shop-add-off ${className}`} disabled>
        {blocked}
        <span className="visually-hidden">: {name}</span>
      </button>
    )
  return (
    <button
      type="button"
      className={`btn btn-navy shop-add ${className}`}
      onClick={() =>
        add({
          id: String(product.id),
          name,
          price,
          image: product.image_url,
          href: productPath(product),
          pharmacyOnly: product.pharmacy_only,
          maxPerOrder: product.max_per_order,
        })
      }
    >
      <Plus aria-hidden="true" size={18} />
      Add to basket
      <span className="visually-hidden">: {name}</span>
    </button>
  )
}

/** /shop, optionally in a category. */
export function shopHref(category?: string) {
  return category ? `/shop?category=${encodeURIComponent(category)}` : '/shop'
}

export function productPath(product: ProductSummary) {
  return `/shop/product/${product.slug}`
}

export function ProductLink({ product, className = '' }: { product: ProductSummary; className?: string }) {
  return (
    <Link className={`product-link ${className}`} to={productPath(product)}>
      {displayName(product.name)}
    </Link>
  )
}

/** Page numbers with the current page, its neighbours, the ends, and gaps between. */
function pageList(page: number, total: number): (number | 'gap')[] {
  const wanted = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...wanted].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(p - sorted[i - 1] === 2 ? p - 1 : 'gap')
    out.push(p)
  })
  return out
}

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null
  const go = (p: number) => {
    onPage(p)
    document.getElementById('shop-results')?.scrollIntoView({ block: 'start' })
  }
  return (
    <nav className="pager" aria-label="Pages">
      <button type="button" className="pager-step" onClick={() => go(page - 1)} disabled={page <= 1}>
        <ChevronLeft aria-hidden="true" size={20} />
        Previous
      </button>
      <ul className="pager-pages">
        {pageList(page, totalPages).map((p, i) =>
          p === 'gap' ? (
            <li key={`gap-${i}`} className="pager-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                className="pager-num"
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p}`}
                onClick={() => go(p)}
              >
                {p}
              </button>
            </li>
          ),
        )}
      </ul>
      <button type="button" className="pager-step" onClick={() => go(page + 1)} disabled={page >= totalPages}>
        Next
        <ChevronRight aria-hidden="true" size={20} />
      </button>
    </nav>
  )
}

/** "31–60 of 910 products", announced politely when results change. */
export function ResultCount({ page, total, loading }: { page: number; total: number | undefined; loading: boolean }) {
  let text = 'Loading products…'
  if (!loading && total !== undefined) {
    if (total === 0) text = 'No products found'
    else {
      const first = (page - 1) * MAX_PAGE_SIZE + 1
      const last = Math.min(total, page * MAX_PAGE_SIZE)
      text = `${first.toLocaleString('en-GB')}–${last.toLocaleString('en-GB')} of ${total.toLocaleString('en-GB')} ${total === 1 ? 'product' : 'products'}`
    }
  }
  return (
    <p className="result-count" role="status" aria-live="polite">
      {text}
    </p>
  )
}

export function ShopError({ error, onRetry }: { error: ShopApiError; onRetry: () => void }) {
  return (
    <div className="shop-state shop-state-error" role="alert">
      <p className="shop-state-title">The shop didn’t load.</p>
      <p>{error.status === null ? error.message : 'Something went wrong on our side. Please try again in a moment.'}</p>
      <button type="button" className="btn btn-blue" onClick={onRetry}>
        <RotateCcw aria-hidden="true" size={18} />
        Try again
      </button>
    </div>
  )
}

export function ShopEmpty({ children, onClear }: { children: ReactNode; onClear?: () => void }) {
  return (
    <div className="shop-state">
      <p className="shop-state-title">Nothing matches that.</p>
      <p>{children}</p>
      {onClear && (
        <button type="button" className="btn btn-blue" onClick={onClear}>
          Clear search and filters
        </button>
      )}
    </div>
  )
}
