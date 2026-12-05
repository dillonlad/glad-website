/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the glad-pharmacy-chatbot API, e.g. https://api.example.com (no trailing slash needed). */
  readonly VITE_API_URL?: string
  /** WEBSITE_API_KEY on the API. Shipped in the browser bundle, so it is public: it only deters casual abuse. */
  readonly VITE_WEBSITE_API_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
