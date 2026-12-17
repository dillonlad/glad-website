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
