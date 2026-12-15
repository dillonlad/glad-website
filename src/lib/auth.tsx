/* eslint-disable react-refresh/only-export-components -- provider and hook belong together */
// Customer accounts: the Cognito user pool's app client "GladWebsite", used straight from our own
// pages (components/account) through Amplify Auth. Sign-in uses SRP, so the password itself is never
// sent anywhere. Unset VITE_COGNITO_USER_POOL_ID / VITE_COGNITO_CLIENT_ID and accounts are switched off.

import { Amplify } from 'aws-amplify'
import { fetchAuthSession, fetchUserAttributes, getCurrentUser, signOut as amplifySignOut } from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { websiteUser, type WebsiteUser } from './websiteApi'

const POOL_ID = import.meta.env.VITE_COGNITO_USER_POOL_ID?.trim()
const CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID?.trim()

export const AUTH_ENABLED = Boolean(POOL_ID && CLIENT_ID)

let configured = false
function configure() {
  if (configured || !AUTH_ENABLED) return
  Amplify.configure({
    Auth: { Cognito: { userPoolId: POOL_ID!, userPoolClientId: CLIENT_ID!, loginWith: { email: true }, signUpVerificationMethod: 'code' } },
  })
  configured = true
}

export interface Account {
  /** False when VITE_COGNITO_* aren't set. */
  enabled: boolean
  /** True until we know whether someone is signed in (and always during the prerender). */
  loading: boolean
  signedIn: boolean
  email?: string
  /** Re-reads the signed-in user; call after signing in. */
  refresh: () => Promise<void>
  signOut: () => Promise<void>
  /** Current access token, refreshed when needed, for API calls (orders, saved details). */
  getAccessToken: () => Promise<string | undefined>
  /** The customer's row from GET /website/user, fetched once signed in. */
  profile: { status: 'idle' | 'loading' | 'ready' | 'error'; user?: WebsiteUser }
  /** PUT /website/user. Throws when it fails, so the page can say so. */
  saveName: (name: string) => Promise<void>
}

const noop = async () => {}
// Outside the provider (the prerender) the pages still render, in their loading state.
const AccountContext = createContext<Account>({
  enabled: AUTH_ENABLED,
  loading: true,
  signedIn: false,
  refresh: noop,
  signOut: noop,
  getAccessToken: async () => undefined,
  profile: { status: 'idle' },
  saveName: noop,
})

export function AccountProvider({ children }: { children: ReactNode }) {
  configure()
  const [state, setState] = useState<{ loading: boolean; signedIn: boolean; email?: string }>({
    loading: AUTH_ENABLED,
    signedIn: false,
  })

  const refresh = useCallback(async () => {
    if (!AUTH_ENABLED) return
    try {
      await getCurrentUser()
      const attrs = await fetchUserAttributes().catch(() => ({}) as Record<string, string | undefined>)
      setState({ loading: false, signedIn: true, email: attrs.email })
    } catch {
      setState({ loading: false, signedIn: false })
    }
  }, [])

  useEffect(() => {
    if (!AUTH_ENABLED) return
    void refresh()
    // Keeps the header in step with sign-in, sign-out and an expired session (also from other tabs' storage).
    return Hub.listen('auth', ({ payload }) => {
      if (['signedIn', 'signedOut', 'tokenRefresh_failure'].includes(payload.event)) void refresh()
    })
  }, [refresh])

  const signOut = useCallback(async () => {
    await amplifySignOut().catch(() => {})
    setState({ loading: false, signedIn: false })
  }, [])

  const getAccessToken = useCallback(async () => {
    const session = await fetchAuthSession().catch(() => undefined)
    return session?.tokens?.accessToken?.toString()
  }, [])

  // Once signed in, fetch the customer's row (GET /website/user, made on first call).
  const [profile, setProfile] = useState<Account['profile']>({ status: 'idle' })
  useEffect(() => {
    if (!state.signedIn) {
      setProfile({ status: 'idle' })
      return
    }
    let live = true
    setProfile({ status: 'loading' })
    void (async () => {
      try {
        const token = await getAccessToken()
        if (!token) throw new Error('No access token')
        const user = await websiteUser(token)
        if (live) setProfile({ status: 'ready', user })
      } catch {
        if (live) setProfile({ status: 'error' })
      }
    })()
    return () => {
      live = false
    }
  }, [state.signedIn, getAccessToken])

  const saveName = useCallback(
    async (name: string) => {
      const token = await getAccessToken()
      if (!token) throw new Error('No access token')
      const user = await websiteUser(token, name)
      setProfile({ status: 'ready', user })
    },
    [getAccessToken],
  )

  const value = useMemo<Account>(
    () => ({ enabled: AUTH_ENABLED, ...state, refresh, signOut, getAccessToken, profile, saveName }),
    [state, refresh, signOut, getAccessToken, profile, saveName],
  )
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export const useAccount = () => useContext(AccountContext)

/** A safe in-site path to return to after signing in (never another site). */
export function safeNext(raw: string | null | undefined) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\') ? raw : '/'
}

/** Plain-English messages for Cognito's errors. */
export function authErrorMessage(err: unknown, context: 'sign-in' | 'create' | 'code' | 'reset' = 'sign-in'): string {
  const e = err as { name?: string; message?: string }
  switch (e?.name) {
    case 'NotAuthorizedException':
      if (/attempts exceeded/i.test(e.message ?? '')) return 'Too many tries. Wait a few minutes, then try again.'
      return context === 'sign-in'
        ? 'That email and password don’t match. Check them and try again, or reset your password.'
        : 'That didn’t work. Check your details and try again.'
    case 'UserNotFoundException':
      return 'That email and password don’t match. Check them and try again, or reset your password.'
    case 'UsernameExistsException':
      return 'There’s already an account with this email. Sign in instead, or reset your password.'
    case 'InvalidPasswordException':
      return 'Choose a password with at least 8 characters, including an upper and lower case letter, a number and a symbol.'
    case 'CodeMismatchException':
      return 'That code isn’t right. Check the email we sent and try again.'
    case 'ExpiredCodeException':
      return 'That code has expired. Send a new one and use that instead.'
    case 'LimitExceededException':
    case 'TooManyRequestsException':
    case 'TooManyFailedAttemptsException':
      return 'Too many tries. Wait a few minutes, then try again.'
    case 'CodeDeliveryFailureException':
      return 'We couldn’t send the email. Check the address and try again.'
    case 'NetworkError':
      return 'We couldn’t reach the sign-in service. Check your connection and try again.'
    default:
      return 'Something went wrong on our side. Try again in a moment.'
  }
}

/** The pool's password rules, checked before we send anything. Null when the password passes. */
export function passwordProblem(pw: string): string | null {
  const missing = [
    pw.length < 8 && 'at least 8 characters',
    !/[A-Z]/.test(pw) && 'an upper case letter',
    !/[a-z]/.test(pw) && 'a lower case letter',
    !/[0-9]/.test(pw) && 'a number',
    !/[^A-Za-z0-9]/.test(pw) && 'a symbol',
  ].filter(Boolean) as string[]
  if (!missing.length) return null
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}` : missing[0]
  return `Your password needs ${list}.`
}

export const PASSWORD_RULES = 'At least 8 characters, with an upper and lower case letter, a number and a symbol.'
