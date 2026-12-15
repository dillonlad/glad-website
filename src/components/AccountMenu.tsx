import { UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAccount } from '../lib/auth'

const ACCOUNT_PAGES = ['/sign-in', '/create-account', '/forgot-password', '/your-name']

/**
 * Header profile icon. Signed out it links to our sign-in page (returning here afterwards);
 * signed in it's just the icon with a green dot, and does nothing.
 */
export function AccountMenu() {
  const account = useAccount()
  const { pathname, search } = useLocation()
  if (!account.enabled) return null

  if (account.signedIn)
    return (
      <span className="header-icon is-signed-in" title={account.email ? `Signed in as ${account.email}` : 'Signed in'}>
        <UserRound aria-hidden="true" size={22} strokeWidth={2} />
        <span className="account-dot" aria-hidden="true" />
        <span className="visually-hidden">{account.email ? `Signed in as ${account.email}` : 'Signed in'}</span>
      </span>
    )

  const here = pathname + search
  const to = ACCOUNT_PAGES.includes(pathname) || here === '/' ? '/sign-in' : `/sign-in?next=${encodeURIComponent(here)}`
  return (
    <Link className="header-icon" to={to} aria-label="Sign in" title="Sign in">
      <UserRound aria-hidden="true" size={22} strokeWidth={2} />
    </Link>
  )
}
