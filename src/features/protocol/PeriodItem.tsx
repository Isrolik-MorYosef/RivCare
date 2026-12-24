import clsx from 'clsx'
import { Check, ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { EVENT_VISUALS, FORM_ICONS } from '../../components/care/visuals'
import { Badge, IconTile } from '../../components/ui/Badge'
import { Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { addDays, daysBetween, formatDate, formatDayMonth } from '../../domain/dates'
import { count, describeSchedule, EVENT_LABELS, STAGE_LABELS } from '../../domain/labels'
import { periodEnd, sortEvents, stageOf } from '../../domain/schedule'
import type { Period } from '../../domain/types'

/** One step on the treatment timeline. Opens to its phases, medications and events. */
export function PeriodItem({ period, index, last }: { period: Period; index: number; last: boolean }) {
  const { data, today } = useCare()
  const stage = stageOf(period.startDate, periodEnd(period), today)
  const medications = data.medications.filter((m) => m.periodId === period.id)
  const events = sortEvents(data.events.filter((e) => e.periodId === period.id))

  return (
    <li className="relative flex gap-3 pb-4 sm:gap-5">
      {!last && <span aria-hidden className="absolute start-4 top-6 -bottom-6 w-0.5 translate-x-1/2 bg-line" />}
      <span
        aria-hidden
        className={clsx(
          'relative mt-4 grid size-8 shrink-0 place-items-center rounded-full font-semibold',
          stage === 'upcoming' ? 'border-2 border-line-strong bg-canvas text-ink-muted' : 'bg-brand text-white',
          stage === 'current' && 'ring-4 ring-brand-tint',
        )}
      >
        {stage === 'past' ? <Check className="size-4.5" /> : index}
      </span>

      <Surface className="min-w-0 flex-1">
        <details open={stage === 'current'} className="group">
          <summary className="flex list-none items-center gap-3 rounded-surface p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="text-heading font-semibold">{period.name}</h3>
                <span lang="en" className="text-caption text-ink-muted">{period.clinicalName}</span>
                <Badge tone={stage === 'current' ? 'brand' : 'neutral'}>{STAGE_LABELS[stage]}</Badge>
              </div>
              <p className="mt-1 text-ink-soft">
                {formatDayMonth(period.startDate)} עד {formatDate(periodEnd(period))}, {period.lengthDays} ימים
              </p>
            </div>
            <ChevronDown aria-hidden className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
          </summary>

          <div className="border-t border-line p-4 sm:p-5">
            <p className="text-ink-soft">{period.summary}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {period.phases.map((phase) => {
                const from = addDays(period.startDate, phase.fromDay - 1)
                const active = stageOf(from, addDays(period.startDate, phase.toDay - 1), today) === 'current'
                return (
                  <li key={phase.id} className={clsx('rounded-control border px-3.5 py-2', active ? 'border-brand bg-brand-tint' : 'border-line')}>
                    <span className="font-medium">{phase.name}</span>
                    <span className="block text-caption text-ink-soft">
                      ימים {phase.fromDay} עד {phase.toDay}{active && ', השלב הנוכחי'}
                    </span>
                  </li>
                )
              })}
            </ul>

            <div className="mt-6 grid gap-x-10 gap-y-6 lg:grid-cols-2">
              <Group title="תרופות" total={count(medications.length, 'תרופה אחת', 'תרופות')} empty={medications.length === 0 && 'עוד לא שויכו תרופות לתקופה.'}>
                {medications.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-2.5">
                    <IconTile icon={FORM_ICONS[m.form]} tone="brand" />
                    <div className="min-w-0">
                      <p className="font-medium"><bdi>{m.name}</bdi></p>
                      <p className="text-caption text-ink-soft"><bdi>{m.dose}</bdi>, {describeSchedule(m)}</p>
                    </div>
                  </li>
                ))}
              </Group>
              <Group title="אירועים רפואיים" total={count(events.length, 'אירוע אחד', 'אירועים')} empty={events.length === 0 && 'עוד לא נקבעו אירועים לתקופה.'}>
                {events.map((e) => {
                  const day = daysBetween(period.startDate, e.date) + 1
                  return (
                    <li key={e.id} className="flex items-center gap-3 py-2.5">
                      <IconTile {...EVENT_VISUALS[e.type]} />
                      <div className="min-w-0">
                        <p className="font-medium"><bdi>{e.title}</bdi></p>
                        <p className="text-caption text-ink-soft">
                          {EVENT_LABELS[e.type]}, {formatDayMonth(e.date)}{day >= 1 && day <= period.lengthDays && ` (יום ${day})`}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </Group>
            </div>
          </div>
        </details>
      </Surface>
    </li>
  )
}

function Group({ title, total, empty, children }: { title: string; total: string; empty: string | false; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between border-b border-line pb-2">
        <h4 className="font-semibold">{title}</h4>
        {!empty && <span className="text-caption text-ink-muted">{total}</span>}
      </div>
      {empty ? <p className="py-3 text-ink-muted">{empty}</p> : <ul className="divide-y divide-line">{children}</ul>}
    </div>
  )
}
