import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './basket.css'

export interface ToastNote {
  /** Changes on every add, so adding the same thing twice restarts the toast. */
  key: number
  name: string
  qty: number
  /** True when the per-order limit stopped the quantity going up. */
  atLimit: boolean
}

const SHOW_MS = 6000

/** The fixed "added to your basket" confirmation. Stays while hovered or focused. */
export function BasketToast({ note, onClose }: { note: ToastNote | null; onClose: () => void }) {
  const [held, setHeld] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!note || held) return
    const id = window.setTimeout(onClose, SHOW_MS)
    return () => window.clearTimeout(id)
  }, [note, held, onClose])

  useEffect(() => {
    if (!note) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [note, onClose])

  return (
    // The live region is always in the page, so screen readers announce each new note.
    <div className="toast-region" role="status" aria-live="polite">
      {note && (
        <div
          key={note.key}
          ref={box}
          className="toast"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={(e) => {
            if (!box.current?.contains(e.relatedTarget as Node | null)) setHeld(false)
          }}
        >
          <span className="toast-mark" aria-hidden="true">
            <Check size={18} strokeWidth={3} />
          </span>
          <p className="toast-text">
            <strong>{note.atLimit ? 'That’s the most per order' : 'Added to your basket'}</strong>
            <span className="toast-name">
              {note.name}
              {note.qty > 1 && <span className="toast-qty"> · {note.qty} in basket</span>}
            </span>
          </p>
          <Link className="btn toast-view" to="/basket" onClick={onClose}>
            View basket
          </Link>
          <button type="button" className="toast-close" onClick={onClose} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
