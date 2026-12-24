import clsx from 'clsx'
import { EVENT_VISUALS } from '../../components/care/visuals'
import { useCare } from '../../data/care-context'
import { formatFullDate, formatNumericDay } from '../../domain/dates'
import { count } from '../../domain/labels'
import { dosesOn, positionOn, sortEvents } from '../../domain/schedule'
import type { IsoDate } from '../../domain/types'

const LABEL = { visit: 'bg-visit-tint text-visit', procedure: 'bg-procedure-tint text-procedure' }
const DOT = { visit: 'bg-visit', procedure: 'bg-procedure' }
const look = <T,>(map: { visit: T; procedure: T }, tone: string, other: T) =>
  tone === 'visit' || tone === 'procedure' ? map[tone] : other

/** `lead` decides which number is large: the calendar date or the protocol day. */
export function DayCell({ date, lead, selected, muted, onSelect }: {
  date: IsoDate
  lead: 'date' | 'protocol'
  selected: boolean
  muted: boolean
  onSelect: () => void
}) {
  const { data, today } = useCare()
  const position = positionOn(data.protocol, date)
  const events = sortEvents(data.events.filter((e) => e.date === date))
  const doses = dosesOn(date, data.medications, data.doseRecords, data.protocol?.periods ?? [])
  const dayOfMonth = Number(date.slice(8))
  const isToday = date === today

  const label = [
    formatFullDate(date), isToday && 'היום',
    position && `יום ${position.day} ב${position.period.name}`,
    doses.length > 0 && count(doses.length, 'מנה מתוכננת אחת', 'מנות מתוכננות'),
    ...events.map((e) => e.title),
  ].filter(Boolean).join(', ')

  return (
    <button
      type="button" aria-label={label} aria-pressed={selected} aria-current={isToday ? 'date' : undefined} onClick={onSelect}
      className={clsx(
        'relative flex min-h-17 min-w-0 flex-col p-1.5 text-start transition-colors focus-visible:z-10 sm:min-h-27 sm:p-2',
        muted ? 'bg-canvas text-ink-muted' : 'bg-surface hover:bg-canvas',
        selected && 'z-1 ring-2 ring-brand ring-inset',
      )}
    >
      <span className="flex w-full flex-col items-center sm:flex-row sm:justify-between">
        <span className={clsx('grid h-7 min-w-7 place-items-center rounded-full px-1 font-semibold', isToday && 'bg-brand text-white')}>
          {lead === 'date' ? dayOfMonth : position?.day}
        </span>
        <span className={clsx('text-caption leading-tight', position?.day === 1 || (position && position.day % 7 === 1) ? 'font-semibold text-brand' : 'text-ink-muted')}>
          {lead === 'date'
            ? position && <><span className="max-sm:hidden">יום </span>{position.day}</>
            : formatNumericDay(date)}
        </span>
      </span>

      <span className="mt-auto flex w-full justify-center gap-1 pb-1 sm:hidden">
        {doses.length > 0 && <span className="size-1.5 rounded-full bg-brand" />}
        {events.map((e) => <span key={e.id} className={clsx('size-1.5 rounded-full', look(DOT, EVENT_VISUALS[e.type].tone, 'bg-ink-muted'))} />)}
      </span>

      <span className="mt-1.5 hidden w-full flex-1 flex-col gap-1 sm:flex">
        {events.slice(0, 2).map((e) => (
          <span key={e.id} className={clsx('truncate rounded px-1.5 py-0.5 text-caption font-medium', look(LABEL, EVENT_VISUALS[e.type].tone, 'bg-sunken text-ink-soft'))}>
            <bdi>{e.title}</bdi>
          </span>
        ))}
        {events.length > 2 && <span className="text-caption text-ink-muted">ועוד {events.length - 2}</span>}
        {doses.length > 0 && (
          <span className="mt-auto flex items-center gap-1.5 text-caption text-ink-soft">
            <span className="size-2 rounded-full bg-brand" />{count(doses.length, 'מנה אחת', 'מנות')}
          </span>
        )}
      </span>
    </button>
  )
}
