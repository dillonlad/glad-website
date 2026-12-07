import { ArrowRight, ArrowUpRight, Check, MessageCircle, Phone, Plus } from 'lucide-react'
import {
  branches,
  categories,
  featuredProducts,
  formatPrice,
  links,
  pharmacyFirstConditions,
  regulatory,
  type Product,
} from '../data/site'
import { Link } from 'react-router-dom'
import { useDialogs } from './askContext'
import { servicePath, services } from '../data/services'
import { useUkClock } from '../lib/hours'
import { BranchTicket } from './BranchTicket'
import { BrandRing, Swoosh } from './Brand'
import appQr from '../assets/app-qr.svg'

const APP_FEATURES = [
  'Order your repeat NHS prescriptions',
  'Book services such as flu jabs and travel vaccinations',
  'Message your local pharmacy',
]

/** Advertises the Glad Pharmacy app: a QR code ticket to scan on larger screens, a download button on phones. */
export function AppPromo() {
  return (
    <section id="app" className="app" aria-labelledby="app-title">
      <div className="wrap app-grid">
        <div className="app-copy">
          <h2 id="app-title" className="display-2">
            Get the Glad Pharmacy app.
          </h2>
          <p className="app-lede">Order, book and message us from your phone.</p>
          <ul className="app-features">
            {APP_FEATURES.map((f) => (
              <li key={f}>
                <Check aria-hidden="true" size={18} strokeWidth={2.5} />
                {f}
              </li>
            ))}
          </ul>
          <a className="btn btn-green app-download" href={links.appDownload} target="_blank" rel="noreferrer">
            Download the app
            <ArrowUpRight aria-hidden="true" size={18} />
            <span className="visually-hidden"> (opens your app store in a new tab)</span>
          </a>
        </div>
        <div className="app-hanger">
          <figure className="ticket app-ticket">
            <span className="ticket-eyelet" aria-hidden="true" />
            <img
              className="app-qr"
              src={appQr}
              width={37}
              height={37}
              alt="QR code that opens the Glad Pharmacy app download page"
            />
            <figcaption className="app-qr-caption">Point your phone’s camera here to download</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

export function Hero() {
  const now = useUkClock()
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <BrandRing className="hero-ring hero-ring-compact" />
        <h1 id="hero-title" className="hero-title">
          Ask your pharmacist, <span className="hero-title-turn">not the Internet.</span>
        </h1>
        <div className="hero-copy">
          <p className="lede">
            Two village pharmacies in Lowdham and Calverton. Free NHS advice and treatment, repeat prescriptions
            delivered, and a well-stocked shop.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-white" to="/services">
              See free NHS services <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <a className="btn btn-line" href="#prescriptions">
              Get prescriptions delivered
            </a>
          </div>
        </div>
        <div className="hero-tickets">
          <BrandRing className="hero-ring hero-ring-hanger" />
          <svg className="hanger-strings" aria-hidden="true">
            <line x1="56%" y1="0" x2="24.2%" y2="100%" />
            <line x1="56%" y1="0" x2="75.8%" y2="100%" />
          </svg>
          {branches.map((b) => (
            <div key={b.id} className="hang">
              <BranchTicket branch={b} now={now} />
            </div>
          ))}
        </div>
      </div>
      <div className="wrap hero-swoosh-wrap">
        <Swoosh className="hero-swoosh" />
      </div>
    </section>
  )
}

export function Services() {
  return (
    <section id="services" className="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="services-title" className="display-2">
            Walk in. It’s free on the NHS.
          </h2>
          <Link className="link-more" to="/services">
            All services <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>

        <div className="services-grid">
          <article className="pf" aria-labelledby="pf-title">
            <div className="pf-body">
              <h3 id="pf-title" className="pf-title">
                Pharmacy First
              </h3>
              <p className="pf-lede">
                See a pharmacist instead of waiting for a GP appointment. For seven common conditions we can assess
                you and, where needed, supply NHS treatment, including antibiotics.
              </p>
              <ul className="pf-conditions">
                {pharmacyFirstConditions.map((c) => (
                  <li key={c}>
                    <Check aria-hidden="true" size={16} strokeWidth={2.5} />
                    {c}
                  </li>
                ))}
              </ul>
              <p className="pf-note">No appointment needed. Age limits apply to some conditions; just ask us.</p>
              <Link className="btn btn-blue pf-more" to={servicePath('pharmacy-first')}>
                How Pharmacy First works <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </article>

          <ul className="service-index">
            {services
              .filter((s) => s.slug !== 'pharmacy-first' && s.slug !== 'repeat-prescriptions')
              .map((s) => (
                <li key={s.slug} className="service-row">
                  <div>
                    <h3 className="service-name">
                      <Link to={servicePath(s.slug)}>
                        {s.name}
                        <ArrowRight aria-hidden="true" size={18} />
                      </Link>
                    </h3>
                    <p className="service-detail">{s.short}</p>
                  </div>
                  <span className={`tag tag-${s.tag.toLowerCase()}`}>{s.tag}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Nominate us', text: 'Choose Lowdham Pharmacy or Glad Pharmacy Calverton in the NHS App, or ask us at the counter.' },
  { title: 'We collect', text: 'We pick up your repeat prescription from your GP surgery for you.' },
  { title: 'Collect or delivered', text: 'Pick it up in store, or we bring it to your door, free.' },
]

export function Prescriptions() {
  const { openSignup } = useDialogs()
  return (
    <section id="prescriptions" className="rx" aria-labelledby="rx-title">
      <div className="wrap rx-grid">
        <div className="rx-head">
          <h2 id="rx-title" className="display-2">
            Repeat prescriptions, collected and delivered. Free.
          </h2>
          <p className="rx-lede">
            No more trips to the surgery. Sign up once and we look after every repeat.
          </p>
          <button type="button" className="btn btn-blue" onClick={openSignup}>
            Sign up for free delivery <ArrowRight aria-hidden="true" size={18} />
          </button>
          <p className="rx-small">Takes about three minutes. Prefer to talk? Call or WhatsApp your branch.</p>
          <Link className="link-more" to={servicePath('repeat-prescriptions')}>
            How the service works <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
        <ol className="thread">
          {STEPS.map((s) => (
            <li key={s.title} className="thread-step">
              <span className="thread-eyelet" aria-hidden="true" />
              <h3 className="thread-title">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Shop({ onAdd, added }: { onAdd: (p: Product) => void; added: Record<string, number> }) {
  return (
    <section id="shop" className="shop" aria-labelledby="shop-title">
      <div className="shop-sheet">
        <div className="wrap">
          <div className="shop-head">
            <h2 id="shop-title" className="display-2">
              From our shelves
            </h2>
            <nav aria-label="Shop categories">
              <ul className="cat-list">
                {categories.map((c) => {
                  const external = c.href.startsWith('http')
                  return (
                    <li key={c.name}>
                      <a href={c.href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                        {c.name}
                        {external && <ArrowUpRight aria-hidden="true" size={15} />}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>

          <div className="rail">
            <ul className="tag-rail">
              {featuredProducts.map((p) => {
                const qty = added[p.id] ?? 0
                return (
                  <li key={p.id} className="ticket product-ticket">
                    <span className="ticket-eyelet" aria-hidden="true" />
                    <h3 className="product-name">{p.name}</h3>
                    <p className="product-size">
                      {p.size} · {p.category}
                    </p>
                    <p className="product-price">
                      <span>{formatPrice(p.price)}</span>
                    </p>
                    <button type="button" className="btn btn-navy product-add" onClick={() => onAdd(p)}>
                      {qty > 0 ? <Check aria-hidden="true" size={18} /> : <Plus aria-hidden="true" size={18} />}
                      {qty > 0 ? `In basket (${qty})` : 'Add to basket'}
                      <span className="visually-hidden">: {p.name}, {p.size}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <p className="shop-note">Checkout is on its way. Every product here is also on the shelf in store.</p>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { openAsk } = useDialogs()
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title" className="display-1">
          Ask your pharmacist.
        </h2>
        <Swoosh className="contact-swoosh" />
        <p className="contact-lede">
          Call in, phone, or message us on WhatsApp. A pharmacist, not a search engine, will answer.
        </p>
        <button type="button" className="btn btn-white contact-ask" onClick={openAsk}>
          Send us a question
        </button>
        <div className="contact-grid">
          {branches.map((b) => (
            <div key={b.id} className="contact-branch">
              <h3 className="contact-name">{b.name}</h3>
              <a className="contact-phone" href={b.phoneHref}>
                <Phone aria-hidden="true" size={24} />
                {b.phoneDisplay}
              </a>
              <address>
                {b.street}
                <br />
                {b.town}
                <br />
                {b.postcode}
              </address>
              <ul className="contact-hours">
                {b.hoursSummary.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <a className="link-cream" href={links.directions(b)} target="_blank" rel="noreferrer">
                Get directions <ArrowUpRight aria-hidden="true" size={16} />
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          ))}
          <div className="contact-whatsapp">
            <MessageCircle aria-hidden="true" size={28} />
            <h3 className="contact-name">Often faster: WhatsApp</h3>
            <p>Send us a message and the team will reply during opening hours.</p>
            <a className="btn btn-green" href={links.whatsapp} target="_blank" rel="noreferrer">
              Message us on WhatsApp
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <h2 className="footer-head">GPhC registered</h2>
          <ul className="footer-reg">
            <li>
              Superintendent Pharmacist {regulatory.superintendent.name},{' '}
              <a href={links.superintendent} target="_blank" rel="noreferrer">
                GPhC {regulatory.superintendent.gphc}
              </a>
            </li>
            {branches.map((b) => (
              <li key={b.id}>
                {b.name},{' '}
                <a href={links.gphcPharmacy(b.gphc)} target="_blank" rel="noreferrer">
                  GPhC {b.gphc}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-meta">
          <ul className="footer-links">
            <li>
              <Link to="/blog">Health advice</Link>
            </li>
            <li>
              <a href="#privacy">Privacy policy</a>
            </li>
            <li>
              <a href={links.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            </li>
          </ul>
          <p>© {new Date().getFullYear()} {regulatory.company}. Glad Pharmacy Group.</p>
        </div>
      </div>
    </footer>
  )
}
