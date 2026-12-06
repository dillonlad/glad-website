/**
 * Spam trap: an input moved off-screen and hidden from keyboards and screen readers, so people
 * never fill it in but form-filling bots do. The API drops any submission where it has a value.
 * Named "website" (not "company" etc.) so browser autofill leaves it alone.
 */
export function Honeypot() {
  return (
    <div className="hp-field" aria-hidden="true">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  )
}
