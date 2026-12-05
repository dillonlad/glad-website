import { createContext, useContext } from 'react'

export interface Dialogs {
  /** Opens the "Ask your pharmacist" contact form. */
  openAsk: () => void
  /** Opens the repeat prescription service sign-up form. */
  openSignup: () => void
}

export const DialogsContext = createContext<Dialogs>({ openAsk: () => {}, openSignup: () => {} })
export const useDialogs = () => useContext(DialogsContext)
