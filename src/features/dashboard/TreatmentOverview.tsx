import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'
import { PATHS } from '../../app/navigation'
import { PeriodStrip, PeriodTrack } from '../../components/care/TreatmentTrack'
import { useCare } from '../../data/care-context'
import { formatDate } from '../../domain/dates'
import { periodEnd, positionOn } from '../../domain/schedule'

/** The one dark panel in the app: where the family is in the treatment, at a glance. */
export function TreatmentOverview() {
  const { data, today } = useCare()
  const { protocol, events } = data
  const position = positionOn(protocol, today)
  if (!protocol || !position) return null
  const { period, phase, day } = position
  const index = protocol.periods.indexOf(period) + 1

  return (
    <section aria-labelledby="overview-title" className="rounded-panel bg-brand-deep p-5 text-white sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
        <div>
          <p className="text-white/80">תקופה {index} מתוך {protocol.periods.length}</p>
          <h2 id="overview-title" className="mt-1 text-title font-semibold sm:text-display">
            {period.name}{phase && `, ${phase.name}`}
          </h2>
          <p className="mt-1 text-white/80">יום {day} מתוך {period.lengthDays} בתקופה</p>
        </div>
        <dl className="flex gap-8">
          <div>
            <dt className="text-caption text-white/80">תחילת התקופה</dt>
            <dd className="mt-0.5 font-medium">{formatDate(period.startDate)}</dd>
          </div>
          <div>
            <dt className="text-caption text-white/80">סיום צפוי</dt>
            <dd className="mt-0.5 font-medium">{formatDate(periodEnd(period))}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8">
        <PeriodTrack period={period} today={today} events={events} />
      </div>

      <div className="mt-6 border-t border-white/15 pt-5">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h3 className="font-medium">כל הטיפול</h3>
          <Link to={PATHS.protocol} className="inline-flex items-center gap-1 rounded font-medium text-brand-light outline-white hover:text-white">
            לפרוטוקול המלא <ChevronLeft aria-hidden className="size-4.5" />
          </Link>
        </div>
        <PeriodStrip periods={protocol.periods} today={today} tone="dark" />
      </div>
    </section>
  )
}
