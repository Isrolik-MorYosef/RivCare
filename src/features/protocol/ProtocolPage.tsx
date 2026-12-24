import { Route } from 'lucide-react'
import { PeriodStrip } from '../../components/care/TreatmentTrack'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState } from '../../components/ui/States'
import { Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { formatDate } from '../../domain/dates'
import { count } from '../../domain/labels'
import { periodEnd } from '../../domain/schedule'
import type { Protocol } from '../../domain/types'
import { PeriodItem } from './PeriodItem'

export function ProtocolPage() {
  const { protocol } = useCare().data
  return (
    <>
      <PageHeader title="פרוטוקול טיפול" text="התוכנית המלאה לפי תקופות, עם התרופות והאירועים של כל תקופה." />
      {protocol ? <Plan protocol={protocol} /> : (
        <EmptyState
          icon={Route} title="עוד אין פרוטוקול טיפול"
          text="הזנת פרוטוקול תתווסף בשלב הבא של הפיתוח. התקופות, התרופות והאירועים יוצגו כאן."
        />
      )}
    </>
  )
}

function Plan({ protocol }: { protocol: Protocol }) {
  const { today } = useCare()
  const { periods } = protocol
  const facts = [
    ['תחילת הטיפול', formatDate(periods[0].startDate)],
    ['סיום צפוי', formatDate(periodEnd(periods[periods.length - 1]))],
    ['היקף', count(periods.length, 'תקופה אחת', 'תקופות')],
  ]
  return (
    <>
      <Surface className="p-5 sm:p-7">
        <h2 className="text-heading font-semibold">{protocol.name}</h2>
        <p className="mt-1 text-ink-soft">{protocol.description}</p>
        <dl className="mt-5 mb-6 flex flex-wrap gap-x-10 gap-y-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-caption text-ink-muted">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <PeriodStrip periods={periods} today={today} tone="light" />
      </Surface>

      <h2 className="mt-9 mb-4 text-heading font-semibold">תקופות הטיפול</h2>
      <ol>
        {periods.map((p, i) => <PeriodItem key={p.id} period={p} index={i + 1} last={i === periods.length - 1} />)}
      </ol>
    </>
  )
}
