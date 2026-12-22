import { useEffect, useState } from 'react'
import type { WeekHours } from '../data/site'

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Current weekday and minute in UK time, whatever the visitor's own time zone. */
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
  return { day, minute: Number(get('hour')) * 60 + Number(get('minute')) }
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

export interface OpenStatus {
  open: boolean
  label: string
}

export function openStatus(hours: WeekHours, now = ukNow()): OpenStatus {
  const today = hours[now.day]
  if (today && now.minute >= today[0] && now.minute < today[1]) {
    return { open: true, label: `Open now · closes ${formatTime(today[1])}` }
  }
  if (today && now.minute < today[0]) {
    return { open: false, label: `Closed · opens ${formatTime(today[0])} today` }
  }
  for (let i = 1; i <= 7; i++) {
    const d = (now.day + i) % 7
    const next = hours[d]
    if (next) {
      const when = i === 1 ? 'tomorrow' : DAY_NAMES[d]
      return { open: false, label: `Closed · opens ${formatTime(next[0])} ${when}` }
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
