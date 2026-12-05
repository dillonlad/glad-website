// Facts taken from gladpharmacy.co.uk (December 2026). Keep this file the single
// source of business truth until the content comes from the glad-pharmacy-chatbot API.

/** Opening hours per weekday, 0 = Sunday … 6 = Saturday. Minutes after midnight, or null when closed. */
export type WeekHours = Array<[open: number, close: number] | null>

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
    hours: [null, h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 18), h(9, 17)],
    hoursSummary: ['Mon–Fri 9am–6pm', 'Sat 9am–5pm', 'Sun closed'],
  },
]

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

export const categories = [
  { name: 'Vitamins & Supplements', href: '#shop' },
  { name: 'Skin Care', href: '#shop' },
  { name: 'Hair & Beauty', href: '#shop' },
  { name: 'Baby Care', href: '#shop' },
  { name: 'Pet Care', href: links.petMarketplace },
]

export const featuredProducts: Product[] = [
  { id: 'allevia-120-15', name: 'Allevia Tablets 120mg', size: '15 tablets', price: 6.49, category: 'Hay fever' },
  { id: 'treathay-120-10', name: 'Treathay Fexofenadine 120mg', size: '10 tablets', price: 3.99, category: 'Hay fever' },
  { id: 'treathay-120-30', name: 'Treathay Fexofenadine 120mg', size: '30 tablets', price: 6.99, category: 'Hay fever' },
  { id: 'thermacare-back-2', name: 'ThermaCare Back Heat Wraps', size: '2 wraps', price: 10.0, category: 'Pain relief' },
  { id: 'tgel-oily-250', name: 'T-Gel Therapeutic Shampoo, Oily Hair', size: '250ml', price: 8.51, category: 'Hair care' },
  { id: 'tgel-125', name: 'T-Gel Therapeutic Shampoo', size: '125ml', price: 6.97, category: 'Hair care' },
]

export const regulatory = {
  superintendent: { name: 'Girish Lad', gphc: '2034712' },
  company: 'G.M. Lad Ltd',
}

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n)
