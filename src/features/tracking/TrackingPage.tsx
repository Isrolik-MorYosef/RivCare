import { FlaskConical, HeartPulse, Thermometer } from 'lucide-react'
import { useState } from 'react'
import { Segmented } from '../../components/ui/Choices'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState } from '../../components/ui/States'
import { Section, Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { formatDate, formatRelativeDay } from '../../domain/dates'
import { MeasurementChart } from './MeasurementChart'

export function TrackingPage() {
  return (
    <>
      <PageHeader title="מעקב רפואי" text="תצוגה ראשונית של מדדים, תסמינים ובדיקות. הזנת נתונים תתווסף בשלב הבא. המערכת מציגה ערכים ואינה מפרשת אותם." />
      <div className="space-y-9">
        <Measurements />
        <div className="grid gap-9 lg:grid-cols-2 lg:gap-8">
          <Symptoms />
          <Labs />
        </div>
      </div>
    </>
  )
}

function Measurements() {
  const { measurements } = useCare().data
  const { today } = useCare()
  const [id, setId] = useState(measurements[0]?.id)
  const series = measurements.find((m) => m.id === id)
  const latest = series?.points.at(-1)
  return (
    <Section title="מדדים" note={series && 'נתוני הדגמה'}>
      {series && latest ? (
        <Surface className="p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-title font-semibold">
                <bdi dir="ltr">{latest.value.toFixed(series.digits)}</bdi> <bdi className="text-heading font-medium text-ink-soft">{series.unit}</bdi>
              </p>
              <p className="text-ink-muted">מדידה אחרונה, {formatRelativeDay(latest.date, today)}</p>
            </div>
            <Segmented label="בחירת מדד" value={series.id} onChange={setId} options={measurements.map((m) => ({ value: m.id, label: m.name }))} />
          </div>
          <MeasurementChart key={series.id} series={series} />
        </Surface>
      ) : <EmptyState icon={Thermometer} title="עוד אין מדידות" text="חום, משקל ומדדים נוספים יוצגו כאן לאורך זמן." />}
    </Section>
  )
}

function Symptoms() {
  const { data, today } = useCare()
  return (
    <Section title="תסמינים" note={data.symptoms.length > 0 && 'נתוני הדגמה'}>
      {data.symptoms.length > 0 ? (
        <Surface>
          <ul className="divide-y divide-line">
            {data.symptoms.map((s) => (
              <li key={s.id} className="flex justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-caption text-ink-soft">עוצמה שדווחה: {s.intensity}{s.note && `. ${s.note}`}</p>
                </div>
                <span className="shrink-0 text-caption text-ink-muted">{formatRelativeDay(s.date, today)}</span>
              </li>
            ))}
          </ul>
        </Surface>
      ) : <EmptyState icon={HeartPulse} title="עוד לא נרשמו תסמינים" text="תסמינים שיירשמו יוצגו כאן לפי תאריך." />}
    </Section>
  )
}

function Labs() {
  const { labs } = useCare().data
  return (
    <Section title="תוצאות מעבדה" note={labs.length > 0 && `נתוני הדגמה, ${formatDate(labs[0].date)}`}>
      {labs.length > 0 ? (
        <Surface className="overflow-hidden">
          <table className="w-full text-start">
            <thead>
              <tr className="border-b border-line text-caption text-ink-muted">
                <th className="px-5 py-3 text-start font-medium">בדיקה</th>
                <th className="px-5 py-3 text-start font-medium">תוצאה</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {labs.map((l) => (
                <tr key={l.id}>
                  <th scope="row" className="px-5 py-3 text-start font-medium">
                    {l.name} <bdi lang="en" className="font-normal text-ink-muted">({l.clinicalName})</bdi>
                  </th>
                  <td className="px-5 py-3"><bdi dir="ltr" className="tabular-nums">{l.value} <span className="text-ink-muted">{l.unit}</span></bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Surface>
      ) : <EmptyState icon={FlaskConical} title="עוד אין תוצאות מעבדה" text="תוצאות שיוזנו יוצגו כאן לפי בדיקה ותאריך." />}
    </Section>
  )
}
