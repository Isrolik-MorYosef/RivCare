import { formatRelativeDay, formatWeekday, formatDayMonth } from '../../domain/dates'
import { EVENT_LABELS } from '../../domain/labels'
import type { IsoDate, MedicalEvent } from '../../domain/types'
import { IconTile } from '../ui/Badge'
import { EVENT_VISUALS } from './visuals'

export function EventRow({ event, today }: { event: MedicalEvent; today: IsoDate }) {
  const { icon, tone } = EVENT_VISUALS[event.type]
  return (
    <li className="flex gap-3 px-4 py-3.5 sm:px-5">
      <IconTile icon={icon} tone={tone} />
      <div className="min-w-0 flex-1">
        <p className="font-medium"><bdi>{event.title}</bdi></p>
        <p className="text-caption text-ink-soft">
          {formatWeekday(event.date)}, {formatDayMonth(event.date)}, {event.time}
        </p>
        <p className="text-caption text-ink-muted">{event.location ?? EVENT_LABELS[event.type]}</p>
      </div>
      <span className="shrink-0 text-caption text-ink-muted">{formatRelativeDay(event.date, today)}</span>
    </li>
  )
}
