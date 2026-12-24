import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AskDialog } from './components/AskDialog'
import { DialogsContext } from './components/askContext'
import { MaintenanceDialog } from './components/MaintenanceDialog'
import { SignupDialog } from './components/SignupDialog'
import { MAINTENANCE } from './lib/flags'
import { Header } from './components/Header'
import { AppPromo, Contact, Footer, Hero, Prescriptions, Services, Shop } from './components/Sections'
import { BlogIndex, BlogPost } from './components/BlogPages'
import { CheckInPage } from './components/CheckInPage'
import { CollectPage } from './components/CollectPage'
import { NotFound, ServicePage, ServicesIndex } from './components/ServicePages'
import { ProductPage } from './components/shop/ProductPage'
import { ShopPage } from './components/shop/ShopPage'
import { CreateAccountPage, ForgotPasswordPage, NameGate, SignInPage, YourNamePage } from './components/account/AccountPages'
import { BasketPage } from './components/basket/BasketPage'
import { BasketToast, type ToastNote } from './components/basket/BasketToast'
import { QuestionnaireDialog, type QuestionsRequest } from './components/questionnaire/QuestionnaireDialog'
import { addToBasket, basketLine, setQuestionnaire, type BasketItem, type ShopOutlet } from './lib/basket'
import type { Questionnaire } from './lib/questionnaire'
import { headTags, pageMeta } from './lib/seo'

// Loaded only when someone opens /checkout, so the PayPal SDK isn't in every page's download.
const CheckoutPage = lazy(() => import('./components/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })))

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
  // The add buttons themselves are disabled while VITE_ECOMMERCE_ENABLED is off (see shop/shared.tsx).
  const [toast, setToast] = useState<ToastNote | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const put = useCallback((item: BasketItem) => {
    const { qty, atLimit } = addToBasket(item)
    setToast({ key: Date.now(), name: item.name, qty, atLimit })
  }, [])

  // Pharmacy medicines need the consultation questions answered first. One already in the
  // basket with answers just goes up by one: the same answers cover it.
  const [questions, setQuestions] = useState<QuestionsRequest | null>(null)
  const add = useCallback(
    (item: BasketItem) => {
      if (item.pharmacyOnly && !basketLine(item.id)?.questionnaire) setQuestions({ item, mode: 'add' })
      else put(item)
    },
    [put],
  )
  const answerQuestions = useCallback((item: BasketItem) => setQuestions({ item, mode: 'answer' }), [])
  const questionsDone = useCallback(
    (request: QuestionsRequest, answers: Questionnaire) => {
      if (request.mode === 'add') put({ ...request.item, questionnaire: answers })
      else setQuestionnaire(request.item.id, answers)
    },
    [put],
  )
  const questionsClosed = useCallback(() => setQuestions(null), [])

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

  return (
    <DialogsContext.Provider value={dialogs}>
      <HeadManager />
      <ScrollManager />
      <NameGate />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Outlet context={{ add, answerQuestions } satisfies ShopOutlet} />
      </main>
      <Footer />
      <BasketToast note={toast} onClose={closeToast} />
      <QuestionnaireDialog request={questions} onDone={questionsDone} onClose={questionsClosed} />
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
        <Route path="collect" element={<CollectPage />} />
        <Route path="check-in/:site" element={<CheckInPage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="shop/product/:slug" element={<ProductPage />} />
        <Route path="basket" element={<BasketPage />} />
        <Route
          path="checkout"
          element={
            <Suspense fallback={<div className="ck-loading" role="status" aria-label="Loading checkout" />}>
              <CheckoutPage />
            </Suspense>
          }
        />
        <Route path="sign-in" element={<SignInPage />} />
        <Route path="create-account" element={<CreateAccountPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="your-name" element={<YourNamePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
