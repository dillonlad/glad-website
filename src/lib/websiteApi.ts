import type { Questionnaire } from './questionnaire'
import { useRef } from 'react'

// Client for the glad-pharmacy-chatbot /website router.
// Validation rules mirror routers/website/data_structures.py so people see errors before sending.

export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
export const PHONE_PATTERN = /^\+?[0-9 ()-]{7,20}$/
export const UK_POSTCODE_PATTERN = /^[A-Za-z]{1,2}[0-9][A-Za-z0-9]? ?[0-9][A-Za-z]{2}$/

/** Modulus 11 check digit, as defined by NHS Digital. Expects 10 digits with no spaces. */
export function nhsNumberIsValid(digits: string) {
  if (!/^\d{10}$/.test(digits)) return false
  const total = [...digits.slice(0, 9)].reduce((sum, d, i) => sum + Number(d) * (10 - i), 0)
  let check = 11 - (total % 11)
  if (check === 11) check = 0
  return check !== 10 && check === Number(digits[9])
}

/**
 * Anti-spam fields for a form: spread `formProps` on the <form>, put a <Honeypot /> at the end of
 * it, then spread `spamFields(form)` into the request body. The timer starts at the first focus,
 * typing or click inside the form (opening the dialog focuses it; focus events don't fire in a
 * background window, hence the others). The API drops submissions that come back too fast or
 * with the honeypot filled in.
 */
export function useSpamCheck() {
  const startedAt = useRef<number | null>(null)
  const start = () => {
    startedAt.current ??= Date.now()
  }
  return {
    formProps: { onFocus: start, onInput: start, onPointerDown: start },
    spamFields: (form: HTMLFormElement | null) => ({
      website: (form?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '',
      elapsed_ms: startedAt.current === null ? 0 : Date.now() - startedAt.current,
    }),
    /** Call after a successful send so the next submission is timed afresh. */
    reset: () => {
      startedAt.current = null
    },
  }
}

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
const API_KEY = import.meta.env.VITE_WEBSITE_API_KEY

/** POSTs JSON to `${VITE_API_URL}/website${path}`. Throws on any non-2xx response. */
export async function postWebsite(path: string, body: unknown) {
  if (!API_URL || !API_KEY) throw new Error('Website API is not configured (VITE_API_URL / VITE_WEBSITE_API_KEY).')
  const res = await fetch(`${API_URL}/website${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-access-key': API_KEY },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`POST /website${path} failed: ${res.status} ${await res.text().catch(() => '')}`)
}

/** GET/PUT /website/user: the signed-in customer's account row. name is null until they save it. */
export interface WebsiteUser {
  name: string | null
  created: string
}

/** Calls /website/user with the customer's Cognito access token. Throws with .status on failure. */
export async function websiteUser(token: string, name?: string): Promise<WebsiteUser> {
  if (!API_URL || !API_KEY) throw Object.assign(new Error('Website API is not configured.'), { status: 0 })
  const res = await fetch(`${API_URL}/website/user`, {
    method: name === undefined ? 'GET' : 'PUT',
    headers: {
      'x-access-key': API_KEY,
      Authorization: `Bearer ${token}`,
      ...(name === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: name === undefined ? undefined : JSON.stringify({ name }),
  })
  if (!res.ok) throw Object.assign(new Error(`${name === undefined ? 'GET' : 'PUT'} /website/user failed: ${res.status}`), { status: res.status })
  return (await res.json()) as WebsiteUser
}

// ---------- Checkout (POST /website/checkout/...) ----------

export interface CheckoutAddress {
  name: string
  line_1: string
  line_2?: string
  town?: string
  city?: string
  postcode: string
}

export interface CheckoutRequest {
  name: string
  email: string
  phone?: string
  fulfilment: 'DELIVERY' | 'COLLECTION'
  branch: 'lowdham' | 'calverton'
  shipping_address?: CheckoutAddress
  delivery_service?: DeliveryService
  billing_address: CheckoutAddress
  items: { product_id: number; quantity: number; questionnaire?: Questionnaire }[]
  coupon_code?: string
}

/** A discount code that can be used on this basket. The discount is off the items, not the delivery. */
export interface Coupon {
  code: string
  discount_percent: string
  one_per_customer: boolean
  subtotal: string
  discount: string
}

export interface CheckoutOrder {
  order_id: number
  paypal_order_id: string
  status: string
  items: { product_id: number; name: string; quantity: number; unit_price: string; line_total: string }[]
  subtotal: string
  discount: string
  coupon_code: string | null
  delivery_charge: string
  total: string
  requires_approval: boolean
  delivery_service?: DeliveryService | null
}

/** LOCAL: our own delivery, within 5 miles of a pharmacy. The rest are Royal Mail. */
export type DeliveryService = 'LOCAL' | 'FIRST_CLASS' | 'SECOND_CLASS' | 'SECOND_CLASS_SIGNED'

export interface DeliveryOption {
  service: DeliveryService
  label: string
  description: string
  charge: string
  /** Before any free-delivery discount. */
  full_price: string
}

/** Delivery options for a basket and postcode, cheapest first. local: only our own delivery. */
export interface DeliveryQuote {
  subtotal: string
  local: boolean
  options: DeliveryOption[]
  free_delivery_over: string
}

export interface AuthorizedOrder {
  order_id: number
  status: string
  total: string
  requires_approval: boolean
  created: string
}

export type LineProblem = {
  product_id: number
  problem: 'not_found' | 'out_of_stock' | 'no_price' | 'too_many' | 'not_enough_stock' | 'questionnaire_required'
  available: number | null
}

/** A failed checkout call. detail is the API's message; lines, restart and coupon come with some failures. */
export class CheckoutError extends Error {
  status: number
  lines: LineProblem[]
  restart: boolean
  /** The discount code can't be used, and message says why. */
  coupon: boolean
  constructor(status: number, message: string, lines: LineProblem[] = [], restart = false, coupon = false) {
    super(message)
    this.status = status
    this.lines = lines
    this.restart = restart
    this.coupon = coupon
  }
}

async function checkoutCall<T>(path: string, body?: unknown): Promise<T> {
  if (!API_URL || !API_KEY) throw new CheckoutError(0, 'Online checkout isn’t set up on this site.')
  let res: Response
  try {
    res = await fetch(`${API_URL}/website/checkout${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-access-key': API_KEY },
      body: JSON.stringify(body ?? {}),
    })
  } catch {
    throw new CheckoutError(0, 'We couldn’t reach our checkout. Check your connection and try again.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = data?.detail
    const message =
      typeof detail === 'string'
        ? detail
        : typeof detail?.message === 'string'
          ? detail.message
          : res.status === 422
            ? 'Some of your details weren’t accepted. Check them and try again.'
            : 'Something went wrong with the checkout. Try again in a moment.'
    throw new CheckoutError(res.status, message, Array.isArray(detail?.lines) ? detail.lines : [], !!detail?.restart, !!detail?.coupon)
  }
  return data as T
}

export const quoteDelivery = (postcode: string, items: CheckoutRequest['items']) =>
  checkoutCall<DeliveryQuote>('/delivery-quote', { postcode, items })
/** Whether a discount code can be used. Without an email, whether they've used it before isn't checked. */
export const checkCoupon = (code: string, items: CheckoutRequest['items'], email?: string) =>
  checkoutCall<Coupon>('/coupon', { code, items, email })
export const createCheckoutOrder = (request: CheckoutRequest) => checkoutCall<CheckoutOrder>('/order', request)
export const authorizeCheckoutOrder = (paypalOrderId: string) =>
  checkoutCall<AuthorizedOrder>(`/order/${encodeURIComponent(paypalOrderId)}/authorize`)
