import { Users } from 'lucide-react'
import { Link } from 'react-router'
import { PATHS } from '../../app/navigation'
import { Avatar } from '../../components/ui/Avatar'
import { useCare } from '../../data/care-context'
import { ageInYears, formatFullDate } from '../../domain/dates'
import type { ClockTime } from '../../domain/types'

function greeting(now: ClockTime) {
  if (now >= '05:00' && now < '12:00') return 'בוקר טוב'
  if (now >= '12:00' && now < '17:00') return 'צהריים טובים'
  if (now >= '17:00' && now < '21:00') return 'ערב טוב'
  return 'לילה טוב'
}

export function DashboardHeader() {
  const { data, currentParent, otherParents, today, now } = useCare()
  const { child } = data
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 sm:mb-8">
      <div>
        <h1 className="text-title font-semibold sm:text-display">{greeting(now)}, {currentParent.firstName}</h1>
        <p className="mt-1.5 text-ink-muted">{formatFullDate(today)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-3">
          <Avatar name={child.firstName} className="size-11 text-heading" />
          <div className="leading-snug">
            <p className="font-semibold">{child.firstName} {child.lastName}, גיל {ageInYears(child.birthDate, today)}</p>
            <p className="text-caption text-ink-muted">{child.department}</p>
          </div>
        </div>
        {otherParents.length > 0 && (
          <Link
            to={`${PATHS.settings}#sharing`}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 font-medium text-ink-soft transition-colors hover:border-ink-muted hover:text-ink"
          >
            <Users aria-hidden className="size-4.5 text-brand" />
            חשבון משותף עם {otherParents.map((p) => p.firstName).join(', ')}
          </Link>
        )}
      </div>
    </header>
  )
}
