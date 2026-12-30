import { forwardRef } from 'react'

/** Shown after checking in when someone's doctor sent them today: their prescription may not be ready yet. */
export const PrescriptionDelayDialog = forwardRef<HTMLDialogElement>(function PrescriptionDelayDialog(_props, ref) {
  return (
    <dialog
      ref={ref}
      className="shop-dialog"
      aria-labelledby="delay-dialog-title"
      aria-describedby="delay-dialog-text"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <h2 id="delay-dialog-title" className="shop-dialog-title">
        Your prescription may take a little longer
      </h2>
      <p id="delay-dialog-text">
        You’re checked in, but we may need longer to get your prescription ready. We’re handling a high volume of
        prescriptions, and it can take a while to process the surgeries’ requests.
      </p>
      <form method="dialog">
        <button type="submit" className="btn btn-blue" autoFocus>
          OK, I understand
        </button>
      </form>
    </dialog>
  )
})
