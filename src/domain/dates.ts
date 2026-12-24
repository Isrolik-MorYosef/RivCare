import type { ClockTime, IsoDate } from './types'

const LOCALE = 'he-IL'
const DAY_MS = 86_400_000

const pad = (n: number) => String(n).padStart(2, '0')

export const toIsoDate = (d: Date): IsoDate =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const toClockTime = (d: Date): ClockTime => `${pad(d.getHours())}:${pad(d.getMinutes())}`

/** Local midnight. `new Date('2026-01-01')` would be read as UTC instead. */
export function parseIsoDate(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Whole-day arithmetic runs in UTC so daylight saving changes cannot shift a date. */
const dayNumber = (iso: IsoDate) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY_MS
}

export const addDays = (iso: IsoDate, days: number): IsoDate =>
  new Date((dayNumber(iso) + days) * DAY_MS).toISOString().slice(0, 10)

export const daysBetween = (from: IsoDate, to: IsoDate) => dayNumber(to) - dayNumber(from)

export const weekday = (iso: IsoDate) => parseIsoDate(iso).getDay()

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(LOCALE, options)
  return (iso: IsoDate) => formatter.format(parseIsoDate(iso))
}

/** יום חמישי, 24 בדצמבר 2026 */
export const formatFullDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
/** 24 בדצמבר 2026 */
export const formatDate = format({ day: 'numeric', month: 'long', year: 'numeric' })
/** 24 בדצמבר */
export const formatDayMonth = format({ day: 'numeric', month: 'long' })
/** יום חמישי */
export const formatWeekday = format({ weekday: 'long' })
/** דצמבר 2026 */
export const formatMonth = format({ month: 'long', year: 'numeric' })
/** 24.12 */
export const formatNumericDay = (iso: IsoDate) => {
  const [, m, d] = iso.split('-').map(Number)
  return `${d}.${m}`
}

const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })

/** היום, מחר, בעוד 5 ימים */
export const formatRelativeDay = (iso: IsoDate, today: IsoDate) =>
  relative.format(daysBetween(today, iso), 'day')

export function formatTimestamp(at: string, today: IsoDate) {
  const date = new Date(at)
  const iso = toIsoDate(date)
  const age = daysBetween(iso, today)
  return `${age <= 1 ? formatRelativeDay(iso, today) : formatDayMonth(iso)}, ${toClockTime(date)}`
}

export function ageInYears(birthDate: IsoDate, today: IsoDate) {
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4))
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years
}

/** Weeks (Sunday first) that cover the month containing `iso`. */
export function monthGrid(iso: IsoDate): IsoDate[] {
  const first = `${iso.slice(0, 7)}-01`
  const start = addDays(first, -weekday(first))
  const date = parseIsoDate(first)
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const cells = Math.ceil((weekday(first) + daysInMonth) / 7) * 7
  return Array.from({ length: cells }, (_, i) => addDays(start, i))
}

export function shiftMonth(iso: IsoDate, months: number): IsoDate {
  const date = parseIsoDate(iso)
  return toIsoDate(new Date(date.getFullYear(), date.getMonth() + months, 1))
}
