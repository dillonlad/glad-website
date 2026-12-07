import { ArrowLeft, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { displayName, type ProductDetail, useShopQuery } from '../../lib/shopApi'
import { useDialogs } from '../askContext'
import { AddButton, PharmacyBadge, PriceTag, ShopError, shopHref, StockNote } from './shared'
import './shop.css'

/** WooCommerce descriptions can hold HTML. Show them as plain paragraphs, never as markup. */
function paragraphs(description: string): string[] {
  return description
    .replace(/\\n/g, '\n')
    .replace(/<\/(p|h\d|li|div)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** One product page: /shop/product/<slug>. */
export function ProductPage() {
  const { slug = '' } = useParams()
  const { openAsk } = useDialogs()
  const product = useShopQuery<ProductDetail>(`/product/${encodeURIComponent(slug)}`)
  const [shown, setShown] = useState(0)
  const p = product.data

  if (product.error)
    return (
      <div className="wrap pdp">
        <Link className="link-more pdp-back" to={shopHref()}>
          <ArrowLeft aria-hidden="true" size={18} /> Back to the shop
        </Link>
        {product.error.status === 404 ? (
          <div className="shop-state">
            <h1 className="shop-state-title">We can’t find that product.</h1>
            <p>It may have been taken out of the shop. Have a look for something similar.</p>
          </div>
        ) : (
          <ShopError error={product.error} onRetry={product.retry} />
        )}
      </div>
    )

  if (!p)
    return (
      <div className="wrap pdp" aria-busy="true">
        <p className="result-count" role="status">
          Loading product…
        </p>
      </div>
    )

  const name = displayName(p.name)
  const department = p.categories.find((c) => c.parent_slug === null)
  const section = p.categories.find((c) => c.parent_slug !== null)
  // Many imported descriptions only repeat the product name; those add nothing.
  const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const text = (p.description ? paragraphs(p.description) : []).filter((t) => flat(t) !== flat(p.name))
  const image = p.images[shown] ?? p.images[0]

  return (
    <article className="wrap pdp">
      <nav className="shop-crumbs pdp-crumbs" aria-label="Breadcrumb">
        <Link to={shopHref()}>Shop</Link>
        {department && <Link to={shopHref(department.slug)}>{department.name}</Link>}
        {section && <Link to={shopHref(section.slug)}>{section.name}</Link>}
      </nav>

      <div className="pdp-grid">
        <div className="pdp-gallery">
          <div className="pdp-photo">
            {image ? (
              <img src={image.url} alt={image.alt_text ? displayName(image.alt_text) : name} />
            ) : (
              <span className="shop-img-none">
                <span>No photo yet</span>
              </span>
            )}
          </div>
          {p.images.length > 1 && (
            <ul className="pdp-thumbs" aria-label="More photos">
              {p.images.map((img, i) => (
                <li key={img.url}>
                  <button type="button" aria-pressed={i === shown} onClick={() => setShown(i)} aria-label={`Photo ${i + 1}`}>
                    <img src={img.url} alt="" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pdp-info">
          <h1 className="pdp-name">{name}</h1>
          <p className="pdp-meta">
            <StockNote product={p} />
            {p.max_per_order && <span>Up to {p.max_per_order} per order</span>}
          </p>
          <div className="ticket pdp-ticket">
            <span className="ticket-eyelet" aria-hidden="true" />
            <PriceTag product={p} size="lg" />
            {p.discount_percent && <p className="pdp-saving">{Number(p.discount_percent)}% off for now</p>}
            <AddButton product={p} className="pdp-add" />
          </div>
          {p.pharmacy_only && (
            <div className="pdp-pmed">
              <PharmacyBadge compact />
              <p>
                This is a pharmacy medicine. Our pharmacist checks every order for it before it’s sent.
              </p>
            </div>
          )}

          {text.length > 0 && (
            <section className="pdp-desc" aria-labelledby="pdp-desc-title">
              <h2 id="pdp-desc-title" className="pdp-h2">
                About this product
              </h2>
              {text.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
            </section>
          )}

          <dl className="pdp-facts">
            {p.barcode && (
              <div>
                <dt>Barcode</dt>
                <dd>{p.barcode}</dd>
              </div>
            )}
            {p.pipcode && (
              <div>
                <dt>PIP code</dt>
                <dd>{p.pipcode}</dd>
              </div>
            )}
          </dl>

          <button type="button" className="btn btn-line-blue pdp-ask" onClick={openAsk}>
            <MessageCircle aria-hidden="true" size={18} />
            Ask a pharmacist about this
          </button>
        </div>
      </div>
    </article>
  )
}
