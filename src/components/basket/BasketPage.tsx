import { ArrowRight, ClipboardList, Lock, Minus, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { maxQty, removeFromBasket, setQuantity, useBasket, type BasketLine, type ShopOutlet } from '../../lib/basket'
import { ECOMMERCE_ENABLED } from '../../lib/flags'
import './basket.css'

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

function Thumb({ line }: { line: BasketLine }) {
  const [failed, setFailed] = useState(false)
  if (!line.image || failed)
    return (
      <span className="shop-img shop-img-none bk-thumb" aria-hidden="true">
        <span>No photo yet</span>
      </span>
    )
  return (
    <span className="shop-img bk-thumb">
      <img src={line.image} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </span>
  )
}

function Stepper({ line }: { line: BasketLine }) {
  const max = maxQty(line)
  return (
    <div className="bk-qty" role="group" aria-label={`Quantity of ${line.name}`}>
      <button
        type="button"
        className="bk-step"
        onClick={() => setQuantity(line.id, line.qty - 1)}
        aria-label={line.qty === 1 ? `Remove ${line.name}` : `One fewer ${line.name}`}
      >
        {line.qty === 1 ? <Trash2 aria-hidden="true" size={18} /> : <Minus aria-hidden="true" size={18} />}
      </button>
      <output className="bk-qty-n" aria-live="polite">
        {line.qty}
      </output>
      <button
        type="button"
        className="bk-step"
        onClick={() => setQuantity(line.id, line.qty + 1)}
        disabled={line.qty >= max}
        aria-label={`One more ${line.name}`}
      >
        <Plus aria-hidden="true" size={18} />
      </button>
    </div>
  )
}

function Line({ line }: { line: BasketLine }) {
  const { answerQuestions } = useOutletContext<ShopOutlet>()
  const atMax = line.qty >= maxQty(line)
  const q = line.questionnaire
  return (
    <li className="bk-line">
      <Thumb line={line} />
      <div className="bk-line-main">
        <h2 className="bk-name">
          {line.href ? (
            <Link className="product-link" to={line.href}>
              {line.name}
            </Link>
          ) : (
            line.name
          )}
        </h2>
        <p className="bk-each">
          {gbp.format(line.price)} each
          {atMax && <span className="bk-limit"> · {line.qty === 1 ? 'one' : line.qty} per order at most</span>}
        </p>
        {line.pharmacyOnly && (
          <p className="p-badge bk-pmed">
            <ShieldCheck aria-hidden="true" size={16} strokeWidth={2.25} />
            Pharmacy medicine
          </p>
        )}
        {line.pharmacyOnly &&
          (q ? (
            <p className="bk-answered">
              Health questions answered for {q.for_whom === 'SELF' ? 'you' : q.patient_name}
            </p>
          ) : (
            <button type="button" className="btn btn-navy bk-questions" onClick={() => answerQuestions(line)}>
              <ClipboardList aria-hidden="true" size={18} />
              Answer the health questions
              <span className="visually-hidden"> for {line.name}</span>
            </button>
          ))}
        <div className="bk-controls">
          <Stepper line={line} />
          <button type="button" className="bk-remove" onClick={() => removeFromBasket(line.id)}>
            Remove<span className="visually-hidden"> {line.name}</span>
          </button>
        </div>
      </div>
      <p className="bk-line-total">
        <span className="visually-hidden">Line total </span>
        {gbp.format(line.price * line.qty)}
      </p>
    </li>
  )
}

function Summary({ count, subtotal, hasPharmacy }: { count: number; subtotal: number; hasPharmacy: boolean }) {
  return (
    <aside className="bk-summary" aria-labelledby="bk-summary-title">
      <div className="ticket bk-ticket">
        <span className="ticket-eyelet" aria-hidden="true" />
        <h2 id="bk-summary-title" className="bk-summary-title">
          Order summary
        </h2>
        <dl className="bk-sums">
          <div className="bk-sums-total">
            <dt>
              Subtotal
              <span className="bk-sums-count">
                {count} {count === 1 ? 'item' : 'items'}
              </span>
            </dt>
            <dd>
              <span className="price-tag price-tag-lg">
                <span className="price-tag-eyelet" aria-hidden="true" />
                <span className="price-tag-now">{gbp.format(subtotal)}</span>
              </span>
            </dd>
          </div>
        </dl>
        <p className="bk-vat">Prices include VAT.</p>
        {ECOMMERCE_ENABLED ? (
          <Link className="btn btn-navy bk-checkout-go" to="/checkout">
            <Lock aria-hidden="true" size={18} />
            Go to checkout
          </Link>
        ) : (
          <>
            <button type="button" className="btn bk-checkout" disabled aria-describedby="bk-checkout-note">
              <Lock aria-hidden="true" size={18} />
              Checkout opens soon
            </button>
            <p id="bk-checkout-note" className="bk-checkout-note">
              Online checkout isn’t open yet. Your basket stays saved on this device until it is.
            </p>
          </>
        )}
      </div>
      {hasPharmacy && (
        <p className="bk-pmed-note">
          <ShieldCheck aria-hidden="true" size={18} strokeWidth={2.25} />
          Your basket has a pharmacy medicine. Our pharmacist checks every order for it before it’s sent.
        </p>
      )}
      <Link className="link-more bk-continue" to="/shop">
        Continue shopping <ArrowRight aria-hidden="true" size={18} />
      </Link>
    </aside>
  )
}

export function BasketPage() {
  const { lines, count, subtotal } = useBasket()

  return (
    <div className="bk">
      <header className="bk-head">
        <div className="wrap">
          <nav className="shop-crumbs" aria-label="Breadcrumb">
            <Link to="/shop">Shop</Link>
            <span aria-current="page">Basket</span>
          </nav>
          <h1 className="bk-title">Your basket</h1>
          {count > 0 && (
            <p className="bk-count">
              {count} {count === 1 ? 'item' : 'items'}
            </p>
          )}
        </div>
      </header>

      <div className="wrap bk-body">
        {lines.length === 0 ? (
          <div className="bk-empty">
            <h2 className="bk-empty-title">Nothing in your basket yet</h2>
            <p>
              {ECOMMERCE_ENABLED
                ? 'Browse the aisles and add what you need. Your basket is saved on this device.'
                : 'Online ordering opens soon. Until then you can browse the shop and see our prices.'}
            </p>
            <Link className="btn btn-navy" to="/shop">
              Browse the shop <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
        ) : (
          <div className="bk-grid">
            <ul className="bk-lines" aria-label="Items in your basket">
              {lines.map((l) => (
                <Line key={l.id} line={l} />
              ))}
            </ul>
            <Summary count={count} subtotal={subtotal} hasPharmacy={lines.some((l) => l.pharmacyOnly)} />
          </div>
        )}
      </div>
    </div>
  )
}
