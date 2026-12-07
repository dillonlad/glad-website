import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AskDialog } from './components/AskDialog'
import { DialogsContext } from './components/askContext'
import { MaintenanceDialog } from './components/MaintenanceDialog'
import { SignupDialog } from './components/SignupDialog'
import { MAINTENANCE } from './lib/flags'
import { Header } from './components/Header'
import { AppPromo, Contact, Footer, Hero, Prescriptions, Services, Shop } from './components/Sections'
import { BlogIndex, BlogPost } from './components/BlogPages'
import { NotFound, ServicePage, ServicesIndex } from './components/ServicePages'
import { ProductPage } from './components/shop/ProductPage'
import { ShopPage } from './components/shop/ShopPage'
import type { Product } from './data/site'
import { headTags, pageMeta } from './lib/seo'

interface BasketContext {
  basket: Record<string, number>
  add: (p: Product) => void
}

/** Keeps the title, description, canonical link, social tags and structured data in step with the route. */
function HeadManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    const meta = pageMeta(pathname)
    document.title = meta.title
    document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove())
    document.head.insertAdjacentHTML('beforeend', headTags(meta))
  }, [pathname])
  return null
}

/** Scroll to #hash targets after navigation (including /#services from another page), else to the top. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function Layout() {
  // The online shop isn't live yet, so "Add to basket" explains that instead of adding.
  // When e-commerce is wired up, put the basket update back in `add`.
  const [basket] = useState<Record<string, number>>({})
  const dialog = useRef<HTMLDialogElement>(null)

  const add = useCallback(() => {
    dialog.current?.showModal()
  }, [])

  const askDialog = useRef<HTMLDialogElement>(null)
  const signupDialog = useRef<HTMLDialogElement>(null)
  const maintenanceDialog = useRef<HTMLDialogElement>(null)
  // In maintenance mode every form button opens the maintenance message instead (see lib/flags.ts).
  const dialogs = useMemo(
    () =>
      MAINTENANCE
        ? { openAsk: () => maintenanceDialog.current?.showModal(), openSignup: () => maintenanceDialog.current?.showModal() }
        : { openAsk: () => askDialog.current?.showModal(), openSignup: () => signupDialog.current?.showModal() },
    [],
  )

  const count = Object.values(basket).reduce((a, b) => a + b, 0)

  return (
    <DialogsContext.Provider value={dialogs}>
      <HeadManager />
      <ScrollManager />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header basketCount={count} />
      <main id="main">
        <Outlet context={{ basket, add } satisfies BasketContext} />
      </main>
      <Footer />
      <dialog
        ref={dialog}
        className="shop-dialog"
        aria-labelledby="shop-dialog-title"
        aria-describedby="shop-dialog-text"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close()
        }}
      >
        <h2 id="shop-dialog-title" className="shop-dialog-title">
          Our online shop isn’t ready yet!
        </h2>
        <p id="shop-dialog-text">We’re working on it as fast as possible...</p>
        <form method="dialog">
          <button type="submit" className="btn btn-navy" autoFocus>
            OK
          </button>
        </form>
      </dialog>
      {MAINTENANCE ? (
        <MaintenanceDialog ref={maintenanceDialog} />
      ) : (
        <>
          <AskDialog ref={askDialog} />
          <SignupDialog ref={signupDialog} />
        </>
      )}
    </DialogsContext.Provider>
  )
}

function HomePage() {
  return (
    <>
      <Hero />
      <Services />
      <Prescriptions />
      <AppPromo />
      <Shop />
      <Contact />
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesIndex />} />
        <Route path="services/:slug" element={<ServicePage />} />
        <Route path="blog" element={<BlogIndex />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="shop/product/:slug" element={<ProductPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
