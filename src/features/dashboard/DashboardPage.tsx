import { CalendarHeart, History, Pill, Route } from 'lucide-react'
import { PATHS } from '../../app/navigation'
import { useQuickForm } from '../../app/quick-actions'
import { DoseCard } from '../../components/care/DoseCard'
import { EventRow } from '../../components/care/EventRow'
import { ACTIVITY_ICONS } from '../../components/care/visuals'
import { Badge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/States'
import { Section, Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { formatTimestamp } from '../../domain/dates'
import { dosesOn, upcomingEvents } from '../../domain/schedule'
import { DashboardHeader } from './DashboardHeader'
import { QuickActions } from './QuickActions'
import { TreatmentOverview } from './TreatmentOverview'

export function DashboardPage() {
  const { data } = useCare()
  return (
    <>
      <DashboardHeader />
      <div className="space-y-6 lg:space-y-8">
        {data.protocol ? <TreatmentOverview /> : (
          <EmptyState icon={Route} title="עוד אין פרוטוקול טיפול" text="אחרי שיוזן פרוטוקול, התקופה, השלב וההתקדמות יופיעו כאן." />
        )}
        <QuickActions />
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <TodayMedications />
          <div className="grid content-start gap-8 md:max-xl:grid-cols-2">
            <UpcomingEvents />
            <RecentActivity />
          </div>
        </div>
      </div>
    </>
  )
}

function TodayMedications() {
  const { data, today } = useCare()
  const openForm = useQuickForm()
  const doses = dosesOn(today, data.medications, data.doseRecords, data.protocol?.periods ?? [])
  const recorded = doses.filter((d) => d.record).length

  return (
    <Section
      title="התרופות של היום"
      note={doses.length > 0 && `${recorded} מתוך ${doses.length} סומנו`}
      action={<Badge tone="attention">נתוני הדגמה</Badge>}
    >
      {doses.length > 0 ? (
        <ul className="space-y-2.5">
          {doses.map((dose) => <li key={dose.key}><DoseCard dose={dose} /></li>)}
        </ul>
      ) : (
        <EmptyState
          icon={Pill} title="אין תרופות מתוכננות להיום" text="תרופות שמתוכננות להיום יופיעו כאן לפי שעה."
          action={<Button variant="primary" onClick={() => openForm('medication')}>הוספת תרופה</Button>}
        />
      )}
    </Section>
  )
}

function UpcomingEvents() {
  const { data, today, now } = useCare()
  const openForm = useQuickForm()
  const events = upcomingEvents(data.events, today, now).slice(0, 3)
  return (
    <Section title="אירועים קרובים" action={<ButtonLink to={PATHS.calendar} variant="quiet" size="sm">ללוח הטיפולים</ButtonLink>}>
      {events.length > 0 ? (
        <Surface>
          <ul className="divide-y divide-line">
            {events.map((e) => <EventRow key={e.id} event={e} today={today} />)}
          </ul>
        </Surface>
      ) : (
        <EmptyState
          icon={CalendarHeart} title="אין אירועים קרובים" text="ביקורים, בדיקות ואשפוזי יום יופיעו כאן."
          action={<Button onClick={() => openForm('event')}>הוספת אירוע רפואי</Button>}
        />
      )}
    </Section>
  )
}

function RecentActivity() {
  const { data, parentName, today } = useCare()
  const activity = data.activity.slice(0, 4)
  return (
    <Section title="פעילות אחרונה">
      {activity.length > 0 ? (
        <Surface>
          <ul className="divide-y divide-line">
            {activity.map((a) => {
              const Icon = ACTIVITY_ICONS[a.kind]
              return (
                <li key={a.id} className="flex gap-3 px-4 py-3 sm:px-5">
                  <Icon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-ink-muted" />
                  <div>
                    <p>{a.text}</p>
                    <p className="text-caption text-ink-muted">{parentName(a.parentId)}, {formatTimestamp(a.at, today)}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </Surface>
      ) : (
        <EmptyState icon={History} title="עוד אין פעילות" text="סימון תרופות, אירועים ומסמכים חדשים יירשמו כאן." />
      )}
    </Section>
  )
}
