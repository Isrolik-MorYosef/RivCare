import clsx from 'clsx'
import { CalendarPlus } from 'lucide-react'
import { useQuickForm } from '../../app/quick-actions'
import { EVENT_VISUALS } from '../../components/care/visuals'
import { Button } from '../../components/ui/Button'
import { Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { formatDayMonth, formatWeekday } from '../../domain/dates'
import { DOSE_LABELS } from '../../domain/labels'
import { doseStatus, dosesOn, positionOn, sortEvents } from '../../domain/schedule'
import type { IsoDate } from '../../domain/types'

/** Everything planned for one day. */
export function DayPanel({ date }: { date: IsoDate }) {
  const { data, today, now } = useCare()
  const openForm = useQuickForm()
  const position = positionOn(data.protocol, date)
  const events = sortEvents(data.events.filter((e) => e.date === date))
  const doses = dosesOn(date, data.medications, data.doseRecords, data.protocol?.periods ?? [])

  return (
    <aside aria-label="פרטי היום שנבחר">
      <Surface className="p-5">
        <h2 className="text-heading font-semibold">{formatWeekday(date)}, {formatDayMonth(date)}</h2>
        <p className="text-ink-muted">
          {position ? `${position.period.name}, יום ${position.day}` : 'מחוץ לתקופות הטיפול'}
        </p>

        {events.length > 0 && (
          <>
            <h3 className="mt-5 mb-1 font-semibold">אירועים</h3>
            <ul className="divide-y divide-line">
              {events.map((e) => {
                const { icon: Icon, tone } = EVENT_VISUALS[e.type]
                return (
                  <li key={e.id} className="flex gap-3 py-2.5">
                    <span className="w-11 shrink-0 font-medium tabular-nums">{e.time}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium"><bdi>{e.title}</bdi></p>
                      {e.location && <p className="text-caption text-ink-muted">{e.location}</p>}
                      {e.notes && <p className="text-caption text-ink-soft">{e.notes}</p>}
                    </div>
                    <Icon aria-hidden className={clsx('mt-0.5 size-4.5 shrink-0', tone === 'procedure' ? 'text-procedure' : tone === 'visit' ? 'text-visit' : 'text-ink-muted')} />
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {doses.length > 0 && (
          <>
            <h3 className="mt-5 mb-1 font-semibold">תרופות</h3>
            <ul className="divide-y divide-line">
              {doses.map((d) => (
                <li key={d.key} className="flex gap-3 py-2.5">
                  <span className="w-11 shrink-0 font-medium tabular-nums">{d.time}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium"><bdi>{d.medication.name}</bdi></p>
                    <p className="text-caption text-ink-soft"><bdi>{d.medication.dose}</bdi></p>
                  </div>
                  {date === today && <span className="shrink-0 text-caption text-ink-muted">{DOSE_LABELS[doseStatus(d, today, now)]}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
        {events.length + doses.length === 0 && <p className="mt-5 text-ink-soft">אין תרופות או אירועים מתוכננים ליום הזה.</p>}

        <Button icon={CalendarPlus} className="mt-5 w-full" onClick={() => openForm('event', { date })}>הוספת אירוע ליום הזה</Button>
      </Surface>
    </aside>
  )
}
