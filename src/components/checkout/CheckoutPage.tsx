import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'
import { ArrowLeft, CircleCheck, Lock, PencilLine, ShieldCheck, TicketPercent, Truck } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { branches } from '../../data/site'
import { useAccount } from '../../lib/auth'
import { clearBasket, useBasket, type BasketLine } from '../../lib/basket'
import { ECOMMERCE_ENABLED } from '../../lib/flags'
import {
  authorizeCheckoutOrder,
  checkCoupon,
  CheckoutError,
  createCheckoutOrder,
  quoteDelivery,
  type AuthorizedOrder,
  type CheckoutAddress,
  type CheckoutOrder,
  type CheckoutRequest,
  type Coupon,
  type DeliveryQuote,
  type DeliveryService,
  type LineProblem,
} from '../../lib/websiteApi'
import '../basket/basket.css'
import './checkout.css'

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim()
const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })
const money = (v: number | string) => gbp.format(Number(v))

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const POSTCODE_RE = /^[A-Za-z]{1,2}[0-9][A-Za-z0-9]? ?[0-9][A-Za-z]{2}$/
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/

type Branch = 'lowdham' | 'calverton'
type Fulfilment = 'DELIVERY' | 'COLLECTION'
// Deliveries are packed at Lowdham unless staff move them; the customer only picks a branch to collect from.
const DELIVERY_BRANCH: Branch = 'lowdham'

interface AddressForm {
  name: string
  line_1: string
  line_2: string
  town: string
  postcode: string
}
const EMPTY_ADDRESS: AddressForm = { name: '', line_1: '', line_2: '', town: '', postcode: '' }

type Errors = Record<string, string>

const tidy = (s: string) => s.split(/\s+/).filter(Boolean).join(' ')

function toAddress(a: AddressForm): CheckoutAddress {
  return {
    name: tidy(a.name),
    line_1: tidy(a.line_1),
    line_2: tidy(a.line_2) || undefined,
    town: tidy(a.town),
    postcode: a.postcode.trim().toUpperCase(),
  }
}

function addressErrors(a: AddressForm, prefix: string): Errors {
  const e: Errors = {}
  if (!tidy(a.name)) e[`${prefix}.name`] = 'Enter the full name for this address.'
  if (!tidy(a.line_1)) e[`${prefix}.line_1`] = 'Enter the first line of the address.'
  if (!tidy(a.town)) e[`${prefix}.town`] = 'Enter the town or city.'
  if (!a.postcode.trim()) e[`${prefix}.postcode`] = 'Enter the postcode.'
  else if (!POSTCODE_RE.test(a.postcode.trim())) e[`${prefix}.postcode`] = 'Enter a UK postcode, like NG14 7AB.'
  return e
}

// Shown before the customer gives an address; the API's settings decide the real options
// (SHOP_FREE_DELIVERY_OVER, SHOP_FREE_DELIVERY_MILES and the Royal Mail prices).
const DELIVERY_HINT = 'By Royal Mail, with free Second Class on orders of £40 or more. Within 5 miles of either pharmacy, we deliver free ourselves.'
const DEFAULT_SERVICE: DeliveryService = 'SECOND_CLASS'

/** The figures the API has worked out: from the delivery quote, then the order itself. */
interface Figures {
  subtotal: string
  discount: string
  delivery_charge: string
  total: string
  items?: CheckoutOrder['items']
}

const PROBLEM_TEXT: Record<LineProblem['problem'], (p: LineProblem) => string> = {
  not_found: () => 'is no longer available',
  out_of_stock: () => 'is out of stock',
  no_price: () => 'can only be bought in store',
  too_many: (p) => `is limited to ${p.available ?? 1} per order`,
  not_enough_stock: (p) => (p.available ? `has only ${p.available} left` : 'has sold out'),
  questionnaire_required: () => 'needs its health questions answered. Answer them in your basket',
}

// ---------- Small pieces ----------

function TextField({
  label,
  value,
  onChange,
  error,
  optional,
  ...input
}: {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  optional?: boolean
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const id = useId()
  return (
    <div className="ask-field ck-field">
      <label htmlFor={id}>
        {label}
        {optional && <span className="su-optional"> (optional)</span>}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="acct-error">
          {error}
        </p>
      )}
    </div>
  )
}

function AddressFields({
  value,
  onChange,
  errors,
  prefix,
  section,
}: {
  value: AddressForm
  onChange: (a: AddressForm) => void
  errors: Errors
  prefix: string
  section: 'shipping' | 'billing'
}) {
  const set = (k: keyof AddressForm) => (v: string) => onChange({ ...value, [k]: v })
  const ac = (field: string) => `section-${section} ${section} ${field}`
  return (
    <div className="ck-address">
      <TextField label="Full name" value={value.name} onChange={set('name')} error={errors[`${prefix}.name`]} autoComplete={ac('name')} maxLength={100} />
      <TextField
        label="Address line 1"
        value={value.line_1}
        onChange={set('line_1')}
        error={errors[`${prefix}.line_1`]}
        autoComplete={ac('address-line1')}
        maxLength={200}
      />
      <TextField label="Address line 2" optional value={value.line_2} onChange={set('line_2')} autoComplete={ac('address-line2')} maxLength={200} />
      <div className="ck-pair">
        <TextField label="Town or city" value={value.town} onChange={set('town')} error={errors[`${prefix}.town`]} autoComplete={ac('address-level2')} maxLength={100} />
        <TextField
          label="Postcode"
          value={value.postcode}
          onChange={set('postcode')}
          error={errors[`${prefix}.postcode`]}
          autoComplete={ac('postal-code')}
          autoCapitalize="characters"
          maxLength={8}
        />
      </div>
    </div>
  )
}

function Section({ title, step, children, aside }: { title: string; step: number; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="ck-section" aria-labelledby={`ck-step-${step}`}>
      <div className="ck-section-head">
        <h2 id={`ck-step-${step}`} className="ck-section-title">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Alert({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
    ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [children])
  return (
    <div ref={ref} className="acct-alert ck-alert" role="alert" tabIndex={-1}>
      {children}
    </div>
  )
}

// ---------- Delivery choice ----------

function DeliveryChoice({
  quote,
  quoting,
  failed,
  service,
  onChange,
  onRetry,
}: {
  quote: DeliveryQuote | null
  quoting: boolean
  failed: boolean
  service: DeliveryService
  onChange: (s: DeliveryService) => void
  onRetry: () => void
}) {
  if (quoting) return <p className="ck-delivery-wait" role="status">Finding delivery options for your address…</p>
  if (!quote)
    return failed ? (
      <div className="acct-alert ck-delivery-failed">
        <p>We couldn’t load the delivery options.</p>
        <button type="button" className="acct-link" onClick={onRetry}>
          Try again
        </button>
      </div>
    ) : null

  if (quote.local) {
    const [local] = quote.options
    return (
      <div className="ck-local">
        <Truck aria-hidden="true" size={22} strokeWidth={2.25} />
        <p>
          <strong>{local.label}.</strong> You’re within 5 miles of one of our pharmacies. {local.description}
        </p>
      </div>
    )
  }

  const discounted = quote.options.some((o) => Number(o.charge) < Number(o.full_price))
  return (
    <fieldset className="su-radios ck-choice ck-delivery">
      <legend>Delivery</legend>
      {discounted && (
        <p className="ck-delivery-free">
          Your order is {money(quote.free_delivery_over)} or more, so Second Class is free. The others cost only the difference.
        </p>
      )}
      {quote.options.map((o) => {
        const free = Number(o.charge) === 0
        const reduced = Number(o.charge) < Number(o.full_price)
        return (
          <label key={o.service} className={`su-radio ck-delivery-option ${service === o.service ? 'is-checked' : ''}`}>
            <input type="radio" name="delivery_service" value={o.service} checked={service === o.service} onChange={() => onChange(o.service)} />
            <span>
              <span className="su-radio-label">{o.label}</span>
              <span className="su-radio-hint">{o.description}</span>
            </span>
            <span className="ck-delivery-price">
              {reduced && (
                <s className="ck-delivery-was">
                  <span className="visually-hidden">was </span>
                  {money(o.full_price)}
                </s>
              )}
              {free ? 'Free' : money(o.charge)}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

// ---------- Discount code ----------

const NO_CODE = ' You can still pay without a code.'

function DiscountCode({
  coupon,
  code,
  error,
  checking,
  onCode,
  onApply,
  onRemove,
}: {
  coupon: Coupon | null
  code: string
  error: string | null
  checking: boolean
  onCode: (v: string) => void
  onApply: () => void
  onRemove: () => void
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const remove = useRef<HTMLButtonElement>(null)
  // Applying swaps the box for the Remove button, and removing swaps it back: keep focus with whichever shows.
  const moveFocus = useRef(false)
  const applied = !!coupon
  useEffect(() => {
    if (moveFocus.current) (applied ? remove : input).current?.focus()
    moveFocus.current = false
  }, [applied])

  return (
    <div className="ck-code">
      {coupon ? (
        <div className="ck-code-applied">
          <TicketPercent aria-hidden="true" size={22} strokeWidth={2.25} />
          <p>
            <strong className="ck-code-name">{coupon.code}</strong>
            <span>
              {Number(coupon.discount_percent)}% off your items{coupon.one_per_customer && ', once per customer'}
            </span>
          </p>
          <button
            ref={remove}
            type="button"
            className="acct-link"
            aria-label={`Remove discount code ${coupon.code}`}
            onClick={() => {
              moveFocus.current = true
              onRemove()
            }}
          >
            Remove
          </button>
        </div>
      ) : (
        <form
          className="ask-field ck-field"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (checking) return
            moveFocus.current = true
            onApply()
          }}
        >
          <label htmlFor={id}>Discount code</label>
          <div className="ck-code-row">
            <input
              ref={input}
              id={id}
              value={code}
              onChange={(e) => {
                moveFocus.current = false
                onCode(e.target.value)
              }}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={50}
              enterKeyHint="go"
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : undefined}
            />
            <button type="submit" className="btn btn-navy" aria-disabled={checking}>
              {checking ? 'Checking…' : 'Apply'}
            </button>
          </div>
          {error && (
            <p id={`${id}-error`} className="acct-error">
              {error}
            </p>
          )}
        </form>
      )}
      <p className="visually-hidden" role="status">
        {coupon ? `${coupon.code} applied. ${money(coupon.discount)} off.` : (error ?? '')}
      </p>
    </div>
  )
}

// ---------- Summary ----------

function Summary({
  lines,
  subtotal,
  fulfilment,
  priced,
  quoting,
  deliveryLabel,
  coupon,
  discountCode,
}: {
  lines: BasketLine[]
  subtotal: number
  fulfilment: Fulfilment
  priced: Figures | null
  quoting: boolean
  deliveryLabel?: string
  coupon: Coupon | null
  discountCode: ReactNode
}) {
  // The API's figures where we have them: the coupon check prices the items too.
  const known = priced ?? coupon
  const sub = known ? Number(known.subtotal) : subtotal
  const discount = Number(known?.discount ?? 0)
  const changed = known && Math.abs(Number(known.subtotal) - subtotal) >= 0.005
  return (
    <aside className="bk-summary ck-summary" aria-labelledby="ck-summary-title">
      <div className="ticket bk-ticket">
        <span className="ticket-eyelet" aria-hidden="true" />
        <h2 id="ck-summary-title" className="bk-summary-title">
          Your order
        </h2>
        <ul className="ck-lines">
          {lines.map((l) => {
            const server = priced?.items?.find((i) => String(i.product_id) === l.id)
            return (
              <li key={l.id}>
                <span className="ck-line-name">
                  {l.name}
                  <span className="ck-line-qty"> × {l.qty}</span>
                </span>
                <span className="ck-line-price">{money(server ? server.line_total : l.price * l.qty)}</span>
              </li>
            )
          })}
        </ul>
        {discountCode}
        <dl className="bk-sums">
          <div>
            <dt>Subtotal</dt>
            <dd>{money(sub)}</dd>
          </div>
          {discount > 0 && (
            <div className="ck-discount">
              <dt>Discount</dt>
              <dd>−{money(discount)}</dd>
            </div>
          )}
          <div>
            <dt>{fulfilment === 'DELIVERY' ? 'Delivery' : 'Collection'}</dt>
            <dd>
              {priced
                ? Number(priced.delivery_charge)
                  ? money(priced.delivery_charge)
                  : 'Free'
                : fulfilment === 'COLLECTION'
                  ? 'Free'
                  : quoting
                    ? 'Working out…'
                    : 'Shown at payment'}
            </dd>
          </div>
          <div className="bk-sums-total">
            <dt>Total</dt>
            <dd>
              <span className="price-tag price-tag-lg">
                <span className="price-tag-eyelet" aria-hidden="true" />
                <span className="price-tag-now">{money(priced ? priced.total : sub - discount)}</span>
              </span>
            </dd>
          </div>
        </dl>
        {fulfilment === 'DELIVERY' && priced && deliveryLabel && <p className="ck-delivery-note">{deliveryLabel}</p>}
        {changed && <p className="ck-changed">Some prices changed since you added them. The total above is what you’ll pay.</p>}
        <p className="bk-vat">Prices include VAT.</p>
      </div>
      {lines.some((l) => l.pharmacyOnly) && (
        <p className="bk-pmed-note">
          <ShieldCheck aria-hidden="true" size={18} strokeWidth={2.25} />
          Your order has a pharmacy medicine. Our pharmacist checks it before it’s packed.
        </p>
      )}
    </aside>
  )
}

// ---------- Done ----------

function Placed({ order, fulfilment, branch, email }: { order: AuthorizedOrder; fulfilment: Fulfilment; branch: Branch; email: string }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus()
  }, [])
  const where = branches.find((b) => b.id === branch)?.name ?? 'the pharmacy'
  return (
    <div className="ck">
      <div className="wrap ck-done">
        <span className="ck-done-mark" aria-hidden="true">
          <CircleCheck size={30} strokeWidth={2.25} />
        </span>
        <h1 ref={heading} tabIndex={-1} className="bk-title">
          Thank you, we’ve received your order
        </h1>
        <p className="ck-done-number">
          Order number <strong>{order.order_id}</strong>
        </p>
        <div className="ck-done-body">
          <p>
            PayPal has approved your payment of <strong>{money(order.total)}</strong>. We only take it when your order is{' '}
            {fulfilment === 'DELIVERY' ? 'packed for delivery' : `ready to collect from ${where}`}.
          </p>
          {order.requires_approval && <p>Your order includes a pharmacy medicine, so our pharmacist will check it first.</p>}
          <p>
            We’ve emailed the details to <strong className="ck-done-email">{email}</strong>, and we’ll email you again once your order is
            confirmed.
          </p>
          <p>If you have a question about your order, call us and quote the order number.</p>
        </div>
        <Link className="btn btn-navy" to="/shop">
          Back to the shop
        </Link>
      </div>
    </div>
  )
}

// ---------- Page ----------

export function CheckoutPage() {
  const { lines, subtotal } = useBasket()
  const account = useAccount()

  const [contact, setContact] = useState({ name: '', email: '', phone: '' })
  const [fulfilment, setFulfilment] = useState<Fulfilment>('DELIVERY')
  const [collectFrom, setCollectFrom] = useState<Branch | ''>('')
  const [shipping, setShipping] = useState<AddressForm>(EMPTY_ADDRESS)
  const [billingSame, setBillingSame] = useState(true)
  const [billing, setBilling] = useState<AddressForm>(EMPTY_ADDRESS)
  const [errors, setErrors] = useState<Errors>({})
  const [step, setStep] = useState<'details' | 'pay'>('details')
  const [priced, setPriced] = useState<CheckoutOrder | null>(null)
  const [quote, setQuote] = useState<DeliveryQuote | null>(null)
  const [quoting, setQuoting] = useState(false)
  const [quoteFailed, setQuoteFailed] = useState(false)
  const [service, setService] = useState<DeliveryService>(DEFAULT_SERVICE)
  const [code, setCode] = useState('')
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [checkingCode, setCheckingCode] = useState(false)
  const [problem, setProblem] = useState<CheckoutError | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [placed, setPlaced] = useState<{ order: AuthorizedOrder; fulfilment: Fulfilment; branch: Branch; email: string } | null>(null)
  const problemShown = useRef(false)
  const payHeading = useRef<HTMLHeadingElement>(null)

  // Fill in what we know about a signed-in customer, without overwriting anything typed.
  const knownName = account.profile.user?.name ?? ''
  useEffect(() => {
    setContact((c) => ({ ...c, name: c.name || knownName, email: c.email || account.email || '' }))
  }, [knownName, account.email])

  useEffect(() => {
    if (step === 'pay') payHeading.current?.focus()
  }, [step])

  const branch: Branch = fulfilment === 'COLLECTION' && collectFrom ? collectFrom : DELIVERY_BRANCH
  const request = useMemo<CheckoutRequest>(() => {
    const ship = fulfilment === 'DELIVERY' ? toAddress(shipping) : undefined
    return {
      name: tidy(contact.name),
      email: contact.email.trim().toLowerCase(),
      phone: tidy(contact.phone) || undefined,
      fulfilment,
      branch,
      shipping_address: ship,
      delivery_service: ship ? service : undefined,
      billing_address: fulfilment === 'DELIVERY' && billingSame ? ship! : toAddress(billing),
      items: lines.map((l) => ({ product_id: Number(l.id), quantity: l.qty, questionnaire: l.questionnaire })),
      coupon_code: coupon?.code,
    }
  }, [contact, fulfilment, branch, shipping, service, billingSame, billing, lines, coupon])

  // The chosen delivery option from the quote (a local address only ever gets LOCAL).
  const option = quote ? (quote.local ? quote.options[0] : quote.options.find((o) => o.service === service)) : undefined
  const quoted: Figures | null =
    quote && option
      ? {
          subtotal: quote.subtotal,
          discount: coupon?.discount ?? '0',
          delivery_charge: option.charge,
          total: (Number(quote.subtotal) - Number(coupon?.discount ?? 0) + Number(option.charge)).toFixed(2),
        }
      : null
  // Collection needs no delivery choice; delivery waits for the options before PayPal shows. A discount code
  // being checked could change the total, so PayPal waits for that too.
  const readyToPay = (fulfilment === 'COLLECTION' || !!option) && !checkingCode

  if (placed) return <Placed {...placed} />

  if (!ECOMMERCE_ENABLED)
    return (
      <Shell>
        <div className="bk-empty">
          <h2 className="bk-empty-title">Online checkout isn’t open yet</h2>
          <p>You can still browse the shop and see our prices.</p>
          <Link className="btn btn-navy" to="/shop">
            Browse the shop
          </Link>
        </div>
      </Shell>
    )

  if (lines.length === 0)
    return (
      <Shell>
        <div className="bk-empty">
          <h2 className="bk-empty-title">Your basket is empty</h2>
          <p>Add something from the shop, then come back here to pay.</p>
          <Link className="btn btn-navy" to="/shop">
            Browse the shop
          </Link>
        </div>
      </Shell>
    )

  const setC = (k: keyof typeof contact) => (v: string) => setContact((c) => ({ ...c, [k]: v }))
  const editing = step === 'details'

  function validate(): Errors {
    const e: Errors = {}
    if (!tidy(contact.name)) e.name = 'Enter your name.'
    if (!contact.email.trim()) e.email = 'Enter your email address.'
    else if (!EMAIL_RE.test(contact.email.trim())) e.email = 'Enter an email address like name@example.com.'
    if (contact.phone.trim() && !PHONE_RE.test(contact.phone.trim())) e.phone = 'Enter a phone number, or leave it blank.'
    if (fulfilment === 'COLLECTION' && !collectFrom) e.branch = 'Choose where you’ll collect from.'
    if (fulfilment === 'DELIVERY') Object.assign(e, addressErrors(shipping, 'shipping'))
    if (fulfilment === 'COLLECTION' || !billingSame) Object.assign(e, addressErrors(billing, 'billing'))
    return e
  }

  function toPayment(e: FormEvent) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) {
      // Move focus to the first field with a problem.
      window.setTimeout(() => (document.querySelector('.ck-form [aria-invalid="true"]') as HTMLElement | null)?.focus(), 0)
      return
    }
    setProblem(null)
    setNotice(null)
    setPriced(null)
    setStep('pay')
    if (fulfilment === 'DELIVERY') loadQuote()
    // Now we know their email, so check whether they've used the code before. This also picks up a code
    // they typed without pressing Apply.
    if (coupon || code.trim()) applyCode(coupon?.code ?? code, true)
  }

  function applyCode(typed: string, continuing = false) {
    setCodeError(null)
    if (!typed.trim()) return setCodeError('Enter your discount code.')
    setCheckingCode(true)
    const email = request.email
    checkCoupon(
      typed.trim(),
      request.items.map(({ product_id, quantity }) => ({ product_id, quantity })),
      EMAIL_RE.test(email) ? email : undefined,
    )
      .then((found) => {
        setCoupon(found)
        setCode('')
        setPriced(null)
        setNotice(null)
        setProblem((p) => (p?.coupon ? null : p))
      })
      .catch((err) => {
        const refused = err instanceof CheckoutError && err.coupon
        // One that's already on the order stays on if we just couldn't check it: the order checks it again.
        if (coupon && !refused) return
        const message = err instanceof CheckoutError ? err.message : 'We couldn’t check your code. Try again in a moment.'
        setCoupon(null)
        setCode(typed)
        setCodeError(message)
        // They've moved on to paying, and the box may be off the screen, so say it there too.
        if (continuing) setNotice(message + NO_CODE)
      })
      .finally(() => setCheckingCode(false))
  }

  function chooseService(s: DeliveryService) {
    setService(s)
    // Prices from an order they started and didn't pay for no longer apply.
    setPriced(null)
  }

  function removeCode() {
    setCoupon(null)
    setPriced(null)
  }

  /** The code stopped working between applying it and paying. It comes off, and they decide whether to go on. */
  function dropCode(err: CheckoutError) {
    removeCode()
    setCode(coupon?.code ?? '')
    setCodeError(err.message)
    const message = `${err.message} We’ve taken the code off your order, so your total has changed.${NO_CODE}`
    showProblem(new CheckoutError(err.status, message, [], false, true))
  }

  // The delivery options for the address, so the customer chooses before PayPal opens.
  // The order works the charge out again from the service it's sent.
  function loadQuote() {
    setQuote(null)
    setQuoteFailed(false)
    setQuoting(true)
    // Prices only: the health answers aren't needed (or sent) until the order is placed.
    quoteDelivery(
      request.shipping_address!.postcode,
      request.items.map(({ product_id, quantity }) => ({ product_id, quantity })),
    )
      .then(setQuote)
      .catch((err) => {
        setQuoteFailed(true)
        if (err instanceof CheckoutError && err.lines.length) showProblem(err)
      })
      .finally(() => setQuoting(false))
  }

  function showProblem(err: unknown) {
    problemShown.current = true
    setProblem(err instanceof CheckoutError ? err : new CheckoutError(0, 'Something went wrong with the payment. Try again in a moment.'))
  }

  const nameFor = (id: number) => lines.find((l) => l.id === String(id))?.name ?? `Product ${id}`

  return (
    <Shell>
      <div className="bk-grid ck-grid">
        <form className="ck-form" onSubmit={toPayment} noValidate>
          {problem && (
            <Alert>
              <p>{problem.message}</p>
              {problem.lines.length > 0 && (
                <>
                  <ul className="ck-problems">
                    {problem.lines.map((p) => (
                      <li key={p.product_id}>
                        {nameFor(p.product_id)} {PROBLEM_TEXT[p.problem](p)}.
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link to="/basket">Update your basket</Link> and try again.
                  </p>
                </>
              )}
            </Alert>
          )}

          <fieldset className="ck-fieldset" disabled={!editing}>
            {/* A disabled fieldset disables everything in it except its first legend, so the
                Change button lives there to stay usable while the details are locked. */}
            {!editing && (
              <legend className="ck-change">
                <button type="button" className="acct-link ck-edit" onClick={() => setStep('details')}>
                  <PencilLine aria-hidden="true" size={16} /> Change your details
                </button>
              </legend>
            )}
            <Section step={1} title="Your details">
              <TextField label="Your name" value={contact.name} onChange={setC('name')} error={errors.name} autoComplete="name" maxLength={100} />
              <div className="ck-pair">
                <TextField
                  label="Email address"
                  type="email"
                  inputMode="email"
                  spellCheck={false}
                  value={contact.email}
                  onChange={setC('email')}
                  error={errors.email}
                  autoComplete="email"
                  maxLength={254}
                />
                <TextField label="Phone" optional type="tel" value={contact.phone} onChange={setC('phone')} error={errors.phone} autoComplete="tel" maxLength={20} />
              </div>
            </Section>

            <Section step={2} title="Delivery or collection">
              <fieldset className="su-radios ck-choice">
                <legend className="visually-hidden">How you’d like your order</legend>
                {(
                  [
                    ['DELIVERY', 'Deliver it to me', `To an address in the UK. ${DELIVERY_HINT}`],
                    ['COLLECTION', 'Collect from a pharmacy', 'From Lowdham or Calverton.'],
                  ] as const
                ).map(([value, label, hint]) => (
                  <label key={value} className={`su-radio ${fulfilment === value ? 'is-checked' : ''}`}>
                    <input type="radio" name="fulfilment" value={value} checked={fulfilment === value} onChange={() => setFulfilment(value)} />
                    <span>
                      <span className="su-radio-label">{label}</span>
                      <span className="su-radio-hint">{hint}</span>
                    </span>
                  </label>
                ))}
              </fieldset>

              {fulfilment === 'COLLECTION' ? (
                <fieldset className="su-radios ck-choice" aria-invalid={!!errors.branch} aria-describedby={errors.branch ? 'ck-branch-error' : undefined}>
                  <legend>Collect from</legend>
                  {branches.map((b) => (
                    <label key={b.id} className={`su-radio ${collectFrom === b.id ? 'is-checked' : ''}`}>
                      <input type="radio" name="branch" value={b.id} checked={collectFrom === b.id} onChange={() => setCollectFrom(b.id as Branch)} />
                      <span>
                        <span className="su-radio-label">{b.name}</span>
                        <span className="su-radio-hint">
                          {b.street}, {b.town} {b.postcode}
                        </span>
                      </span>
                    </label>
                  ))}
                  {errors.branch && (
                    <p id="ck-branch-error" className="acct-error">
                      {errors.branch}
                    </p>
                  )}
                </fieldset>
              ) : (
                <>
                  <h3 className="ck-sub">Delivery address</h3>
                  <AddressFields value={shipping} onChange={setShipping} errors={errors} prefix="shipping" section="shipping" />
                </>
              )}
            </Section>

            <Section step={3} title="Billing address">
              {fulfilment === 'DELIVERY' && (
                <label className="su-check ck-same">
                  <input type="checkbox" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} />
                  <span>Same as the delivery address</span>
                </label>
              )}
              {(fulfilment === 'COLLECTION' || !billingSame) && (
                <AddressFields value={billing} onChange={setBilling} errors={errors} prefix="billing" section="billing" />
              )}
            </Section>
          </fieldset>

          {editing ? (
            <button type="submit" className="btn btn-navy ck-continue">
              Continue to payment
            </button>
          ) : (
            <section className="ck-section ck-pay" aria-labelledby="ck-pay-title">
              <h2 id="ck-pay-title" ref={payHeading} tabIndex={-1} className="ck-section-title">
                Payment
              </h2>
              <p className="ck-pay-intro">
                <Lock aria-hidden="true" size={16} /> Pay with PayPal or a debit or credit card. The payment is held, and we only take it
                when your order is ready.
              </p>
              {fulfilment === 'DELIVERY' && (
                <DeliveryChoice quote={quote} quoting={quoting} failed={quoteFailed} service={service} onChange={chooseService} onRetry={loadQuote} />
              )}
              {checkingCode && <p className="ck-delivery-wait">Checking your discount code…</p>}
              {notice && (
                <p className="acct-notice" role="status">
                  {notice}
                </p>
              )}
              {!readyToPay ? null : PAYPAL_CLIENT_ID ? (
                <div className="ck-paypal">
                  <PayPalScriptProvider
                    options={{ clientId: PAYPAL_CLIENT_ID, currency: 'GBP', intent: 'authorize', components: 'buttons', locale: 'en_GB' }}
                  >
                    <PayPalButtons
                      style={{ layout: 'vertical', color: 'gold', shape: 'rect', label: 'pay', height: 48 }}
                      forceReRender={[request]}
                      createOrder={async () => {
                        problemShown.current = false
                        setProblem(null)
                        setNotice(null)
                        try {
                          const order = await createCheckoutOrder(request)
                          setPriced(order)
                          return order.paypal_order_id
                        } catch (err) {
                          if (err instanceof CheckoutError && err.coupon) {
                            dropCode(err)
                            throw err
                          }
                          showProblem(err)
                          // The address's options changed since the quote (e.g. local delivery
                          // couldn't be confirmed): fetch them again.
                          if (err instanceof CheckoutError && err.status === 409 && !err.lines.length) loadQuote()
                          throw err
                        }
                      }}
                      onApprove={async (data, actions) => {
                        try {
                          const order = await authorizeCheckoutOrder(data.orderID)
                          clearBasket()
                          setPlaced({ order, fulfilment, branch, email: request.email })
                        } catch (err) {
                          if (err instanceof CheckoutError && err.restart) {
                            setNotice('PayPal couldn’t use that payment method. Choose another way to pay.')
                            return actions.restart()
                          }
                          if (err instanceof CheckoutError && err.coupon) return dropCode(err)
                          showProblem(err)
                        }
                      }}
                      onCancel={() => setNotice('You closed PayPal before paying. Nothing has been taken, so you can try again.')}
                      onError={() => {
                        if (!problemShown.current)
                          showProblem(new CheckoutError(0, 'PayPal ran into a problem. Nothing has been taken. Try again, or call us to order.'))
                      }}
                    />
                  </PayPalScriptProvider>
                </div>
              ) : (
                <p className="acct-alert">Online payment isn’t set up on this site yet. Call us to place your order.</p>
              )}
            </section>
          )}
        </form>

        <Summary
          lines={lines}
          subtotal={subtotal}
          fulfilment={fulfilment}
          priced={priced ?? (step === 'pay' ? quoted : null)}
          quoting={quoting}
          deliveryLabel={option?.label}
          coupon={coupon}
          discountCode={
            <DiscountCode
              coupon={coupon}
              code={code}
              error={codeError}
              checking={checkingCode}
              onCode={(v) => {
                setCode(v)
                setCodeError(null)
              }}
              onApply={() => applyCode(code)}
              onRemove={removeCode}
            />
          }
        />
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="bk ck">
      <header className="bk-head">
        <div className="wrap">
          <nav className="shop-crumbs" aria-label="Breadcrumb">
            <Link to="/basket">
              <ArrowLeft aria-hidden="true" size={16} /> Basket
            </Link>
            <span aria-current="page">Checkout</span>
          </nav>
          <h1 className="bk-title">Checkout</h1>
        </div>
      </header>
      <div className="wrap bk-body">{children}</div>
    </div>
  )
}
