import type { Branch } from '../data/site'
import { formatHours, shortDate, specialDays } from '../lib/hours'

/** Dates when a branch keeps different hours, each with an asterisk to its footnote. Nothing when there are none. */
export function SpecialHours({ branch, today }: { branch: Branch; today: string }) {
  const days = specialDays(branch, today)
  if (!days.length) return null
  const footnotes = [...new Map(days.map((d) => [d.mark, d.note]))]
  return (
    <div className="special-hours">
      <ul className="special-hours-list">
        {days.map((d) => (
          <li key={d.date}>
            <span>
              {d.name}, <time dateTime={d.date}>{shortDate(d.date)}</time>
            </span>
            <span className="special-hours-time">
              {formatHours(d.hours)}
              {d.mark}
            </span>
          </li>
        ))}
      </ul>
      {footnotes.map(([mark, note]) => (
        <p key={mark} className="special-hours-note">
          {mark} {note}
        </p>
      ))}
    </div>
  )
}
