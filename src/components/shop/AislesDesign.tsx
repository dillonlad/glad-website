import { ArrowLeft, ArrowRight, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { type ProductPage, type ProductSummary, useShopQuery } from '../../lib/shopApi'
import { useNearViewport } from '../../lib/useNearViewport'
import {
  AddButton,
  PharmacyBadge,
  Pagination,
  PriceTag,
  ProductImage,
  ProductLink,
  ResultCount,
  ShopEmpty,
  ShopError,
  SORTS,
  StockNote,
  useShopParams,
} from './shared'
import { useCategories } from './useCategories'

const SHELF_SIZE = 12

function HangingTicket({ product }: { product: ProductSummary }) {
  return (
    <li className="hang-item">
      <article className="ticket aisle-ticket">
        <span className="ticket-eyelet" aria-hidden="true" />
        <ProductImage product={product} className="aisle-img" />
        <h3 className="aisle-name">
          <ProductLink product={product} />
        </h3>
        <p className="aisle-meta">
          <StockNote product={product} />
          {product.pharmacy_only && <PharmacyBadge compact />}
        </p>
        <PriceTag product={product} />
        <AddButton product={product} className="aisle-add" />
      </article>
    </li>
  )
}

/** One aisle: a heading, a "see all" door, and a scrolling shelf rail of hanging tickets. */
function Shelf({ name, slug, count, onOpen, level }: { name: string; slug: string; count: number; onOpen: () => void; level: 2 | 3 }) {
  const [ref, near] = useNearViewport<HTMLElement>()
  const shelf = useShopQuery<ProductPage>(near ? '/product' : null, { category: slug, page_size: SHELF_SIZE })
  const Heading = level === 2 ? 'h2' : 'h3'
  const headingId = `shelf-${slug}`
  return (
    <section ref={ref} className="shelf" aria-labelledby={headingId}>
      <div className="shelf-head">
        <Heading id={headingId} className="shelf-title">
          {name}
        </Heading>
        <button type="button" className="link-more shelf-all" onClick={onOpen}>
          See all {count.toLocaleString('en-GB')} <ArrowRight aria-hidden="true" size={18} />
          <span className="visually-hidden"> in {name}</span>
        </button>
      </div>
      {shelf.error ? (
        <ShopError error={shelf.error} onRetry={shelf.retry} />
      ) : (
        <div className="shelf-rail" tabIndex={0} role="region" aria-label={`${name} shelf, scrolls sideways`}>
          <ul className="hang-row hang-row-scroll">
            {shelf.data
              ? shelf.data.items.map((p) => <HangingTicket key={p.id} product={p} />)
              : Array.from({ length: 5 }, (_, i) => (
                  <li key={i} className="hang-item" aria-hidden="true">
                    <div className="ticket aisle-ticket aisle-ticket-skeleton" />
                  </li>
                ))}
          </ul>
        </div>
      )}
    </section>
  )
}

/** Design 2, Aisles: walk the shop's departments like its shelves, products hanging as tickets. */
export function AislesDesign() {
  const { q, category, sort, page, query, update } = useShopParams()
  const { departments, bySlug, error, retry } = useCategories()
  const [draft, setDraft] = useState(q)
  useEffect(() => setDraft(q), [q])

  const current = category ? bySlug.get(category) : undefined
  const department = current?.parent ?? (current ? departments.find((d) => d.slug === current.slug) : undefined)
  // A department with subcategories shows them as aisles; a subcategory or a search shows the full shelf.
  const showAisles = !q && (!category || (department && !current?.parent && department.children.length > 0))
  const results = useShopQuery<ProductPage>(showAisles ? null : '/product', query)

  return (
    <>
      <section className="aisles-head" aria-labelledby="aisles-title">
        <div className="wrap">
          <div className="aisles-title-row">
            <h1 id="aisles-title" className="aisles-title">
              {current ? current.name : 'Walk the aisles.'}
            </h1>
            <form
              className="aisles-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                update({ q: draft.trim() || null })
              }}
            >
              <label htmlFor="aisles-q" className="visually-hidden">
                Search the shop by name, barcode or PIP code
              </label>
              <input
                id="aisles-q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                maxLength={100}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Search the shop"
              />
              <button type="submit" className="btn btn-navy" aria-label="Search">
                <Search aria-hidden="true" size={20} />
              </button>
            </form>
          </div>

          {current && (
            <nav className="shop-crumbs" aria-label="Breadcrumb">
              <button type="button" onClick={() => update({ category: null, q: null })}>
                <ArrowLeft aria-hidden="true" size={16} /> All aisles
              </button>
              {current.parent && (
                <button type="button" onClick={() => update({ category: current.parent!.slug })}>
                  {current.parent.name}
                </button>
              )}
            </nav>
          )}

          <nav className="aisle-signs" aria-label="Departments">
            <ul>
              {departments.map((d) => (
                <li key={d.slug}>
                  <button
                    type="button"
                    className="aisle-sign"
                    aria-pressed={department?.slug === d.slug}
                    onClick={() => update({ category: d.slug, q: null })}
                  >
                    {d.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <div id="shop-results" className="wrap aisles-body">
        {error ? (
          <ShopError error={error} onRetry={retry} />
        ) : showAisles && departments.length === 0 ? (
          // Departments still loading: hold the shelves' place so the page doesn't jump.
          Array.from({ length: 2 }, (_, s) => (
            <div key={s} className="shelf" aria-hidden="true">
              <div className="sk-line shelf-title-skeleton" />
              <div className="shelf-rail">
                <ul className="hang-row hang-row-scroll">
                  {Array.from({ length: 5 }, (_, i) => (
                    <li key={i} className="hang-item">
                      <div className="ticket aisle-ticket aisle-ticket-skeleton" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))
        ) : showAisles ? (
          (department ? department.children : departments).map((c) => (
            <Shelf
              key={c.slug}
              name={c.name}
              slug={c.slug}
              count={c.product_count}
              level={department ? 3 : 2}
              onOpen={() => update({ category: c.slug, q: null })}
            />
          ))
        ) : (
          <section aria-label="Products">
            <div className="aisles-tools">
              <ResultCount page={page} total={results.data?.total} loading={results.loading} />
              <div className="field field-inline">
                <label htmlFor="aisles-sort">Sort by</label>
                <select id="aisles-sort" value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {results.error ? (
              <ShopError error={results.error} onRetry={results.retry} />
            ) : results.data && results.data.items.length === 0 ? (
              <ShopEmpty onClear={() => update({ q: null, category: null })}>
                {q ? `Nothing on the shelves matches “${q}”. Try another word, or browse an aisle.` : 'This aisle is empty for now.'}
              </ShopEmpty>
            ) : (
              <ul className="hang-row hang-row-grid">
                {results.data
                  ? results.data.items.map((p) => <HangingTicket key={p.id} product={p} />)
                  : Array.from({ length: 8 }, (_, i) => (
                      <li key={i} className="hang-item" aria-hidden="true">
                        <div className="ticket aisle-ticket aisle-ticket-skeleton" />
                      </li>
                    ))}
              </ul>
            )}
            {results.data && (
              <Pagination page={page} totalPages={results.data.total_pages} onPage={(p) => update({ page: p })} />
            )}
          </section>
        )}
      </div>
    </>
  )
}
