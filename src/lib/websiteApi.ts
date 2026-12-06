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
