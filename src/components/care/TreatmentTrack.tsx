import clsx from 'clsx'
import { formatNumericDay, addDays, daysBetween } from '../../domain/dates'
import { stageOf, periodEnd } from '../../domain/schedule'
import type { IsoDate, MedicalEvent, Period } from '../../domain/types'

/** All periods, drawn in proportion to their length. */
export function PeriodStrip({ periods, today, tone }: { periods: Period[]; today: IsoDate; tone: 'dark' | 'light' }) {
  const look = tone === 'dark'
    ? { rail: 'bg-white/18', fill: 'bg-brand-light', current: 'text-white', other: 'text-white/75' }
    : { rail: 'bg-sunken', fill: 'bg-brand', current: 'text-ink', other: 'text-ink-muted' }
  return (
    <ol className="flex gap-1" aria-label="תקופות הטיפול">
      {periods.map((p) => {
        const stage = stageOf(p.startDate, periodEnd(p), today)
        const done = stage === 'past' ? 100 : stage === 'upcoming' ? 0
          : ((daysBetween(p.startDate, today) + 1) / p.lengthDays) * 100
        return (
          <li key={p.id} style={{ flexGrow: p.lengthDays, flexBasis: 0 }} className="min-w-0">
            <span className={clsx('block h-2 overflow-hidden rounded-full', look.rail)}>
              <span className={clsx('block h-full rounded-full', look.fill)} style={{ width: `${done}%` }} />
            </span>
            <span className={clsx('mt-2 hidden truncate text-caption lg:block', stage === 'current' ? ['font-semibold', look.current] : look.other)}>
              {p.name}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * One period opened up into its relative days (Day 1, Day 8, Day 15...), running
 * right to left. Dots mark medical events; the pill marks today.
 */
export function PeriodTrack({ period, today, events }: { period: Period; today: IsoDate; events: MedicalEvent[] }) {
  const { lengthDays, startDate } = period
  const position = (day: number) => `${((day - 0.5) / lengthDays) * 100}%`
  const day = daysBetween(startDate, today) + 1
  const share = ((day - 0.5) / lengthDays) * 100

  const step = Math.ceil(lengthDays / 7 / 8) * 7
  const ticks = Array.from({ length: Math.ceil(lengthDays / step) }, (_, i) => i * step + 1)
  const eventDays = [...new Set(events.map((e) => daysBetween(startDate, e.date) + 1))]
    .filter((d) => d >= 1 && d <= lengthDays)

  return (
    <div className="relative pt-11 pb-12" role="img" aria-label={`יום ${day} מתוך ${lengthDays} בתקופת ${period.name}`}>
      <span
        className="absolute top-0 rounded-full bg-white px-3 py-1 text-caption font-semibold whitespace-nowrap text-brand-deep"
        // The pill slides along its own width, so it never leaves the track.
        style={{ insetInlineStart: `${share}%`, transform: `translateX(${share}%)` }}
      >
        היום, יום {day}
      </span>
      <div className="relative h-3 rounded-full bg-white/18">
        <div className="absolute inset-y-0 start-0 rounded-full bg-brand-light" style={{ width: `${share}%` }} />
        {eventDays.map((d) => (
          <span
            key={d}
            className={clsx('absolute top-1/2 size-1.5 translate-x-1/2 -translate-y-1/2 rounded-full', d <= day ? 'bg-brand-deep' : 'bg-white')}
            style={{ insetInlineStart: position(d) }}
          />
        ))}
        <span
          className="absolute top-1/2 size-6 translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-white bg-brand-deep"
          style={{ insetInlineStart: `${share}%` }}
        />
      </div>
      {ticks.map((d) => (
        <span
          key={d} className="absolute bottom-0 flex translate-x-1/2 flex-col items-center text-caption leading-tight"
          style={{ insetInlineStart: position(d) }}
        >
          <span className={clsx('font-medium', d > day && 'text-white/85')}>{d}</span>
          <span className="hidden text-white/75 sm:block">{formatNumericDay(addDays(startDate, d - 1))}</span>
        </span>
      ))}
    </div>
  )
}
