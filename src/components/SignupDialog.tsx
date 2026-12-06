import { forwardRef, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { branches } from '../data/site'
import { EMAIL_PATTERN, PHONE_PATTERN, UK_POSTCODE_PATTERN, nhsNumberIsValid, postWebsite, useSpamCheck } from '../lib/websiteApi'
import { Honeypot } from './Honeypot'

// Repeat prescription collection & delivery sign-up. Mirrors the old gladpharmacy.co.uk form and
// posts to POST /website/prescription-signup (glad-pharmacy-chatbot), which re-checks every rule here.

const GP_PRACTICES = [
  'The Jubilee Practice',
  'Apple Tree',
  'The Ivy Medical Group (Lambley Lane)',
  'Lowdham Medical Centre',
  'The Calverton Practice',
  'East Bridgford Med Centre',
] as const

const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
]

interface Values {
  gp_practice: string
  gp_other: string
  branch: string
  name: string
  email: string
  phone: string
  date_of_birth: string
  gender: string
  sex_differs: boolean
  sex_at_birth: string
  nhs_number: string
  regular_medication: string
  fulfilment: string
  address_line1: string
  address_line2: string
  town: string
  county: string
  postcode: string
  order_method: string
  notify_by: string
}
type Field = Exclude<keyof Values, 'sex_differs'>
type Errors = Partial<Record<Field, string>>

const EMPTY: Values = {
  gp_practice: '',
  gp_other: '',
  branch: '',
  name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  gender: '',
  sex_differs: false,
  sex_at_birth: '',
  nhs_number: '',
  regular_medication: '',
  fulfilment: '',
  address_line1: '',
  address_line2: '',
  town: '',
  county: '',
  postcode: '',
  order_method: '',
  notify_by: '',
}

const STEPS = ['Your GP and pharmacy', 'About you', 'Collection or delivery', 'Ordering and updates'] as const

const t = (s: string) => s.trim()
const nhsDigits = (s: string) => s.replace(/[\s-]/g, '')

function validateStep(step: number, v: Values): Errors {
  const e: Errors = {}
  if (step === 0) {
    if (!v.gp_practice) e.gp_practice = 'Choose your GP practice.'
    if (v.gp_practice === 'Other' && !t(v.gp_other)) e.gp_other = 'Tell us your GP’s name or address.'
    if (!v.branch) e.branch = 'Choose a branch.'
  }
  if (step === 1) {
    if (!t(v.name)) e.name = 'Tell us your name.'
    if (!t(v.email)) e.email = 'Give an email address.'
    else if (!EMAIL_PATTERN.test(t(v.email))) e.email = 'Check the email address, it doesn’t look complete.'
    if (t(v.phone) && !PHONE_PATTERN.test(t(v.phone))) e.phone = 'Use digits only, for example 07700 900123.'
    if (!v.date_of_birth) e.date_of_birth = 'Give your date of birth.'
    else {
      const dob = new Date(v.date_of_birth)
      const now = new Date()
      if (Number.isNaN(dob.getTime()) || dob > now || dob.getFullYear() < now.getFullYear() - 120)
        e.date_of_birth = 'Check the date of birth.'
    }
    if (!v.gender) e.gender = 'Choose an option.'
    if (v.sex_differs && !v.sex_at_birth) e.sex_at_birth = 'Choose your sex at birth.'
    if (t(v.nhs_number) && !nhsNumberIsValid(nhsDigits(v.nhs_number)))
      e.nhs_number = 'That isn’t a valid NHS number. It’s 10 digits, like 943 476 5919.'
    if (!v.regular_medication) e.regular_medication = 'Choose yes or no.'
  }
  if (step === 2) {
    if (!v.fulfilment) e.fulfilment = 'Choose collection or delivery.'
    const delivery = v.fulfilment === 'delivery'
    if (delivery && !t(v.address_line1)) e.address_line1 = 'Give the first line of your address.'
    if (delivery && !t(v.town)) e.town = 'Give your town or village.'
    if (t(v.postcode) && !UK_POSTCODE_PATTERN.test(t(v.postcode))) e.postcode = 'Check the postcode, for example NG14 7AB.'
    else if (delivery && !t(v.postcode)) e.postcode = 'Give your postcode.'
  }
  if (step === 3) {
    if (!v.order_method) e.order_method = 'Choose how you’ll order.'
    if (['whatsapp', 'phone', 'text'].includes(v.notify_by) && !t(v.phone))
      e.notify_by = 'Add a phone number on the “About you” step, or choose email.'
  }
  return e
}

function payload(v: Values) {
  const opt = (s: string) => t(s) || null
  return {
    gp_practice: v.gp_practice,
    gp_other: v.gp_practice === 'Other' ? opt(v.gp_other) : null,
    branch: v.branch,
    name: t(v.name),
    email: t(v.email),
    phone: opt(v.phone),
    date_of_birth: v.date_of_birth,
    gender: v.gender,
    sex_at_birth: v.sex_differs ? v.sex_at_birth : null,
    nhs_number: opt(nhsDigits(v.nhs_number)),
    regular_medication: v.regular_medication === 'yes',
    address_line1: opt(v.address_line1),
    address_line2: opt(v.address_line2),
    town: opt(v.town),
    county: opt(v.county),
    postcode: opt(v.postcode),
    order_method: v.order_method,
    fulfilment: v.fulfilment,
    notify_by: v.notify_by || null,
  }
}

type Status = 'idle' | 'sending' | 'sent' | 'failed'

export const SignupDialog = forwardRef<HTMLDialogElement>(function SignupDialog(_props, ref) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const formRef = useRef<HTMLFormElement>(null)
  const spamCheck = useSpamCheck()

  const set = <K extends keyof Values>(field: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [field]: value }))
    if (field in errors) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const focusField = (field: Field) => {
    const form = formRef.current
    const el = form?.querySelector<HTMLElement>(`#su-${field}, [name="${field}"]`)
    el?.focus()
  }

  const goTo = (next: number) => {
    setStep(next)
    setStatus((s) => (s === 'failed' ? 'idle' : s))
    // Move focus to the new step's heading so screen readers announce it.
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('.su-step-title')?.focus())
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validateStep(step, values)
    setErrors(found)
    const first = Object.keys(found).find((k) => found[k as Field]) as Field | undefined
    if (first) {
      focusField(first)
      return
    }
    if (step < STEPS.length - 1) {
      goTo(step + 1)
      return
    }
    setStatus('sending')
    try {
      await postWebsite('/prescription-signup', { ...payload(values), ...spamCheck.spamFields(formRef.current) })
      spamCheck.reset()
      setStatus('sent')
    } catch (err) {
      console.error(err)
      setStatus('failed')
    }
  }

  // Keep a half-filled form if they close it by accident; start fresh after a successful sign-up.
  function onClose() {
    if (status === 'sent') {
      setValues(EMPTY)
      setStep(0)
      setStatus('idle')
    }
    setErrors({})
  }

  const branchName = branches.find((b) => b.id === values.branch)?.name ?? 'us'
  const close = (el: HTMLElement) => el.closest('dialog')?.close()

  const err = (field: Field) =>
    errors[field] ? (
      <p id={`su-${field}-error`} className="ask-error">
        {errors[field]}
      </p>
    ) : null
  const aria = (field: Field, hint = false) => ({
    'aria-invalid': !!errors[field],
    'aria-describedby': [hint && `su-${field}-hint`, errors[field] && `su-${field}-error`].filter(Boolean).join(' ') || undefined,
  })

  const input = (
    field: Field,
    label: string,
    opts: { type?: string; autoComplete?: string; optional?: boolean; hint?: string; maxLength?: number; inputMode?: 'numeric' } = {},
  ) => (
    <div className="ask-field">
      <label htmlFor={`su-${field}`}>
        {label}
        {opts.optional && <span className="su-optional"> (optional)</span>}
      </label>
      {opts.hint && (
        <p id={`su-${field}-hint`} className="ask-hint">
          {opts.hint}
        </p>
      )}
      <input
        id={`su-${field}`}
        name={field}
        type={opts.type ?? 'text'}
        autoComplete={opts.autoComplete}
        inputMode={opts.inputMode}
        maxLength={opts.maxLength}
        value={values[field] as string}
        onChange={(e) => set(field, e.target.value)}
        {...aria(field, !!opts.hint)}
      />
      {err(field)}
    </div>
  )

  const radios = (field: Field, legend: string, options: { value: string; label: string; hint?: ReactNode }[], hint?: string) => (
    <fieldset className="su-radios" {...aria(field, !!hint)}>
      <legend>{legend}</legend>
      {hint && (
        <p id={`su-${field}-hint`} className="ask-hint">
          {hint}
        </p>
      )}
      {options.map((o) => (
        <label key={o.value} className={`su-radio ${values[field] === o.value ? 'is-checked' : ''}`}>
          <input
            type="radio"
            name={field}
            value={o.value}
            checked={values[field] === o.value}
            onChange={() => set(field, o.value)}
          />
          <span>
            <span className="su-radio-label">{o.label}</span>
            {o.hint && <span className="su-radio-hint">{o.hint}</span>}
          </span>
        </label>
      ))}
      {err(field)}
    </fieldset>
  )

  const select = (field: Field, label: string, options: { value: string; label: string }[]) => (
    <div className="ask-field">
      <label htmlFor={`su-${field}`}>{label}</label>
      <select id={`su-${field}`} name={field} value={values[field] as string} onChange={(e) => set(field, e.target.value)} {...aria(field)}>
        <option value="">Please choose</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {err(field)}
    </div>
  )

  return (
    <dialog
      ref={ref}
      className="shop-dialog ask-dialog su-dialog"
      aria-labelledby="su-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      {status === 'sent' ? (
        <div className="ask-sent" role="status">
          <h2 id="su-dialog-title" className="shop-dialog-title">
            You’re signed up, {t(values.name).split(/\s+/)[0]}.
          </h2>
          <p>
            {values.order_method === 'nhs_app'
              ? `Next, choose ${branchName} as your nominated pharmacy in the NHS App, then order your repeats there.`
              : `We’ll be in touch to set up telephone ordering with ${branchName}.`}{' '}
            We’ll let you know when your medicines are ready.
          </p>
          <button type="button" className="btn btn-navy" autoFocus onClick={(e) => close(e.currentTarget)}>
            Done
          </button>
        </div>
      ) : (
        <form ref={formRef} className="ask-form" noValidate onSubmit={onSubmit} {...spamCheck.formProps}>
          <div>
            <h2 id="su-dialog-title" className="shop-dialog-title">
              Sign up for free repeat prescriptions
            </h2>
            <ol className="su-progress" aria-hidden="true">
              {STEPS.map((s, i) => (
                <li key={s} className={i <= step ? 'is-done' : ''} />
              ))}
            </ol>
            <p className="su-step-title" tabIndex={-1}>
              Step {step + 1} of {STEPS.length}: <strong>{STEPS[step]}</strong>
            </p>
          </div>

          {step === 0 && (
            <>
              {select(
                'gp_practice',
                'Your GP practice',
                [...GP_PRACTICES.map((p) => ({ value: p, label: p })), { value: 'Other', label: 'Other (not listed)' }],
              )}
              {values.gp_practice === 'Other' && (
                <div className="ask-field">
                  <label htmlFor="su-gp_other">Your GP’s name or address</label>
                  <textarea
                    id="su-gp_other"
                    name="gp_other"
                    rows={2}
                    maxLength={500}
                    value={values.gp_other}
                    onChange={(e) => set('gp_other', e.target.value)}
                    {...aria('gp_other')}
                  />
                  {err('gp_other')}
                </div>
              )}
              {radios(
                'branch',
                'Which branch would you like to nominate?',
                branches.map((b) => ({ value: b.id, label: b.name, hint: `${b.street}, ${b.town.split(',')[0]}` })),
              )}
            </>
          )}

          {step === 1 && (
            <>
              {input('name', 'Full name', { autoComplete: 'name', maxLength: 100 })}
              <div className="su-pair">
                {input('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 254 })}
                {input('phone', 'Phone', { type: 'tel', autoComplete: 'tel', maxLength: 20, optional: true })}
              </div>
              {input('date_of_birth', 'Date of birth', { type: 'date', autoComplete: 'bday' })}
              {select('gender', 'Gender', GENDERS)}
              <label className="su-check">
                <input type="checkbox" name="sex_differs" checked={values.sex_differs} onChange={(e) => set('sex_differs', e.target.checked)} />
                My sex at birth is different from my gender
              </label>
              {values.sex_differs && select('sex_at_birth', 'Sex at birth', GENDERS)}
              {input('nhs_number', 'NHS number', {
                optional: true,
                inputMode: 'numeric',
                maxLength: 12,
                hint: '10 digits. It’s on letters from your GP or in the NHS App.',
              })}
              {radios('regular_medication', 'Do you take regular medication?', [
                { value: 'yes', label: 'Yes' },
                { value: 'no', label: 'No' },
              ])}
            </>
          )}

          {step === 2 && (
            <>
              {radios('fulfilment', 'How would you like to get your medicines?', [
                { value: 'collection', label: 'Collect in store', hint: `From ${branchName}` },
                { value: 'delivery', label: 'Delivered to your home, free', hint: 'Deliveries are made from Lowdham Pharmacy' },
              ])}
              <fieldset className="su-address">
                <legend>
                  Your address{values.fulfilment !== 'delivery' && <span className="su-optional"> (optional)</span>}
                </legend>
                {input('address_line1', 'Address line 1', { autoComplete: 'address-line1', maxLength: 200 })}
                {input('address_line2', 'Address line 2', { autoComplete: 'address-line2', maxLength: 200, optional: true })}
                <div className="su-pair">
                  {input('town', 'Town or village', { autoComplete: 'address-level2', maxLength: 100 })}
                  {input('county', 'County', { autoComplete: 'address-level1', maxLength: 100, optional: true })}
                </div>
                <div className="su-postcode">{input('postcode', 'Postcode', { autoComplete: 'postal-code', maxLength: 8 })}</div>
              </fieldset>
            </>
          )}

          {step === 3 && (
            <>
              {radios('order_method', 'How will you order your repeat prescriptions?', [
                { value: 'nhs_app', label: 'Using the NHS App', hint: 'You’ll need to nominate us as your pharmacy in the app' },
                { value: 'telephone', label: 'By phone', hint: 'Using our answering machine ordering line' },
              ])}
              {radios(
                'notify_by',
                'How should we tell you it’s ready?',
                [
                  { value: 'whatsapp', label: 'WhatsApp' },
                  { value: 'text', label: 'Text message' },
                  { value: 'phone', label: 'Phone call' },
                  { value: 'email', label: 'Email' },
                ],
                'Optional.',
              )}
              <p className="ask-hint su-privacy">
                We use these details only to set up and manage your prescriptions.
              </p>
            </>
          )}

          {status === 'failed' && (
            <p className="ask-error ask-failed" role="alert">
              Sorry, that didn’t send. Try again, or call {branches[0].name} on {branches[0].phoneDisplay}.
            </p>
          )}

          <div className="ask-actions">
            {step === 0 ? (
              <button type="button" className="btn ask-cancel" onClick={(e) => close(e.currentTarget)}>
                Cancel
              </button>
            ) : (
              <button type="button" className="btn ask-cancel" onClick={() => goTo(step - 1)}>
                Back
              </button>
            )}
            <button type="submit" className="btn btn-blue" disabled={status === 'sending'}>
              {step < STEPS.length - 1 ? 'Continue' : status === 'sending' ? 'Signing up…' : 'Sign up'}
            </button>
          </div>
          <Honeypot />
        </form>
      )}
    </dialog>
  )
})
