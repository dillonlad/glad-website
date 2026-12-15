const isOn = (v: string | undefined) => ['true', '1', 'yes'].includes((v ?? '').trim().toLowerCase())

/**
 * VITE_MAINTENANCE=true turns the online forms off: every "Ask your pharmacist" and sign-up
 * button shows a maintenance message (with phone and WhatsApp) instead, and nothing calls the API.
 * Use it to deploy the website without the API. Vite reads it at build time, so rebuild to change it.
 */
export const MAINTENANCE = isOn(import.meta.env.VITE_MAINTENANCE)

/**
 * VITE_ECOMMERCE_ENABLED=true turns the online shop on. Off (the default), "Add to basket"
 * explains the shop isn't ready yet. Pair it with ecommerce_enabled on the API. Build time, like the above.
 */
export const ECOMMERCE_ENABLED = isOn(import.meta.env.VITE_ECOMMERCE_ENABLED)

/**
 * VITE_DEV_ALLOW_OUT_OF_STOCK=true lets out-of-stock products be added to the basket, for testing
 * the basket locally. Only honoured by the dev server (npm run dev): production builds ignore it.
 */
export const DEV_ALLOW_OUT_OF_STOCK = import.meta.env.DEV && isOn(import.meta.env.VITE_DEV_ALLOW_OUT_OF_STOCK)
