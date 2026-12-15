import {
  autoSignIn,
  confirmResetPassword,
  confirmSignUp,
  resendSignUpCode,
  resetPassword,
  signIn,
  signUp,
} from 'aws-amplify/auth'
import { ArrowRight, CircleCheck, Eye, EyeOff } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { authErrorMessage, passwordProblem, PASSWORD_RULES, safeNext, useAccount } from '../../lib/auth'
import './account.css'

/** Carried between the pages in router state, so an email address never goes in the URL. */
interface Handoff {
  email?: string
  notice?: string
  verify?: boolean
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const normaliseEmail = (s: string) => s.trim().toLowerCase()

// ---------- Shared pieces ----------

function Shell({ title, intro, children, aside }: { title: string; intro?: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="acct">
      <div className="wrap acct-main">
        <h1 className="acct-title">{title}</h1>
        {intro && <p className="acct-intro">{intro}</p>}
        <div className="ticket acct-ticket">
          <span className="ticket-eyelet" aria-hidden="true" />
          {children}
        </div>
        {aside}
      </div>
    </div>
  )
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string
  hint?: string
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
}) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="ask-field acct-field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="acct-hint">
          {hint}
        </p>
      )}
      {children({ id, describedBy, invalid: !!error })}
      {error && (
        <p id={`${id}-error`} className="acct-error">
          {error}
        </p>
      )}
    </div>
  )
}

function EmailInput(props: { value: string; onChange: (v: string) => void; error?: string; autoFocus?: boolean }) {
  return (
    <Field label="Email address" error={props.error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          maxLength={254}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          autoFocus={props.autoFocus}
        />
      )}
    </Field>
  )
}

function PasswordInput(props: {
  label?: string
  value: string
  onChange: (v: string) => void
  error?: string
  hint?: string
  autoComplete: 'current-password' | 'new-password'
  autoFocus?: boolean
}) {
  const [shown, setShown] = useState(false)
  return (
    <Field label={props.label ?? 'Password'} error={props.error} hint={props.hint}>
      {({ id, describedBy, invalid }) => (
        <div className="acct-pw">
          <input
            id={id}
            type={shown ? 'text' : 'password'}
            autoComplete={props.autoComplete}
            spellCheck={false}
            maxLength={256}
            value={props.value}
            onChange={(e) => props.onChange(e.target.value)}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            autoFocus={props.autoFocus}
          />
          <button
            type="button"
            className="acct-pw-toggle"
            onClick={() => setShown((v) => !v)}
            aria-pressed={shown}
            aria-label={shown ? 'Hide password' : 'Show password'}
          >
            {shown ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
          </button>
        </div>
      )}
    </Field>
  )
}

function CodeInput(props: { value: string; onChange: (v: string) => void; error?: string; autoFocus?: boolean }) {
  return (
    <Field label="Code from the email" error={props.error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          className="acct-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value.replace(/\D/g, ''))}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          autoFocus={props.autoFocus}
        />
      )}
    </Field>
  )
}

/** Form-level problem, announced and focused so keyboard and screen reader users land on it. */
function Alert({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => ref.current?.focus(), [children])
  return (
    <p ref={ref} className="acct-alert" role="alert" tabIndex={-1}>
      {children}
    </p>
  )
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="acct-notice" role="status">
      <CircleCheck aria-hidden="true" size={20} />
      <span>{children}</span>
    </p>
  )
}

function Submit({ busy, children, busyText }: { busy: boolean; children: ReactNode; busyText: string }) {
  return (
    <button type="submit" className="btn btn-navy acct-submit" disabled={busy} aria-busy={busy}>
      {busy ? busyText : children}
    </button>
  )
}

/** Shown on every account page once someone is signed in. */
function SignedIn({ next }: { next: string }) {
  const { email, signOut } = useAccount()
  const [busy, setBusy] = useState(false)
  return (
    <Shell title="You’re signed in">
      <div className="acct-form">
        <p className="acct-who">
          Signed in as <strong>{email ?? 'your account'}</strong>
        </p>
        <Link className="btn btn-navy acct-submit" to={next}>
          Carry on <ArrowRight aria-hidden="true" size={18} />
        </Link>
        <button
          type="button"
          className="btn acct-secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            await signOut()
            setBusy(false)
          }}
        >
          {busy ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </Shell>
  )
}

function Unavailable() {
  return (
    <Shell title="Accounts are coming soon">
      <div className="acct-form">
        <p>You can’t sign in on the website yet. Everything else works without an account.</p>
        <Link className="btn btn-navy acct-submit" to="/">
          Back to the home page
        </Link>
      </div>
    </Shell>
  )
}

function useNext() {
  const [params] = useSearchParams()
  return safeNext(params.get('next'))
}

/** Keeps ?next= when moving between the account pages. */
function withNext(path: string, next: string) {
  return next === '/' ? path : `${path}?next=${encodeURIComponent(next)}`
}

// ---------- Sign in ----------

export function SignInPage() {
  const account = useAccount()
  const navigate = useNavigate()
  const handoff = (useLocation().state ?? {}) as Handoff
  const next = useNext()
  const [email, setEmail] = useState(handoff.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  if (!account.enabled) return <Unavailable />
  if (account.signedIn && !busy) return <SignedIn next={next} />

  async function submit(e: FormEvent) {
    e.preventDefault()
    const username = normaliseEmail(email)
    const found = {
      email: !username ? 'Enter your email address.' : !EMAIL_RE.test(username) ? 'Enter an email address like name@example.com.' : undefined,
      password: !password ? 'Enter your password.' : undefined,
    }
    setErrors(found)
    if (found.email || found.password) return
    setBusy(true)
    try {
      const { nextStep } = await signIn({ username, password })
      switch (nextStep.signInStep) {
        case 'DONE':
          await account.refresh()
          navigate(next, { replace: true })
          return
        case 'CONFIRM_SIGN_UP':
          await resendSignUpCode({ username }).catch(() => {})
          navigate(withNext('/create-account', next), {
            state: { email: username, verify: true, notice: 'You still need to confirm your email. We’ve sent you a new code.' } satisfies Handoff,
          })
          return
        case 'RESET_PASSWORD':
          navigate(withNext('/forgot-password', next), {
            state: { email: username, notice: 'You need to choose a new password before you can sign in.' } satisfies Handoff,
          })
          return
        default:
          setErrors({ form: 'This account needs a sign-in step the website doesn’t support yet. Call us and we’ll help.' })
      }
    } catch (err) {
      if ((err as Error).name === 'UserAlreadyAuthenticatedException') {
        await account.refresh()
        navigate(next, { replace: true })
        return
      }
      if ((err as Error).name === 'UserNotConfirmedException') {
        await resendSignUpCode({ username }).catch(() => {})
        navigate(withNext('/create-account', next), {
          state: { email: username, verify: true, notice: 'You still need to confirm your email. We’ve sent you a new code.' } satisfies Handoff,
        })
        return
      }
      setErrors({ form: authErrorMessage(err, 'sign-in') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell
      title="Sign in"
      intro="Use the email address and password for your Glad Pharmacy account."
      aside={
        <p className="acct-switch">
          New here?{' '}
          <Link className="link-more" to={withNext('/create-account', next)}>
            Create an account <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </p>
      }
    >
      <form className="acct-form" onSubmit={submit} noValidate>
        {handoff.notice && <Notice>{handoff.notice}</Notice>}
        {errors.form && <Alert>{errors.form}</Alert>}
        <EmailInput value={email} onChange={setEmail} error={errors.email} autoFocus={!handoff.email} />
        <PasswordInput
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="current-password"
          autoFocus={!!handoff.email}
        />
        <Link className="acct-link acct-forgot" to={withNext('/forgot-password', next)} state={{ email: normaliseEmail(email) } satisfies Handoff}>
          Forgot your password?
        </Link>
        <Submit busy={busy} busyText="Signing in…">
          Sign in
        </Submit>
      </form>
    </Shell>
  )
}

// ---------- Create account (and confirm the email code) ----------

const RESEND_WAIT = 30

function useCooldown() {
  const [left, setLeft] = useState(0)
  useEffect(() => {
    if (left <= 0) return
    const id = window.setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => window.clearTimeout(id)
  }, [left])
  return [left, () => setLeft(RESEND_WAIT)] as const
}

export function CreateAccountPage() {
  const account = useAccount()
  const navigate = useNavigate()
  const handoff = (useLocation().state ?? {}) as Handoff
  const next = useNext()
  const [step, setStep] = useState<'details' | 'verify'>(handoff.verify && handoff.email ? 'verify' : 'details')
  const [email, setEmail] = useState(handoff.email ?? '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState(handoff.notice)
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirm?: string; code?: string; form?: ReactNode }>({})
  const [busy, setBusy] = useState(false)
  // Set when the code is confirmed in this visit after signing up here, so we can sign straight in.
  const [canAutoSignIn, setCanAutoSignIn] = useState(false)
  const [cooldown, startCooldown] = useCooldown()

  if (!account.enabled) return <Unavailable />
  if (account.signedIn && !busy) return <SignedIn next={next} />

  async function submitDetails(e: FormEvent) {
    e.preventDefault()
    const username = normaliseEmail(email)
    const found = {
      email: !username ? 'Enter your email address.' : !EMAIL_RE.test(username) ? 'Enter an email address like name@example.com.' : undefined,
      password: !password ? 'Choose a password.' : (passwordProblem(password) ?? undefined),
      confirm: !confirm ? 'Type your password again.' : confirm !== password ? 'The passwords don’t match. Type the same password in both boxes.' : undefined,
    }
    setErrors(found)
    if (found.email || found.password || found.confirm) return
    setBusy(true)
    try {
      const { nextStep } = await signUp({ username, password, options: { userAttributes: { email: username }, autoSignIn: true } })
      setEmail(username)
      if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        setCanAutoSignIn(true)
        setNotice(undefined)
        setStep('verify')
        startCooldown()
      } else if (nextStep.signUpStep === 'COMPLETE_AUTO_SIGN_IN') {
        await autoSignIn()
        await account.refresh()
        navigate(next, { replace: true })
      }
    } catch (err) {
      const name = (err as Error).name
      setErrors({
        form:
          name === 'UsernameExistsException' ? (
            <>
              There’s already an account with this email.{' '}
              <Link to={withNext('/sign-in', next)} state={{ email: username } satisfies Handoff}>
                Sign in
              </Link>{' '}
              or{' '}
              <Link to={withNext('/forgot-password', next)} state={{ email: username } satisfies Handoff}>
                reset your password
              </Link>
              .
            </>
          ) : (
            authErrorMessage(err, 'create')
          ),
      })
    } finally {
      setBusy(false)
    }
  }

  async function submitCode(e: FormEvent) {
    e.preventDefault()
    if (code.length !== 6) {
      setErrors({ code: 'Enter the 6-digit code from the email.' })
      return
    }
    setErrors({})
    setBusy(true)
    try {
      const { nextStep } = await confirmSignUp({ username: email, confirmationCode: code })
      if (canAutoSignIn && nextStep.signUpStep === 'COMPLETE_AUTO_SIGN_IN') {
        await autoSignIn()
        await account.refresh()
        navigate(next, { replace: true })
        return
      }
      navigate(withNext('/sign-in', next), {
        replace: true,
        state: { email, notice: 'Your email is confirmed. Sign in to carry on.' } satisfies Handoff,
      })
    } catch (err) {
      setErrors({ form: authErrorMessage(err, 'code') })
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    setErrors({})
    try {
      await resendSignUpCode({ username: email })
      setNotice(`We’ve sent a new code to ${email}.`)
      startCooldown()
    } catch (err) {
      setErrors({ form: authErrorMessage(err, 'code') })
    }
  }

  if (step === 'verify')
    return (
      <Shell title="Check your email" intro={<>We’ve sent a 6-digit code to <strong>{email}</strong>. It can take a minute to arrive, and may land in spam.</>}>
        <form className="acct-form" onSubmit={submitCode} noValidate>
          {notice && <Notice>{notice}</Notice>}
          {errors.form && <Alert>{errors.form}</Alert>}
          <CodeInput value={code} onChange={setCode} error={errors.code} autoFocus />
          <Submit busy={busy} busyText="Confirming…">
            Confirm email
          </Submit>
          <p className="acct-small">
            No email?{' '}
            <button type="button" className="acct-link" onClick={resend} disabled={cooldown > 0}>
              {cooldown > 0 ? `Send a new code in ${cooldown}s` : 'Send a new code'}
            </button>
          </p>
        </form>
      </Shell>
    )

  return (
    <Shell
      title="Create an account"
      intro="You’ll need an email address you can open now: we’ll send a code to confirm it."
      aside={
        <p className="acct-switch">
          Already have an account?{' '}
          <Link className="link-more" to={withNext('/sign-in', next)}>
            Sign in <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </p>
      }
    >
      <form className="acct-form" onSubmit={submitDetails} noValidate>
        {notice && <Notice>{notice}</Notice>}
        {errors.form && <Alert>{errors.form}</Alert>}
        <EmailInput value={email} onChange={setEmail} error={errors.email} autoFocus />
        <PasswordInput
          label="Choose a password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          hint={PASSWORD_RULES}
          autoComplete="new-password"
        />
        <PasswordInput label="Repeat your password" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
        <Submit busy={busy} busyText="Creating your account…">
          Create account
        </Submit>
      </form>
    </Shell>
  )
}

// ---------- Forgot password ----------

export function ForgotPasswordPage() {
  const account = useAccount()
  const navigate = useNavigate()
  const handoff = (useLocation().state ?? {}) as Handoff
  const next = useNext()
  const [step, setStep] = useState<'request' | 'reset'>('request')
  const [email, setEmail] = useState(handoff.email ?? '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState(handoff.notice)
  const [errors, setErrors] = useState<{ email?: string; code?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const [cooldown, startCooldown] = useCooldown()

  if (!account.enabled) return <Unavailable />
  if (account.signedIn && !busy) return <SignedIn next={next} />

  async function sendCode(username: string) {
    await resetPassword({ username })
    setEmail(username)
    setStep('reset')
    startCooldown()
  }

  async function submitRequest(e: FormEvent) {
    e.preventDefault()
    const username = normaliseEmail(email)
    const problem = !username ? 'Enter your email address.' : !EMAIL_RE.test(username) ? 'Enter an email address like name@example.com.' : undefined
    setErrors({ email: problem })
    if (problem) return
    setBusy(true)
    try {
      await sendCode(username)
      setNotice(undefined)
    } catch (err) {
      setErrors({ form: authErrorMessage(err, 'reset') })
    } finally {
      setBusy(false)
    }
  }

  async function submitReset(e: FormEvent) {
    e.preventDefault()
    const found = {
      code: code.length !== 6 ? 'Enter the 6-digit code from the email.' : undefined,
      password: !password ? 'Choose a new password.' : (passwordProblem(password) ?? undefined),
    }
    setErrors(found)
    if (found.code || found.password) return
    setBusy(true)
    try {
      await confirmResetPassword({ username: email, confirmationCode: code, newPassword: password })
      navigate(withNext('/sign-in', next), {
        replace: true,
        state: { email, notice: 'Your password has been changed. Sign in with your new password.' } satisfies Handoff,
      })
    } catch (err) {
      setErrors({ form: authErrorMessage(err, 'code') })
    } finally {
      setBusy(false)
    }
  }

  if (step === 'reset')
    return (
      <Shell
        title="Choose a new password"
        intro={<>If there’s an account for <strong>{email}</strong>, we’ve emailed it a 6-digit code. It can take a minute to arrive, and may land in spam.</>}
      >
        <form className="acct-form" onSubmit={submitReset} noValidate>
          {notice && <Notice>{notice}</Notice>}
          {errors.form && <Alert>{errors.form}</Alert>}
          <CodeInput value={code} onChange={setCode} error={errors.code} autoFocus />
          <PasswordInput
            label="New password"
            value={password}
            onChange={setPassword}
            error={errors.password}
            hint={PASSWORD_RULES}
            autoComplete="new-password"
          />
          <Submit busy={busy} busyText="Saving…">
            Save new password
          </Submit>
          <p className="acct-small">
            No email?{' '}
            <button
              type="button"
              className="acct-link"
              disabled={cooldown > 0}
              onClick={async () => {
                setErrors({})
                try {
                  await sendCode(email)
                  setNotice(`We’ve sent a new code to ${email}.`)
                } catch (err) {
                  setErrors({ form: authErrorMessage(err, 'reset') })
                }
              }}
            >
              {cooldown > 0 ? `Send a new code in ${cooldown}s` : 'Send a new code'}
            </button>
          </p>
        </form>
      </Shell>
    )

  return (
    <Shell
      title="Reset your password"
      intro="Enter the email address for your account and we’ll send you a code to choose a new password."
      aside={
        <p className="acct-switch">
          Remembered it?{' '}
          <Link className="link-more" to={withNext('/sign-in', next)}>
            Sign in <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </p>
      }
    >
      <form className="acct-form" onSubmit={submitRequest} noValidate>
        {notice && <Notice>{notice}</Notice>}
        {errors.form && <Alert>{errors.form}</Alert>}
        <EmailInput value={email} onChange={setEmail} error={errors.email} autoFocus />
        <Submit busy={busy} busyText="Sending…">
          Send code
        </Submit>
      </form>
    </Shell>
  )
}

// ---------- Your name (asked once, after the first sign-in) ----------

/** Pages the name check never redirects away from. */
const NAME_EXEMPT = ['/your-name']

/**
 * Sends a signed-in customer with no saved name to /your-name, then back to where they were.
 * Mounted once in the layout. Does nothing if the account API can't be reached.
 */
export function NameGate() {
  const { signedIn, profile } = useAccount()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const needsName = signedIn && profile.status === 'ready' && !profile.user?.name
  useEffect(() => {
    if (needsName && !NAME_EXEMPT.includes(pathname)) navigate(withNext('/your-name', pathname + search), { replace: true })
  }, [needsName, pathname, search, navigate])
  return null
}

export function YourNamePage() {
  const account = useAccount()
  const navigate = useNavigate()
  const next = useNext()
  const saved = account.profile.user?.name ?? ''
  const [name, setName] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ name?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const value = name ?? saved

  useEffect(() => {
    if (account.enabled && !account.loading && !account.signedIn) navigate(withNext('/sign-in', '/your-name'), { replace: true })
  }, [account.enabled, account.loading, account.signedIn, navigate])

  if (!account.enabled) return <Unavailable />

  async function submit(e: FormEvent) {
    e.preventDefault()
    const tidy = value.split(/\s+/).filter(Boolean).join(' ')
    if (!tidy) {
      setErrors({ name: 'Enter your name.' })
      return
    }
    setErrors({})
    setBusy(true)
    try {
      await account.saveName(tidy)
      navigate(next, { replace: true })
    } catch {
      setErrors({ form: 'We couldn’t save your name just now. Check your connection and try again.' })
    } finally {
      setBusy(false)
    }
  }

  const loading = account.loading || account.profile.status === 'loading' || account.profile.status === 'idle'
  return (
    <Shell title="What’s your name?" intro="Add your name to finish setting up your account.">
      <form className="acct-form" onSubmit={submit} noValidate>
        {account.profile.status === 'error' && (
          <Alert>We couldn’t load your account just now. You can still save your name, or try again later.</Alert>
        )}
        {errors.form && <Alert>{errors.form}</Alert>}
        <Field label="Your name" error={errors.name}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              maxLength={100}
              value={value}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              autoFocus
            />
          )}
        </Field>
        <Submit busy={busy || loading} busyText={busy ? 'Saving…' : 'Loading…'}>
          Save and carry on
        </Submit>
      </form>
    </Shell>
  )
}
