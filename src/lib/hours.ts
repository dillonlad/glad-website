import { useEffect, useState } from 'react'
import { hoursExceptions, type Branch, type DayHours, type HoursException } from '../data/site'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Current date, weekday and minute in UK time, whatever the visitor's own time zone. */
export function ukNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { date: ukDate(date), day, minute: Number(get('hour')) * 60 + Number(get('minute')) }
}

/** Today's date in UK time as YYYY-MM-DD. */
export const ukDate = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

export const formatTime = (minute: number) => {
  const h = Math.floor(minute / 60)
  const m = minute % 60
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m ? `${h12}:${String(m).padStart(2, '0')}${suffix}` : `${h12}${suffix}`
}

/** The date `offset` days after a YYYY-MM-DD date, with its weekday (0 = Sunday). */
export function addDays(iso: string, offset: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + offset))
  return { iso: date.toISOString().slice(0, 10), day: date.getUTCDay(), date }
}

const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
/** "26 Dec" */
export const shortDate = (iso: string) => dayMonth.format(addDays(iso, 0).date)

/** "9am–1pm", or "Closed" */
export const formatHours = (span: DayHours) => (span ? `${formatTime(span[0])}–${formatTime(span[1])}` : 'Closed')

const exceptionOn = (branch: Branch, iso: string) =>
  hoursExceptions.find((e) => e.date === iso && e.hours[branch.id] !== undefined)

/** A branch's hours on one date: the exception if there is one, otherwise its usual hours for that weekday. */
export function hoursOn(branch: Branch, iso: string): DayHours {
  const special = exceptionOn(branch, iso)?.hours[branch.id]
  return special !== undefined ? special : branch.hours[addDays(iso, 0).day]
}

/** The Monday-to-Sunday week containing a date. */
export function weekOf(iso: string) {
  const sinceMonday = (addDays(iso, 0).day + 6) % 7
  return Array.from({ length: 7 }, (_, i) => addDays(iso, i - sinceMonday).iso)
}

export interface SpecialDay {
  date: string
  name: string
  note: string
  hours: DayHours
  /** "*", or "**" and so on when a second footnote is showing. */
  mark: string
}

/** The exceptions to show for a branch: this week's, and those in the next two weeks. */
export function specialDays(branch: Branch, today: string): SpecialDay[] {
  const from = weekOf(today)[0]
  const until = addDays(today, 14).iso
  const shown = hoursExceptions
    .filter((e): e is HoursException => e.hours[branch.id] !== undefined && e.date >= from && e.date <= until)
    .sort((a, b) => a.date.localeCompare(b.date))
  const notes = [...new Set(shown.map((e) => e.note))]
  return shown.map((e) => ({
    date: e.date,
    name: e.name,
    note: e.note,
    hours: e.hours[branch.id] ?? null,
    mark: '*'.repeat(notes.indexOf(e.note) + 1),
  }))
}

export interface OpenStatus {
  open: boolean
  /** Ends with an asterisk when an exception affects it. */
  label: string
  /** The footnote for that asterisk, for example "* Bank holiday hours". */
  note?: string
}

export function openStatus(branch: Branch, now = ukNow()): OpenStatus {
  const special = specialDays(branch, now.date)
  const status = (open: boolean, label: string, days: string[]): OpenStatus => {
    // Point to the day named in the label if it's an exception, otherwise to one that was skipped over.
    const hit = days.map((d) => special.find((s) => s.date === d)).reverse().find(Boolean)
    return hit ? { open, label: label + hit.mark, note: `${hit.mark} ${hit.note}` } : { open, label }
  }
  const today = hoursOn(branch, now.date)
  if (today && now.minute >= today[0] && now.minute < today[1]) {
    return status(true, `Open now · closes ${formatTime(today[1])}`, [now.date])
  }
  if (today && now.minute < today[0]) {
    return status(false, `Closed · opens ${formatTime(today[0])} today`, [now.date])
  }
  const passed = [now.date]
  for (let i = 1; i <= 14; i++) {
    const { iso, day } = addDays(now.date, i)
    passed.push(iso)
    const next = hoursOn(branch, iso)
    if (next) {
      const when = i === 1 ? 'tomorrow' : i < 7 ? DAY_NAMES[day] : `${DAY_NAMES[day]} ${shortDate(iso)}`
      return status(false, `Closed · opens ${formatTime(next[0])} ${when}`, passed)
    }
  }
  return { open: false, label: 'Closed' }
}

/** Re-renders every minute so the open/closed state and now marker stay true. */
export function useUkClock() {
  const [now, setNow] = useState(() => ukNow())
  useEffect(() => {
    const id = window.setInterval(() => setNow(ukNow()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}
