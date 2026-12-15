/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the glad-pharmacy-chatbot API, e.g. https://api.example.com (no trailing slash needed). */
  readonly VITE_API_URL?: string
  /** WEBSITE_API_KEY on the API. Shipped in the browser bundle, so it is public: it only deters casual abuse. */
  readonly VITE_WEBSITE_API_KEY?: string
  /** "true" turns the online forms off and shows a maintenance message instead (see lib/flags.ts). */
  readonly VITE_MAINTENANCE?: string
  readonly VITE_ECOMMERCE_ENABLED?: string
  readonly VITE_DEV_ALLOW_OUT_OF_STOCK?: string
  readonly VITE_PAYPAL_CLIENT_ID?: string
  readonly VITE_COGNITO_USER_POOL_ID?: string
  readonly VITE_COGNITO_CLIENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
