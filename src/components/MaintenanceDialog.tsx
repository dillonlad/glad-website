import { MessageCircle, Phone } from 'lucide-react'
import { forwardRef } from 'react'
import { branches, links } from '../data/site'

/** Shown in place of the online forms while VITE_MAINTENANCE is on (see lib/flags.ts). */
export const MaintenanceDialog = forwardRef<HTMLDialogElement>(function MaintenanceDialog(_props, ref) {
  return (
    <dialog
      ref={ref}
      className="shop-dialog maint-dialog"
      aria-labelledby="maint-dialog-title"
      aria-describedby="maint-dialog-text"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <h2 id="maint-dialog-title" className="shop-dialog-title">
        We’re doing some website maintenance
      </h2>
      <p id="maint-dialog-text">Our online forms are unavailable for now. Call or message us and we’ll help straight away.</p>
      <ul className="maint-contacts">
        {branches.map((b) => (
          <li key={b.id}>
            <a className="maint-call" href={b.phoneHref}>
              <Phone aria-hidden="true" size={18} />
              <span>
                <span className="maint-branch">{b.name}</span>
                {b.phoneDisplay}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="maint-actions">
        <a className="btn btn-green" href={links.whatsapp} target="_blank" rel="noreferrer">
          <MessageCircle aria-hidden="true" size={18} />
          Message us on WhatsApp
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        <form method="dialog">
          <button type="submit" className="btn ask-cancel" autoFocus>
            Close
          </button>
        </form>
      </div>
    </dialog>
  )
})
