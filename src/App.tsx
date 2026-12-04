import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, Route, Routes, useLocation, useOutletContext } from 'react-router-dom'
import { Header } from './components/Header'
import { Contact, Footer, Hero, Prescriptions, Services, Shop } from './components/Sections'
import { NotFound, ServicePage, ServicesIndex } from './components/ServicePages'
import type { Product } from './data/site'

interface BasketContext {
  basket: Record<string, number>
  add: (p: Product) => void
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
  // Local-only basket until e-commerce is wired up.
  const [basket, setBasket] = useState<Record<string, number>>({})
  const [notice, setNotice] = useState('')
  const timer = useRef<number | undefined>(undefined)

  const add = useCallback((p: Product) => {
    setBasket((b) => ({ ...b, [p.id]: (b[p.id] ?? 0) + 1 }))
    setNotice(`Added ${p.name}, ${p.size} to your basket`)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 3200)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const count = Object.values(basket).reduce((a, b) => a + b, 0)

  return (
    <>
      <ScrollManager />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header basketCount={count} />
      <main id="main">
        <Outlet context={{ basket, add } satisfies BasketContext} />
      </main>
      <Footer />
      <p className={`toast ${notice ? 'is-shown' : ''}`} role="status" aria-live="polite">
        {notice}
      </p>
    </>
  )
}

function HomePage() {
  const { basket, add } = useOutletContext<BasketContext>()
  useEffect(() => {
    document.title = 'Glad Pharmacy · Lowdham & Calverton'
  }, [])
  return (
    <>
      <Hero />
      <Services />
      <Prescriptions />
      <Shop onAdd={add} added={basket} />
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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
