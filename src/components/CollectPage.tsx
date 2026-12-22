import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, MapPin, Phone } from 'lucide-react'
import { branches, links, type Branch } from '../data/site'
import { MAINTENANCE } from '../lib/flags'
import { formatTime, openStatus, ukDate, ukNow, useUkClock } from '../lib/hours'
import { UK_POSTCODE_PATTERN, postWebsite, useSpamCheck } from '../lib/websiteApi'
import { useDialogs } from './askContext'
import { Honeypot } from './Honeypot'
import { Breadcrumb } from './ServicePages'

// Lets a patient, or someone collecting for them, tell a branch they're coming and when.
// Posts to POST /website/prescription-collection (glad-pharmacy-chatbot), which re-checks the
// details. Times are UK local time, offered only within the branch's weekly opening hours.

/** How many days ahead someone can choose (the API allows 30). */
const DAYS_AHEAD = 14
const SLOT = 10

type ForWhom = '' | 'self' | 'other'

interface Values {
  branch: '' | Branch['id']
  for_whom: ForWhom
  customer_name: string
  patient_name: string
  patient_postcode: string
  leaving_now: boolean
  date: string
  time: string // minutes after midnight
}
type Field = Exclude<keyof Values, 'leaving_now'> | 'leaving_now'
type Errors = Partial<Record<Field, string>>

const EMPTY: Values = {
  branch: '',
  for_whom: '',
  customer_name: '',
  patient_name: '',
  patient_postcode: '',
  leaving_now: false,
  date: '',
  time: '',
}

const t = (s: string) => s.trim().replace(/\s+/g, ' ')
const branchById = (id: string) => branches.find((b) => b.id === id)

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** The date `offset` days after `iso`, with its weekday (0 = Sunday). */
function addDays(iso: string, offset: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + offset))
  return { iso: date.toISOString().slice(0, 10), day: date.getUTCDay(), date }
}

function dayLabel(iso: string, today: string) {
  if (iso === today) return 'Today'
  if (iso === addDays(today, 1).iso) return 'Tomorrow'
  const { date, day } = addDays(iso, 0)
  return `${WEEKDAYS[day]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
}

/** 10-minute arrival times while the branch is open that day, after now when it's today. */
function slotsFor(branch: Branch, iso: string, today: string, nowMinute: number) {
  const hours = branch.hours[addDays(iso, 0).day]
  if (!hours || branch.closedDates?.includes(iso)) return []
  const out: number[] = []
  for (let m = hours[0]; m < hours[1]; m += SLOT) if (iso !== today || m > nowMinute) out.push(m)
  return out
}

/** Days in the next fortnight with at least one time left. */
function daysFor(branch: Branch, today: string, nowMinute: number) {
  return Array.from({ length: DAYS_AHEAD + 1 }, (_, i) => addDays(today, i).iso).filter(
    (iso) => slotsFor(branch, iso, today, nowMinute).length > 0,
  )
}

/** "Leaving now": the next 10-minute mark (now itself when it's on one), so it's never in the past. */
const leaveSlot = (minute: number) => Math.ceil(minute / SLOT) * SLOT
const hhmm = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
/** Whether someone leaving now would arrive while the branch is open. */
function canLeaveNow(branch: Branch, now = ukNow()) {
  const hours = branch.hours[now.day]
  const slot = leaveSlot(now.minute)
  return !!hours && !branch.closedDates?.includes(ukDate()) && slot >= hours[0] && slot < hours[1]
}

/** Why a chosen day and time can't be used (passed, or the branch is shut), or null if it's fine. */
function timeProblem(branch: Branch, date: string, minute: number, today = ukDate(), nowMinute = ukNow().minute) {
  if (date < today || (date === today && minute <= nowMinute)) return 'That time has passed. Choose a later time.'
  if (date > addDays(today, DAYS_AHEAD).iso) return `Choose a day in the next ${DAYS_AHEAD} days.`
  if (!slotsFor(branch, date, today, nowMinute).includes(minute)) return `${branch.name} isn’t open then. Choose another time.`
  return null
}

function validate(v: Values): Errors {
  const e: Errors = {}
  const branch = branchById(v.branch)
  if (!branch) e.branch = 'Choose the pharmacy you’re collecting from.'
  if (!v.for_whom) e.for_whom = 'Choose who the prescription is for.'
  if (v.for_whom === 'other' && !t(v.customer_name)) e.customer_name = 'Tell us your name.'
  if (!t(v.patient_name)) e.patient_name = v.for_whom === 'other' ? 'Tell us the patient’s name.' : 'Tell us your name.'
  const postcode = t(v.patient_postcode)
  if (!postcode) e.patient_postcode = v.for_whom === 'other' ? 'Give the patient’s postcode.' : 'Give your postcode.'
  else if (!UK_POSTCODE_PATTERN.test(postcode)) e.patient_postcode = 'Check the postcode, for example NG14 7AB.'
  if (v.leaving_now) {
    if (branch && !canLeaveNow(branch)) e.leaving_now = `${branch.name} is closed right now. Choose a day and time instead.`
  } else if (branch) {
    // Without a branch the day and time can't be chosen yet; the branch error covers it.
    if (!v.date) e.date = 'Choose a day.'
    if (!v.time) e.time = 'Choose a time.'
    if (v.date && v.time) {
      const problem = timeProblem(branch, v.date, Number(v.time))
      if (problem) e.time = problem
    }
  }
  return e
}

/** When they'll arrive, worked out afresh at the moment of sending. */
function arrival(v: Values) {
  if (v.leaving_now) return { date: ukDate(), minute: leaveSlot(ukNow().minute) }
  return { date: v.date, minute: Number(v.time) }
}

function payload(v: Values, when: { date: string; minute: number }) {
  const postcode = t(v.patient_postcode).replace(/\s/g, '').toUpperCase()
  return {
    branch_name: v.branch,
    patient_name: t(v.patient_name),
    customer_name: v.for_whom === 'other' ? t(v.customer_name) : null,
    patient_postcode: `${postcode.slice(0, -3)} ${postcode.slice(-3)}`,
    collection_date: when.date,
    collection_time: hhmm(when.minute),
  }
}

type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'rejected'

export function CollectPage() {
  const now = useUkClock()
  const today = ukDate()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [sent, setSent] = useState<{ date: string; minute: number } | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const spamCheck = useSpamCheck()
  const { openAsk } = useDialogs()

  const branch = branchById(values.branch)
  const other = values.for_whom === 'other'
  const leaveClosed = !!branch && !canLeaveNow(branch, now)
  const days = useMemo(() => (branch ? daysFor(branch, today, now.minute) : []), [branch, today, now.minute])
  const slots = branch && values.date ? slotsFor(branch, values.date, today, now.minute) : []
  const leaveMinute = leaveSlot(now.minute)

  // The clock ticks while the page is open: drop a chosen time once it passes, and untick
  // "leaving now" if the branch closes, saying why.
  useEffect(() => {
    if (status === 'sent' || status === 'sending' || !branch) return
    if (values.leaving_now && !canLeaveNow(branch, now)) {
      setValues((v) => ({ ...v, leaving_now: false }))
      setErrors((er) => ({ ...er, leaving_now: `${branch.name} has closed for today. Choose a day and time instead.` }))
      return
    }
    if (!values.leaving_now && values.date && values.time) {
      const problem = timeProblem(branch, values.date, Number(values.time), today, now.minute)
      if (problem) {
        setValues((v) => ({ ...v, time: '', date: days.includes(v.date) ? v.date : '' }))
        setErrors((er) => ({ ...er, time: problem }))
      }
    }
  }, [now, today, branch, values.leaving_now, values.date, values.time, status, days])

  const set = <K extends keyof Values>(field: K, value: Values[K]) => {
    setValues((v) => {
      const next = { ...v, [field]: value }
      // Drop a day or time the new branch doesn't offer, and "leaving now" if it's closed.
      if (field === 'branch') {
        const b = branchById(value as string)!
        if (next.date && !daysFor(b, ukDate(), ukNow().minute).includes(next.date)) next.date = ''
        if (next.time && !slotsFor(b, next.date, ukDate(), ukNow().minute).includes(Number(next.time))) next.time = ''
        if (next.leaving_now && !canLeaveNow(b)) next.leaving_now = false
      }
      if (field === 'date' && next.time && branch && !slotsFor(branch, value as string, ukDate(), ukNow().minute).includes(Number(next.time)))
        next.time = ''
      return next
    })
    setErrors((er) => {
      if (field === 'leaving_now') return { ...er, leaving_now: undefined, date: undefined, time: undefined }
      return field in er ? { ...er, [field]: undefined } : er
    })
    if (status === 'failed' || status === 'rejected') setStatus('idle')
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (MAINTENANCE) {
      openAsk()
      return
    }
    const found = validate(values)
    setErrors(found)
    const first = (Object.keys(found) as Field[]).find((k) => found[k])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#co-${first}, [name="${first}"]`)?.focus()
      return
    }
    setStatus('sending')
    const when = arrival(values)
    try {
      await postWebsite('/prescription-collection', { ...payload(values, when), ...spamCheck.spamFields(formRef.current) })
      spamCheck.reset()
      setSent(when)
      setStatus('sent')
      // The form is replaced by the confirmation: move focus (and the view) to its heading.
      requestAnimationFrame(() => {
        const heading = document.getElementById('co-done-title')
        heading?.focus({ preventScroll: true })
        heading?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
    } catch (err) {
      console.error(err)
      setStatus(String(err).includes(' 422 ') ? 'rejected' : 'failed')
    }
  }

  function startAgain() {
    setValues(EMPTY)
    setErrors({})
    setSent(null)
    setStatus('idle')
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('input[name="branch"]')?.focus())
  }

  const err = (field: Field) =>
    errors[field] ? (
      <p id={`co-${field}-error`} className="co-error" role={field === 'time' || field === 'leaving_now' ? 'alert' : undefined}>
        {errors[field]}
      </p>
    ) : null
  const aria = (field: Field, hint?: string) => ({
    'aria-invalid': !!errors[field],
    'aria-describedby': [hint, errors[field] && `co-${field}-error`].filter(Boolean).join(' ') || undefined,
  })

  const input = (field: 'customer_name' | 'patient_name' | 'patient_postcode', label: string, autoComplete: string, maxLength: number) => (
    <div className={`ask-field co-field ${field === 'patient_postcode' ? 'co-postcode' : ''}`}>
      <label htmlFor={`co-${field}`}>{label}</label>
      <input
        id={`co-${field}`}
        name={field}
        type="text"
        autoComplete={autoComplete}
        autoCapitalize={field === 'patient_postcode' ? 'characters' : 'words'}
        maxLength={maxLength}
        value={values[field]}
        onChange={(e) => set(field, e.target.value)}
        {...aria(field)}
      />
      {err(field)}
    </div>
  )

  // What the ticket shows: what they've told us so far, or what they sent.
  const whenText = (() => {
    if (sent) return `${dayLabel(sent.date, today)}, ${formatTime(sent.minute)}`
    if (values.leaving_now) return `Leaving now, about ${formatTime(leaveMinute)}`
    if (values.date && values.time) return `${dayLabel(values.date, today)}, ${formatTime(Number(values.time))}`
    if (values.date) return dayLabel(values.date, today)
    return null
  })()
  const patient = t(values.patient_name)
  const collector = t(values.customer_name)

  return (
    <article className="co">
      <header className="svc-hero co-hero">
        <div className="wrap">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Collect a prescription' }]} />
          <div className="svc-hero-copy">
            <h1 className="svc-title co-title">{sent ? 'Thanks, that’s sent.' : 'Coming to collect a prescription?'}</h1>
            <p className="svc-lede">
              {sent
                ? 'If your plans change, just give the pharmacy a call.'
                : 'Tell us which pharmacy and roughly when, so the team can look it out for you before you arrive.'}
            </p>
          </div>
        </div>
      </header>

      <div className="wrap co-body">
        {sent && branch ? (
          <section className="co-done" aria-labelledby="co-done-title" role="status">
            <h2 id="co-done-title" className="co-h2" tabIndex={-1}>
              See you at {branch.shortName}, {(other ? collector : patient).split(' ')[0]}.
            </h2>
            <p>
              {other ? `Ask for ${patient}’s prescription at the counter.` : 'Ask for your prescription at the counter.'}
            </p>
            <div className="co-done-actions">
              <a className="btn btn-blue" href={links.directions(branch)} target="_blank" rel="noreferrer">
                <MapPin aria-hidden="true" size={18} />
                Directions to {branch.shortName}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a className="btn co-quiet" href={branch.phoneHref}>
                <Phone aria-hidden="true" size={18} />
                {branch.phoneDisplay}
              </a>
            </div>
            <button type="button" className="link-more co-again" onClick={startAgain}>
              Tell us about another collection <ArrowRight aria-hidden="true" size={18} />
            </button>
          </section>
        ) : (
          <form ref={formRef} className="co-form" noValidate onSubmit={onSubmit} aria-labelledby="co-form-title" {...spamCheck.formProps}>
            <h2 id="co-form-title" className="visually-hidden">
              Your collection
            </h2>

            <fieldset className={`co-group ${errors.branch ? 'is-invalid' : ''}`}>
              <legend className="co-legend">Which pharmacy are you collecting from?</legend>
              <div className="co-choices co-choices-2">
                {branches.map((b) => {
                  const st = openStatus(b.hours, now)
                  return (
                    <label key={b.id} className={`su-radio co-choice ${values.branch === b.id ? 'is-checked' : ''}`}>
                      <input type="radio" name="branch" value={b.id} checked={values.branch === b.id} onChange={() => set('branch', b.id)} {...aria('branch')} />
                      <span>
                        <span className="su-radio-label">{b.name}</span>
                        <span className="su-radio-hint">{b.street}</span>
                        <span className={`co-status ${st.open ? 'is-open' : ''}`}>{st.label}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
              {err('branch')}
            </fieldset>

            <fieldset className={`co-group ${errors.for_whom ? 'is-invalid' : ''}`}>
              <legend className="co-legend">Who are you collecting for?</legend>
              <div className="co-choices co-choices-2">
                {(
                  [
                    { value: 'self', label: 'Myself', hint: 'It’s my prescription' },
                    { value: 'other', label: 'Someone else', hint: 'A family member, friend or someone I care for' },
                  ] as const
                ).map((o) => (
                  <label key={o.value} className={`su-radio co-choice ${values.for_whom === o.value ? 'is-checked' : ''}`}>
                    <input
                      type="radio"
                      name="for_whom"
                      value={o.value}
                      checked={values.for_whom === o.value}
                      onChange={() => set('for_whom', o.value)}
                      {...aria('for_whom')}
                    />
                    <span>
                      <span className="su-radio-label">{o.label}</span>
                      <span className="su-radio-hint">{o.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              {err('for_whom')}
            </fieldset>

            {values.for_whom && (
              <fieldset className="co-group">
                <legend className="co-legend">{other ? 'Your details and the patient’s' : 'Your details'}</legend>
                {other && input('customer_name', 'Your name', 'name', 100)}
                {input('patient_name', other ? 'Patient’s full name' : 'Your full name', other ? 'off' : 'name', 100)}
                {input('patient_postcode', other ? 'Patient’s postcode' : 'Your postcode', other ? 'off' : 'postal-code', 8)}
                <p className="co-hint">We use these to find the right prescription.</p>
              </fieldset>
            )}

            <fieldset className="co-group">
              <legend className="co-legend">When are you coming in?</legend>
              <label className={`su-check co-leave ${leaveClosed ? 'is-disabled' : ''}`}>
                <input
                  id="co-leaving_now"
                  type="checkbox"
                  name="leaving_now"
                  checked={values.leaving_now}
                  disabled={leaveClosed}
                  onChange={(e) => set('leaving_now', e.target.checked)}
                  {...aria('leaving_now', leaveClosed && !errors.leaving_now ? 'co-leave-closed' : values.leaving_now ? 'co-leave-time' : undefined)}
                />
                <span>
                  <span className="co-leave-label">I’m leaving now</span>
                  {values.leaving_now && (
                    <span id="co-leave-time" className="co-leave-hint">
                      We’ll put you down for about {formatTime(leaveMinute)}.
                    </span>
                  )}
                  {leaveClosed && branch && !errors.leaving_now && (
                    <span id="co-leave-closed" className="co-leave-hint">
                      {openStatus(branch.hours, now).open
                        ? `${branch.shortName} closes before you’d get there. Choose another day.`
                        : `${branch.shortName} is closed right now (${openStatus(branch.hours, now).label.replace('Closed · ', '')}).`}
                    </span>
                  )}
                </span>
              </label>
              {err('leaving_now')}

              <div className={`co-when ${values.leaving_now ? 'is-locked' : ''}`}>
                <div className="ask-field co-field">
                  <label htmlFor="co-date">Day</label>
                  <select
                    id="co-date"
                    name="date"
                    value={values.leaving_now ? today : values.date}
                    disabled={values.leaving_now || !branch}
                    onChange={(e) => set('date', e.target.value)}
                    {...aria('date', !branch ? 'co-when-hint' : undefined)}
                  >
                    {values.leaving_now ? (
                      <option value={today}>Today</option>
                    ) : (
                      <>
                        <option value="">Choose a day</option>
                        {days.map((d) => (
                          <option key={d} value={d}>
                            {dayLabel(d, today)}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
                  {err('date')}
                </div>
                <div className="ask-field co-field">
                  <label htmlFor="co-time">Time</label>
                  <select
                    id="co-time"
                    name="time"
                    value={values.leaving_now ? String(leaveMinute) : values.time}
                    disabled={values.leaving_now || !values.date}
                    onChange={(e) => set('time', e.target.value)}
                    {...aria('time', !branch ? 'co-when-hint' : undefined)}
                  >
                    {values.leaving_now ? (
                      <option value={leaveMinute}>{formatTime(leaveMinute)}</option>
                    ) : (
                      <>
                        <option value="">Choose a time</option>
                        {slots.map((m) => (
                          <option key={m} value={m}>
                            {formatTime(m)}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
                  {err('time')}
                </div>
              </div>
              {!branch && !values.leaving_now && (
                <p id="co-when-hint" className="co-hint">
                  Choose a pharmacy first to see its opening times.
                </p>
              )}
            </fieldset>

            {(status === 'failed' || status === 'rejected') && (
              <p className="co-error co-failed" role="alert">
                {status === 'rejected'
                  ? 'Some of those details weren’t accepted. Check the time hasn’t passed, then try again.'
                  : 'Sorry, that didn’t send.'}{' '}
                You can also call {(branch ?? branches[0]).name} on{' '}
                <a href={(branch ?? branches[0]).phoneHref}>{(branch ?? branches[0]).phoneDisplay}</a>.
              </p>
            )}

            <div className="co-submit">
              <button type="submit" className="btn btn-blue" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Tell the pharmacy I’m coming'}
                {status !== 'sending' && <ArrowRight aria-hidden="true" size={18} />}
              </button>
            </div>
            <Honeypot />
          </form>
        )}

        <aside className={`co-hanger ${sent ? 'is-sent' : ''}`} aria-label={sent ? 'Your collection' : 'Your collection so far'}>
          <div className={`ticket co-ticket ${sent ? 'is-sent' : ''}`}>
            <span className="ticket-eyelet" aria-hidden="true" />
            <p className="co-ticket-title">{sent ? 'Expected' : 'Collection'}</p>
            <dl className="co-ticket-facts">
              <div>
                <dt>For</dt>
                {patient || values.for_whom ? <dd>{patient || (other ? 'The patient' : 'You')}</dd> : <dd className="is-empty"><span className="visually-hidden">Not chosen yet</span></dd>}
              </div>
              {other && (
                <div>
                  <dt>Collected by</dt>
                  <dd>{collector || 'You'}</dd>
                </div>
              )}
              <div>
                <dt>At</dt>
                {branch ? <dd>{branch.name}</dd> : <dd className="is-empty"><span className="visually-hidden">Not chosen yet</span></dd>}
              </div>
              <div>
                <dt>When</dt>
                {whenText ? <dd className="co-ticket-when">{whenText}</dd> : <dd className="is-empty"><span className="visually-hidden">Not chosen yet</span></dd>}
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </article>
  )
}
