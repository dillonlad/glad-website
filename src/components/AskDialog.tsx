import { forwardRef, useState, type FormEvent } from 'react'
import { branches } from '../data/site'
import { EMAIL_PATTERN, PHONE_PATTERN, postWebsite, useSpamCheck } from '../lib/websiteApi'
import { Honeypot } from './Honeypot'

type Field = 'name' | 'email' | 'phone' | 'message'
type Errors = Partial<Record<Field | 'contact', string>>
type Status = 'idle' | 'sending' | 'sent' | 'failed'

function validate(v: Record<Field, string>): Errors {
  const errors: Errors = {}
  if (!v.name) errors.name = 'Tell us your name.'
  if (v.email && !EMAIL_PATTERN.test(v.email)) errors.email = 'Check the email address, it doesn’t look complete.'
  if (v.phone && !PHONE_PATTERN.test(v.phone)) errors.phone = 'Use digits only, for example 07700 900123.'
  if (!v.email && !v.phone) errors.contact = 'Give an email address or a phone number so we can reply.'
  return errors
}

function send(v: Record<Field, string>, spam: object) {
  return postWebsite('/contact', {
    name: v.name,
    email: v.email || null,
    phone: v.phone || null,
    message: v.message || null,
    ...spam,
  })
}

const EMPTY: Record<Field, string> = { name: '', email: '', phone: '', message: '' }

export const AskDialog = forwardRef<HTMLDialogElement>(function AskDialog(_props, ref) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const spamCheck = useSpamCheck()

  const set = (field: Field) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    // Clear a field's error as soon as the person starts fixing it.
    if (errors[field] || ((field === 'email' || field === 'phone') && errors.contact)) {
      setErrors((er) => ({ ...er, [field]: undefined, ...(field === 'email' || field === 'phone' ? { contact: undefined } : {}) }))
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()])) as Record<Field, string>
    const found = validate(trimmed)
    setErrors(found)
    if (Object.keys(found).length) {
      const first = (['name', 'email', 'phone'] as const).find((f) => found[f] || (f === 'email' && found.contact))
      if (first) (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus()
      return
    }
    setStatus('sending')
    try {
      await send(trimmed, spamCheck.spamFields(e.currentTarget))
      spamCheck.reset()
      setStatus('sent')
    } catch (err) {
      console.error(err)
      setStatus('failed')
    }
  }

  // Reset once closed after a successful send, so the next question starts on a clean form.
  function onClose() {
    if (status === 'sent') {
      setValues(EMPTY)
      setStatus('idle')
    }
    setErrors({})
  }

  const close = (el: HTMLElement) => el.closest('dialog')?.close()
  const describedBy = (field: Field, alsoContact = false) =>
    [errors[field] && `ask-${field}-error`, alsoContact && errors.contact && 'ask-contact-error'].filter(Boolean).join(' ') || undefined

  return (
    <dialog
      ref={ref}
      className="shop-dialog ask-dialog"
      aria-labelledby="ask-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      {status === 'sent' ? (
        <div className="ask-sent" role="status">
          <h2 id="ask-dialog-title" className="shop-dialog-title">
            Thanks, {values.name.trim().split(/\s+/)[0]}. We’ve got your question.
          </h2>
          <p>A member of the pharmacy team will reply during opening hours.</p>
          <button type="button" className="btn btn-navy" autoFocus onClick={(e) => close(e.currentTarget)}>
            Done
          </button>
        </div>
      ) : (
        <form className="ask-form" noValidate onSubmit={onSubmit} {...spamCheck.formProps}>
          <h2 id="ask-dialog-title" className="shop-dialog-title">
            Ask your pharmacist
          </h2>
          <p className="ask-intro">
            Send us a question and we’ll reply during opening hours. For anything urgent, call us or NHS&nbsp;111. In an
            emergency, call 999.
          </p>

          <div className="ask-field">
            <label htmlFor="ask-name">Your name</label>
            <input
              id="ask-name"
              name="name"
              autoComplete="name"
              maxLength={100}
              value={values.name}
              onChange={set('name')}
              aria-invalid={!!errors.name}
              aria-describedby={describedBy('name')}
              autoFocus
            />
            {errors.name && (
              <p id="ask-name-error" className="ask-error">
                {errors.name}
              </p>
            )}
          </div>

          <fieldset className="ask-contact" aria-describedby="ask-contact-hint">
            <legend>How should we reply?</legend>
            <p id="ask-contact-hint" className="ask-hint">
              Email, phone, or both.
            </p>
            <div className="ask-field">
              <label htmlFor="ask-email">Email</label>
              <input
                id="ask-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={values.email}
                onChange={set('email')}
                aria-invalid={!!errors.email || !!errors.contact}
                aria-describedby={describedBy('email', true)}
              />
              {errors.email && (
                <p id="ask-email-error" className="ask-error">
                  {errors.email}
                </p>
              )}
            </div>
            <div className="ask-field">
              <label htmlFor="ask-phone">Phone</label>
              <input
                id="ask-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={20}
                value={values.phone}
                onChange={set('phone')}
                aria-invalid={!!errors.phone || !!errors.contact}
                aria-describedby={describedBy('phone', true)}
              />
              {errors.phone && (
                <p id="ask-phone-error" className="ask-error">
                  {errors.phone}
                </p>
              )}
            </div>
            {errors.contact && (
              <p id="ask-contact-error" className="ask-error">
                {errors.contact}
              </p>
            )}
          </fieldset>

          <div className="ask-field">
            <label htmlFor="ask-message">Your question</label>
            <textarea id="ask-message" name="message" rows={4} maxLength={5000} value={values.message} onChange={set('message')} />
          </div>

          {status === 'failed' && (
            <p className="ask-error ask-failed" role="alert">
              Sorry, that didn’t send. Try again, or call {branches[0].name} on {branches[0].phoneDisplay}.
            </p>
          )}

          <div className="ask-actions">
            <button type="button" className="btn ask-cancel" onClick={(e) => close(e.currentTarget)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-blue" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send question'}
            </button>
          </div>
          <Honeypot />
        </form>
      )}
    </dialog>
  )
})
