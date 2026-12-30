import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { branches, type Branch } from '../data/site'
import { MAINTENANCE } from '../lib/flags'
import { formatTime, ukNow } from '../lib/hours'
import { UK_POSTCODE_PATTERN, postWebsite, useSpamCheck } from '../lib/websiteApi'
import { Honeypot } from './Honeypot'
import { PrescriptionDelayDialog } from './PrescriptionDelayDialog'
import { NotFound } from './ServicePages'

// Where the QR code in each shop leads: /check-in/lowdham#k=<key>. Tells the staff someone's here.
// Posts to POST /website/check-in (glad-pharmacy-chatbot), which refuses it without the code's key. The key is
// after the # so it's never sent to the web host or left in its logs. Posters: scripts/check-in-posters.mjs.

/** The API drops anything sent within a second as a bot, and a phone can fill this in that fast. */
const MIN_MS = 1500
/** How long reloading the page still shows they're checked in, rather than asking again. */
const REMEMBER_MS = 60 * 60 * 1000

interface CheckedIn {
  name: string
  minute: number // UK time they checked in, in minutes after midnight
  at: number
  sentByDoctor?: boolean
}
type Field = 'name' | 'postcode'
type Status = 'idle' | 'sending' | 'failed' | 'rejected' | 'old-code'

const t = (s: string) => s.trim().replace(/\s+/g, ' ')
const storageKey = (branch: Branch) => `glad-check-in-${branch.id}`

function remembered(branch: Branch): CheckedIn | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(branch)) ?? 'null') as CheckedIn | null
    return saved && Date.now() - saved.at < REMEMBER_MS ? saved : null
  } catch {
    return null // storage is off, or there's nothing readable in it
  }
}

function remember(branch: Branch, done: CheckedIn | null) {
  try {
    if (done) sessionStorage.setItem(storageKey(branch), JSON.stringify(done))
    else sessionStorage.removeItem(storageKey(branch))
  } catch {
    // Storage is off: reloading will show the form again.
  }
}

export function CheckInPage() {
  const { site } = useParams()
  const branch = branches.find((b) => b.id === site)
  return branch ? <CheckIn key={branch.id} branch={branch} /> : <NotFound />
}

function CheckIn({ branch }: { branch: Branch }) {
  const { hash } = useLocation()
  const key = new URLSearchParams(hash.slice(1)).get('k')
  const [values, setValues] = useState({ name: '', postcode: '' })
  const [sentByDoctor, setSentByDoctor] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [done, setDone] = useState<CheckedIn | null>(() => (typeof window === 'undefined' ? null : remembered(branch)))
  const formRef = useRef<HTMLFormElement>(null)
  const delayRef = useRef<HTMLDialogElement>(null)
  const openedAt = useRef(0)
  const justSent = useRef(false)
  const { formProps, spamFields } = useSpamCheck()

  useEffect(() => {
    openedAt.current = Date.now()
  }, [])

  // The form is replaced by the confirmation: move focus (and the view) to its heading. If their doctor sent
  // them, the dialog opens over it, and closing it puts focus back on the heading.
  useEffect(() => {
    if (!done || !justSent.current) return
    justSent.current = false
    window.scrollTo(0, 0)
    document.getElementById('ci-done-title')?.focus({ preventScroll: true })
    if (done.sentByDoctor) delayRef.current?.showModal()
  }, [done])

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
    if (status !== 'sending') setStatus('idle')
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const name = t(values.name)
    const postcode = t(values.postcode)
    const found: typeof errors = {}
    if (!name) found.name = 'Tell us your name.'
    if (postcode && !UK_POSTCODE_PATTERN.test(postcode)) found.postcode = 'Check the postcode, for example NG14 7AB, or leave it blank.'
    setErrors(found)
    const first = found.name ? 'name' : found.postcode ? 'postcode' : null
    if (first) {
      document.getElementById(`ci-${first}`)?.focus()
      return
    }
    setStatus('sending')
    try {
      const early = MIN_MS - (Date.now() - openedAt.current)
      if (early > 0) await new Promise((resolve) => setTimeout(resolve, early))
      await postWebsite(`/check-in?site_name=${branch.id}`, {
        key,
        name,
        postcode: postcode || null,
        sent_by_doctor: sentByDoctor,
        website: spamFields(formRef.current).website,
        elapsed_ms: Date.now() - openedAt.current, // from opening the page, as autofill can skip the fields
      })
      const checkedIn = { name, minute: ukNow().minute, at: Date.now(), sentByDoctor }
      remember(branch, checkedIn)
      justSent.current = true
      setDone(checkedIn)
      setStatus('idle')
    } catch (err) {
      console.error(err)
      setStatus(String(err).includes(': 403 ') ? 'old-code' : String(err).includes(': 422 ') ? 'rejected' : 'failed')
    }
  }

  function startAgain() {
    remember(branch, null)
    setDone(null)
    setValues({ name: '', postcode: '' })
    setSentByDoctor(false)
    setErrors({})
    openedAt.current = Date.now()
    requestAnimationFrame(() => document.getElementById('ci-name')?.focus())
  }

  const err = (field: Field) =>
    errors[field] ? (
      <p id={`ci-${field}-error`} className="co-error">
        {errors[field]}
      </p>
    ) : null
  const aria = (field: Field, hint?: string) => ({
    'aria-invalid': !!errors[field],
    'aria-describedby': [hint, errors[field] && `ci-${field}-error`].filter(Boolean).join(' ') || undefined,
  })

  const closed = MAINTENANCE || !key
  const [title, lede] = done
    ? ['You’re checked in.', `The team at ${branch.shortName} can see you’re here.`]
    : MAINTENANCE
      ? ['Check-in is off just now.', 'Please tell us at the counter that you’re here.']
      : !key
        ? ['Scan the code in the shop.', `To check in at ${branch.shortName}, point your phone’s camera at the QR code when you arrive.`]
        : [`Check in at ${branch.shortName}`, 'Here to collect a prescription? Tell us your name and we’ll know you’re waiting.']

  return (
    <article className="co ci">
      <header className="svc-hero co-hero">
        <div className="wrap">
          <div className="svc-hero-copy">
            <h1 id={done ? 'ci-done-title' : undefined} className="svc-title co-title" tabIndex={done ? -1 : undefined}>
              {title}
            </h1>
            <p className="svc-lede">{lede}</p>
          </div>
        </div>
      </header>

      <div className="wrap co-body">
        {done ? (
          <>
            <section className="co-done">
              <h2 className="co-h2">Thanks, {done.name.split(' ')[0]}.</h2>
              <p>Please wait in the shop, and we’ll be with you as soon as we can.</p>
              {done.sentByDoctor && (
                <p>
                  As your doctor sent you today, your prescription may take a little longer. It can take a while to
                  process the surgeries’ requests.
                </p>
              )}
              <button type="button" className="link-more co-again" onClick={startAgain}>
                Check in someone else <ArrowRight aria-hidden="true" size={18} />
              </button>
            </section>
            <aside className="co-hanger is-sent" aria-label="Your check-in">
              <div className="ticket co-ticket is-sent">
                <span className="ticket-eyelet" aria-hidden="true" />
                <p className="co-ticket-title">Here now</p>
                <dl className="co-ticket-facts">
                  <div>
                    <dt>Name</dt>
                    <dd>{done.name}</dd>
                  </div>
                  <div>
                    <dt>At</dt>
                    <dd>{branch.name}</dd>
                  </div>
                  <div>
                    <dt>Checked in</dt>
                    <dd className="co-ticket-when">{formatTime(done.minute)}</dd>
                  </div>
                </dl>
              </div>
            </aside>
            <PrescriptionDelayDialog ref={delayRef} />
          </>
        ) : closed ? (
          <section className="co-done">
            <p>Can’t find the code? Just tell us at the counter.</p>
            <Link className="link-more co-again" to="/collect">
              Tell us when you’re coming <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </section>
        ) : (
          <form ref={formRef} className="co-form" noValidate onSubmit={onSubmit} aria-label={`Check in at ${branch.name}`} {...formProps}>
            <div className="ask-field co-field">
              <label htmlFor="ci-name">Your full name</label>
              <input
                id="ci-name"
                name="name"
                type="text"
                autoComplete="name"
                autoCapitalize="words"
                maxLength={100}
                value={values.name}
                onChange={(e) => set('name', e.target.value)}
                {...aria('name')}
              />
              {err('name')}
            </div>
            <div className="ask-field co-field co-postcode">
              <label htmlFor="ci-postcode">
                Postcode <span className="su-optional">(optional)</span>
              </label>
              <p id="ci-postcode-hint" className="co-hint">
                Helps us find the right prescription. Collecting for someone else? Give their postcode.
              </p>
              <input
                id="ci-postcode"
                name="postcode"
                type="text"
                autoComplete="postal-code"
                autoCapitalize="characters"
                maxLength={8}
                value={values.postcode}
                onChange={(e) => set('postcode', e.target.value)}
                {...aria('postcode', 'ci-postcode-hint')}
              />
              {err('postcode')}
            </div>
            <label className="su-check co-leave">
              <input
                type="checkbox"
                name="sent_by_doctor"
                checked={sentByDoctor}
                onChange={(e) => setSentByDoctor(e.target.checked)}
              />
              <span className="co-leave-label">My doctor sent me here today</span>
            </label>

            {(status === 'failed' || status === 'rejected' || status === 'old-code') && (
              <p className="co-error co-failed" role="alert">
                {status === 'old-code'
                  ? 'This code has stopped working. Scan the one in the shop again, or tell us at the counter that you’re here.'
                  : status === 'rejected'
                    ? 'Your name or postcode wasn’t accepted. Check them and try again, or tell us at the counter.'
                    : 'Sorry, that didn’t send. Try again, or tell us at the counter that you’re here.'}
              </p>
            )}

            <div className="co-submit">
              <button type="submit" className="btn btn-blue" disabled={status === 'sending'}>
                {status === 'sending' ? 'Checking you in…' : 'I’m here'}
                {status !== 'sending' && <ArrowRight aria-hidden="true" size={18} />}
              </button>
            </div>
            <Honeypot />
          </form>
        )}
      </div>
    </article>
  )
}
