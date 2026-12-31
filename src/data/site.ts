// Facts taken from gladpharmacy.co.uk (December 2026). Keep this file the single
// source of business truth until the content comes from the glad-pharmacy-chatbot API.

/** Opening hours per weekday, 0 = Sunday … 6 = Saturday. Minutes after midnight, or null when closed. */
export type DayHours = [open: number, close: number] | null
export type WeekHours = DayHours[]

export interface Branch {
  id: 'lowdham' | 'calverton'
  name: string
  shortName: string
  street: string
  town: string
  postcode: string
  phoneDisplay: string
  phoneHref: string
  gphc: string
  hours: WeekHours
  hoursSummary: string[]
}

const h = (open: number, close: number): [number, number] => [open * 60, close * 60]

export const branches: Branch[] = [
  {
    id: 'lowdham',
    name: 'Lowdham Pharmacy',
    shortName: 'Lowdham',
    street: '49 Main Street',
    town: 'Lowdham, Nottingham',
    postcode: 'NG14 7AB',
    phoneDisplay: '0115 966 3228',
    phoneHref: 'tel:+441159663228',
    gphc: '1035688',
    hours: [null, h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 13)],
    hoursSummary: ['Mon–Fri 9am–6pm', 'Sat 9am–1pm', 'Sun closed'],
  },
  {
    id: 'calverton',
    name: 'Glad Pharmacy Calverton',
    shortName: 'Calverton',
    street: '3–5 St. Wilfrids Square',
    town: 'Calverton, Nottingham',
    postcode: 'NG14 6FP',
    phoneDisplay: '0115 965 2377',
    phoneHref: 'tel:+441159652377',
    gphc: '1089938',
    hours: [null, h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 13)],
    hoursSummary: ['Mon–Fri 9am–6pm', 'Sat 9am–1pm', 'Sun closed'],
  },
]

/** A date when one or both branches keep different hours. */
export interface HoursException {
  /** UK date, YYYY-MM-DD. */
  date: string
  /** What the day is called on the site, for example "Boxing Day". */
  name: string
  /** The footnote its asterisk points to, for example "Bank holiday hours". */
  note: string
  /** That day's hours for each branch affected: h(open, close) on the 24-hour clock, or null for closed all day.
   * Leave a branch out if it keeps its usual hours. */
  hours: Partial<Record<Branch['id'], DayHours>>
}

const BANK_HOLIDAY = 'Bank holiday hours'

/** Exceptions to the weekly hours above. Add a line per date, then redeploy the site.
 * Each one shows from two weeks before until the end of its week, then disappears by itself. It also
 * changes the open/closed status, the times the collection page offers, and the hours Google reads. */
export const hoursExceptions: HoursException[] = [
  { date: '2026-12-25', name: 'Christmas Day', note: BANK_HOLIDAY, hours: { lowdham: null, calverton: null } },
  { date: '2026-12-26', name: 'Boxing Day', note: BANK_HOLIDAY, hours: { lowdham: null, calverton: h(9, 13) } },
  { date: '2026-12-28', name: 'Bank holiday', note: BANK_HOLIDAY, hours: { lowdham: null, calverton: null } },
  { date: '2027-01-01', name: 'New Year’s Day', note: BANK_HOLIDAY, hours: { lowdham: null, calverton: null } },
]

/** Small print shown under the opening hours. Both branches close at 1pm on Saturdays, so this is weekdays only. */
export const lunchNote = 'Weekdays 1–2pm: some services may not be available while the team has lunch.'

export const links = {
  whatsapp: 'https://wa.me/message/OCKI47GMGYRFM1',
  facebook: 'https://www.facebook.com/lowdhampharmacy/',
  booking: 'https://app.gladpharmacy.uk/pharmacy-service',
  petMarketplace: 'https://app.gladpharmacy.co.uk/marketplace',
  /** App&Tap smart link: sends phones to the right app store for the Glad Pharmacy app. Same URL as the QR code. */
  appDownload: 'https://appandtap.com/download-app/a01c724c-0467-4e1a-8323-b3615e602f3c',
  superintendent: 'https://www.pharmacyregulation.org/registers/pharmacist/2034712',
  gphcPharmacy: (n: string) => `https://www.pharmacyregulation.org/registers/pharmacy/${n}`,
  directions: (b: Branch) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.street}, ${b.town} ${b.postcode}`)}`,
}

export const pharmacyFirstConditions = [
  'Sinusitis',
  'Sore throat',
  'Earache',
  'Infected insect bites',
  'Impetigo',
  'Shingles',
  'Urinary tract infections (women)',
]

export interface Product {
  id: string
  name: string
  size: string
  price: number
  category: string
}

export const regulatory = {
  superintendent: { name: 'Girish Lad', gphc: '2034712' },
  company: 'G.M. Lad Ltd',
}

