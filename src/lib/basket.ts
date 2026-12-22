// The basket lives in the browser (localStorage), so it survives reloads and needs no account.
// Nothing here is trusted at checkout: the server will re-price every line from the catalogue.

import { useSyncExternalStore } from 'react'
import { isQuestionnaire, type Questionnaire } from './questionnaire'

export interface BasketItem {
  /** Product id from the shop API (or the home page's featured list). */
  id: string
  name: string
  /** Unit price in pounds, VAT included, as shown when it was added. */
  price: number
  image?: string | null
  /** Product page, when there is one. */
  href?: string
  /** Pharmacy medicine: the pharmacist checks the order. */
  pharmacyOnly?: boolean
  /** Most of this product one order may hold. */
  maxPerOrder?: number | null
  /** Pharmacy medicines: the consultation answers, given before it went in the basket. */
  questionnaire?: Questionnaire
}

/** What the layout hands its pages (React Router outlet context). */
export interface ShopOutlet {
  /** Adds an item. A pharmacy medicine without answers opens the questions first. */
  add: (item: BasketItem) => void
  /** Opens the questions for a pharmacy medicine already in the basket that has no answers. */
  answerQuestions: (item: BasketItem) => void
}

export interface BasketLine extends BasketItem {
  qty: number
}

const KEY = 'glad-basket-v1'
/** Ceiling for any one line when the product sets no limit of its own. */
export const DEFAULT_MAX_QTY = 10

const EMPTY: BasketLine[] = []
let cachedRaw: string | null = null
let cachedLines: BasketLine[] = EMPTY
const listeners = new Set<() => void>()

export const maxQty = (item: BasketItem) => Math.max(1, Math.min(item.maxPerOrder ?? DEFAULT_MAX_QTY, DEFAULT_MAX_QTY))

function isLine(x: unknown): x is BasketLine {
  const l = x as BasketLine
  return (
    !!l &&
    typeof l.id === 'string' &&
    typeof l.name === 'string' &&
    Number.isFinite(l.price) &&
    l.price > 0 &&
    Number.isInteger(l.qty) &&
    l.qty > 0 &&
    (l.questionnaire === undefined || isQuestionnaire(l.questionnaire))
  )
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function snapshot(): BasketLine[] {
  const raw = readRaw()
  if (raw === cachedRaw) return cachedLines
  cachedRaw = raw
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cachedLines = Array.isArray(parsed) ? parsed.filter(isLine) : EMPTY
  } catch {
    cachedLines = EMPTY
  }
  return cachedLines
}

function write(lines: BasketLine[]) {
  try {
    if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines))
    else localStorage.removeItem(KEY)
  } catch {
    // Private mode or storage full: the basket simply won't persist.
  }
  cachedRaw = readRaw()
  cachedLines = lines.length ? lines : EMPTY
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Keeps tabs in step: adding in one tab updates the basket count in another.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** Adds one (or `qty`) of an item, up to its per-order limit. `atLimit`: the limit stopped it going up. */
export function addToBasket(item: BasketItem, qty = 1): { qty: number; atLimit: boolean } {
  const lines = snapshot()
  const existing = lines.find((l) => l.id === item.id)
  const next = Math.min((existing?.qty ?? 0) + qty, maxQty(item))
  write(
    existing ? lines.map((l) => (l.id === item.id ? { ...l, ...item, qty: next } : l)) : [...lines, { ...item, qty: next }],
  )
  return { qty: next, atLimit: next === (existing?.qty ?? 0) }
}

export function setQuantity(id: string, qty: number) {
  const lines = snapshot()
  write(
    qty <= 0
      ? lines.filter((l) => l.id !== id)
      : lines.map((l) => (l.id === id ? { ...l, qty: Math.min(Math.floor(qty), maxQty(l)) } : l)),
  )
}

export const removeFromBasket = (id: string) => setQuantity(id, 0)

/** Saves the consultation answers for a line already in the basket. */
export function setQuestionnaire(id: string, questionnaire: Questionnaire) {
  write(snapshot().map((l) => (l.id === id ? { ...l, questionnaire } : l)))
}

/** The basket line for a product, if it's there. */
export const basketLine = (id: string) => snapshot().find((l) => l.id === id)

/** Every set of answers in the basket, oldest first: what the next questions can be filled in from. */
export const basketQuestionnaires = () => snapshot().flatMap((l) => (l.questionnaire ? [l.questionnaire] : []))

export function useBasket() {
  const lines = useSyncExternalStore(subscribe, snapshot, () => EMPTY)
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0)
  return { lines, count, subtotal }
}

/** Empties the basket (after an order is placed). */
export const clearBasket = () => write([])
