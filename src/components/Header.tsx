import { Menu, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBasket } from '../lib/basket'
import { AccountMenu } from './AccountMenu'
import { useDialogs } from './askContext'
import { Logo } from './Brand'

const NAV = [
  { label: 'NHS services', to: '/services' },
  { label: 'Prescriptions', to: '/services/repeat-prescriptions' },
  { label: 'Health advice', to: '/blog' },
  { label: 'Shop', to: '/shop' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { count: basketCount } = useBasket()
  const { openAsk } = useDialogs()
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link className="wordmark" to="/" aria-label="Glad Pharmacy, home">
          <Logo />
        </Link>

        <nav className={`site-nav ${open ? 'is-open' : ''}`} aria-label="Main">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <AccountMenu />
          <Link className="basket" to="/basket" aria-label={`Basket, ${basketCount} ${basketCount === 1 ? 'item' : 'items'}`}>
            <ShoppingBag aria-hidden="true" size={22} strokeWidth={2} />
            {basketCount > 0 && (
              <span className="basket-count" aria-hidden="true">
                {basketCount}
              </span>
            )}
          </Link>
          <button type="button" className="btn btn-blue header-ask" onClick={openAsk}>
            Ask your pharmacist
          </button>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
