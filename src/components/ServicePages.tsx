import { AlertTriangle, ArrowRight, ArrowUpRight, Check, MessageCircle, Phone } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BOOKING_URL, SOURCES_CHECKED, serviceBySlug, servicePath, services, type Block, type Service } from '../data/services'
import { branches, links, pharmacyFirstConditions } from '../data/site'
import { openStatus, useUkClock } from '../lib/hours'
import { useDialogs } from './askContext'

function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Glad Pharmacy`
  }, [title])
}

export function Breadcrumb({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((c, i) => (
          <li key={c.label}>
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            {i < trail.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

function BookingLink({ service, className = 'btn btn-navy' }: { service: Service; className?: string }) {
  const { openSignup } = useDialogs()
  if (service.signup)
    return (
      <button type="button" className={className} onClick={openSignup}>
        {service.signup.label}
        <ArrowRight aria-hidden="true" size={18} />
      </button>
    )
  if (!service.booking) return null
  return (
    <a className={className} href={BOOKING_URL} target="_blank" rel="noreferrer">
      {service.booking.label}
      <ArrowUpRight aria-hidden="true" size={18} />
      <span className="visually-hidden"> (opens our booking site in a new tab)</span>
    </a>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'text':
      return (
        <section className="svc-block">
          <h2 className="svc-h2">{block.heading}</h2>
          {block.paras.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      )
    case 'list':
      return (
        <section className="svc-block">
          <h2 className="svc-h2">{block.heading}</h2>
          {block.intro && <p>{block.intro}</p>}
          <ul className="svc-list">
            {block.items.map((item) => (
              <li key={item}>
                <Check aria-hidden="true" size={18} strokeWidth={2.5} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {block.after && <p className="svc-after">{block.after}</p>}
        </section>
      )
    case 'steps':
      return (
        <section className="svc-block">
          <h2 className="svc-h2">{block.heading}</h2>
          <ol className="svc-steps">
            {block.items.map((step) => (
              <li key={step.title}>
                <h3 className="svc-step-title">{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )
    case 'table':
      return (
        <section className="svc-block">
          <h2 className="svc-h2">{block.heading}</h2>
          {block.intro && <p>{block.intro}</p>}
          <table className="svc-table">
            <thead>
              <tr>
                <th scope="col">{block.head[0]}</th>
                <th scope="col">{block.head[1]}</th>
              </tr>
            </thead>
            <tbody>
              {block.rows.map(([a, b]) => (
                <tr key={a}>
                  <th scope="row">{a}</th>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {block.after && <p className="svc-after">{block.after}</p>}
        </section>
      )
    case 'alert':
      return (
        <aside className="svc-alert" aria-labelledby={`alert-${block.heading}`}>
          <h2 id={`alert-${block.heading}`} className="svc-alert-title">
            <AlertTriangle aria-hidden="true" size={22} />
            {block.heading}
          </h2>
          <ul>
            {block.items.map((i) => (
              <li key={i.when}>
                <span>{i.when}:</span> <strong>{i.action}</strong>
              </li>
            ))}
          </ul>
        </aside>
      )
  }
}

function AskPanel({ service }: { service: Service }) {
  const now = useUkClock()
  return (
    <aside className="svc-aside" aria-labelledby="ask-title">
      <h2 id="ask-title" className="svc-aside-title">
        {service.booking ? 'Book or ask us' : service.signup ? 'Sign up or ask us' : 'Ask us'}
      </h2>
      <p className="svc-aside-access">{service.access}</p>
      {service.signup && <BookingLink service={service} className="btn btn-blue svc-aside-book" />}
      {service.booking && (
        <>
          <BookingLink service={service} className="btn btn-blue svc-aside-book" />
          {service.booking.note && <p className="svc-aside-note">{service.booking.note}</p>}
        </>
      )}
      <ul className="svc-branches">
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
      <a className="svc-whatsapp" href={links.whatsapp} target="_blank" rel="noreferrer">
        <MessageCircle aria-hidden="true" size={18} />
        Message us on WhatsApp
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    </aside>
  )
}

export function ServicePage() {
  const { slug } = useParams()
  const service = serviceBySlug(slug)
  useTitle(service?.name ?? 'Page not found')
  if (!service) return <NotFound />

  const others = services.filter((s) => s.slug !== service.slug)

  return (
    <article className="svc">
      <header className="svc-hero">
        <div className="wrap">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Services', to: '/services' }, { label: service.name }]} />
          <div className="svc-hero-grid">
            <div className="svc-hero-copy">
              <h1 className="svc-title">{service.name}</h1>
              <p className="svc-lede">{service.lede}</p>
              <BookingLink service={service} className="btn btn-white svc-hero-book" />
            </div>
            <div className="ticket svc-ticket">
              <span className="ticket-eyelet" aria-hidden="true" />
              <dl className="svc-facts">
                <div>
                  <dt>Cost</dt>
                  <dd>{service.facts.cost}</dd>
                </div>
                <div>
                  <dt>Who it’s for</dt>
                  <dd>{service.facts.who}</dd>
                </div>
                <div>
                  <dt>How to get it</dt>
                  <dd>{service.facts.how}</dd>
                </div>
              </dl>
              {service.booking || service.signup ? (
                <BookingLink service={service} className="btn btn-navy svc-ticket-action is-bookable" />
              ) : (
                <a className="btn btn-navy svc-ticket-action" href={branches[0].phoneHref}>
                  <Phone aria-hidden="true" size={18} />
                  Call Lowdham {branches[0].phoneDisplay}
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="wrap svc-body">
        <div className="svc-main">
          {service.blocks.map((b) => (
            <BlockView key={b.heading} block={b} />
          ))}
          <footer className="svc-sources">
            <h2 className="svc-sources-title">Sources</h2>
            <p>Based on NHS guidance, checked {SOURCES_CHECKED}. Guidance can change, so ask us if you’re unsure.</p>
            <ul>
              {service.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noreferrer">
                    {src.label}
                    <ArrowUpRight aria-hidden="true" size={15} />
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </footer>
        </div>
        <AskPanel service={service} />
      </div>

      <nav className="svc-more" aria-labelledby="more-title">
        <div className="wrap">
          <h2 id="more-title" className="svc-more-title">
            More services
          </h2>
          <ul className="svc-more-list">
            {others.map((s) => (
              <li key={s.slug}>
                <Link to={servicePath(s.slug)}>
                  <span className="svc-more-name">{s.name}</span>
                  <ArrowRight aria-hidden="true" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </article>
  )
}

export function ServicesIndex() {
  useTitle('Services')
  const featured = services[0]
  const rest = services.slice(1)
  return (
    <div className="svc">
      <header className="svc-hero">
        <div className="wrap">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Services' }]} />
          <div className="svc-hero-copy">
            <h1 className="svc-title">Our services</h1>
            <p className="svc-lede">
              Free NHS care, vaccinations and advice at our Lowdham and Calverton pharmacies. Choose a service to find
              out who it’s for, what happens and how to get it.
            </p>
          </div>
        </div>
      </header>

      <div className="wrap svc-index">
        <Link className="svc-feature" to={servicePath(featured.slug)}>
          <span className="svc-feature-name">{featured.name}</span>
          <span className="svc-feature-short">{featured.short}</span>
          <span className="svc-feature-conditions">
            {pharmacyFirstConditions.map((c) => (
              <span key={c}>
                <Check aria-hidden="true" size={16} strokeWidth={2.5} />
                {c}
              </span>
            ))}
          </span>
          <span className="svc-feature-go">
            Find out more <ArrowRight aria-hidden="true" size={18} />
          </span>
        </Link>
        <ul className="service-index svc-index-list">
          {rest.map((s) => (
            <li key={s.slug} className="service-row">
              <div>
                <h2 className="service-name">
                  <Link to={servicePath(s.slug)}>
                    {s.name}
                    <ArrowRight aria-hidden="true" size={18} />
                  </Link>
                </h2>
                <p className="service-detail">
                  {s.short}
                  {s.booking && <span className="svc-bookable"> Bookable online.</span>}
                </p>
              </div>
              <span className={`tag tag-${s.tag.toLowerCase()}`}>{s.tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function NotFound() {
  useTitle('Page not found')
  return (
    <div className="svc">
      <header className="svc-hero">
        <div className="wrap svc-hero-copy">
          <h1 className="svc-title">We can’t find that page</h1>
          <p className="svc-lede">The link may be out of date. Try our services, or call either branch and we’ll help.</p>
          <div className="hero-actions">
            <Link className="btn btn-white" to="/services">
              See all services
            </Link>
            <Link className="btn btn-line" to="/">
              Go to the home page
            </Link>
          </div>
        </div>
      </header>
    </div>
  )
}
