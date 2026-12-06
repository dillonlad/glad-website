/**
 * VITE_MAINTENANCE=true turns the online forms off: every "Ask your pharmacist" and sign-up
 * button shows a maintenance message (with phone and WhatsApp) instead, and nothing calls the API.
 * Use it to deploy the website without the API. Vite reads it at build time, so rebuild to change it.
 */
export const MAINTENANCE = ['true', '1', 'yes'].includes((import.meta.env.VITE_MAINTENANCE ?? '').trim().toLowerCase())
