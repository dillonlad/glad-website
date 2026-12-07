import { MapPin, Phone } from 'lucide-react'
import { links, lunchNote, type Branch } from '../data/site'
import { formatTime, openStatus, type ukNow } from '../lib/hours'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const ORDER = [1, 2, 3, 4, 5, 6, 0] // display Monday first
const SCALE_START = 8 * 60
const SCALE_END = 19 * 60
const pct = (m: number) => ((m - SCALE_START) / (SCALE_END - SCALE_START)) * 100

function HoursStrip({ branch, now }: { branch: Branch; now: ReturnType<typeof ukNow> }) {
  return (
    <div className="hours">
      <ol className="hours-strip" aria-hidden="true">
        {ORDER.map((d, i) => {
          const span = branch.hours[d]
          const today = d === now.day
          return (
            <li key={d} className={today ? 'is-today' : undefined}>
              <span className="hours-track">
                {span && (
                  <span className="hours-fill" style={{ top: `${pct(span[0])}%`, bottom: `${100 - pct(span[1])}%` }} />
                )}
                {today && now.minute >= SCALE_START && now.minute <= SCALE_END && (
                  <span className="hours-now" style={{ top: `${pct(now.minute)}%` }} />
                )}
              </span>
              <span className="hours-day">{DAYS[i].slice(0, 2)}</span>
            </li>
          )
        })}
      </ol>
      <ul className="hours-list">
        {branch.hoursSummary.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="hours-note">{lunchNote}</p>
    </div>
  )
}

export function BranchTicket({ branch, now }: { branch: Branch; now: ReturnType<typeof ukNow> }) {
  const status = openStatus(branch.hours, now)
  const today = branch.hours[now.day]
  return (
    <article className="ticket branch-ticket" aria-labelledby={`${branch.id}-name`}>
      <span className="ticket-eyelet" aria-hidden="true" />
      <header className="branch-head">
        <h2 id={`${branch.id}-name`} className="branch-name">
          {branch.shortName}
        </h2>
        <p className={`status ${status.open ? 'is-open' : 'is-closed'}`} role="status">
          <span className="status-dot" aria-hidden="true" />
          {status.label}
        </p>
      </header>

      <a className="branch-call" href={branch.phoneHref}>
        <Phone aria-hidden="true" size={20} strokeWidth={2.25} />
        <span>
          <span className="visually-hidden">Call {branch.shortName} on </span>
          {branch.phoneDisplay}
        </span>
      </a>

      <HoursStrip branch={branch} now={now} />
      <p className="visually-hidden">
        {today ? `Today ${formatTime(today[0])} to ${formatTime(today[1])}.` : 'Closed today.'}
      </p>

      <a className="branch-address" href={links.directions(branch)} target="_blank" rel="noreferrer">
        <MapPin aria-hidden="true" size={16} strokeWidth={2.25} />
        <span>
          {branch.street}, {branch.town.replace(', Nottingham', '')} {branch.postcode}
          <span className="visually-hidden"> (directions, opens in a new tab)</span>
        </span>
      </a>
    </article>
  )
}
