import { Pill, Plus, SearchX } from 'lucide-react'
import { useState } from 'react'
import { useQuickForm } from '../../app/quick-actions'
import { FORM_ICONS } from '../../components/care/visuals'
import { Badge, IconTile } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Segmented } from '../../components/ui/Choices'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput } from '../../components/ui/SearchInput'
import { EmptyState } from '../../components/ui/States'
import { Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { count, describeSchedule, FORM_LABELS, STAGE_LABELS } from '../../domain/labels'
import { stageOf, type Stage } from '../../domain/schedule'
import type { MedicationForm } from '../../domain/types'

type StageFilter = Stage | 'all'
type FormFilter = MedicationForm | 'all'

export function MedicationsPage() {
  const { data, today } = useCare()
  const openForm = useQuickForm()
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<StageFilter>('current')
  const [form, setForm] = useState<FormFilter>('all')

  const add = <Button variant="primary" icon={Plus} onClick={() => openForm('medication')}>הוספת תרופה</Button>
  const clear = () => { setQuery(''); setStage('all'); setForm('all') }

  const rows = data.medications
    .map((m) => ({
      ...m,
      stage: stageOf(m.startDate, m.endDate, today),
      period: data.protocol?.periods.find((p) => p.id === m.periodId)?.name ?? 'ללא תקופה',
    }))
    .filter((m) =>
      (stage === 'all' || m.stage === stage) &&
      (form === 'all' || m.form === form) &&
      m.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <PageHeader title="תרופות" text="המינונים מוצגים בדיוק כפי שהוזנו מהמרשם. המערכת אינה מחשבת או משנה מינון." action={add} />
      {data.medications.length === 0 ? (
        <EmptyState icon={Pill} title="עוד אין תרופות ברשימה" text="אחרי הוספת תרופה, השעות שלה יופיעו גם בסקירה ובלוח הטיפולים." action={add} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SearchInput label="חיפוש לפי שם תרופה" value={query} onChange={setQuery} />
            <div className="w-full sm:w-auto">
              <Segmented
                label="סינון לפי מצב" value={stage} onChange={setStage}
                options={[
                  { value: 'current', label: 'פעילות' }, { value: 'upcoming', label: 'עתידיות' },
                  { value: 'past', label: 'הסתיימו' }, { value: 'all', label: 'הכול' },
                ]}
              />
            </div>
            <select aria-label="סינון לפי צורת מתן" value={form} onChange={(e) => setForm(e.target.value as FormFilter)} className="control sm:w-44">
              <option value="all">כל צורות המתן</option>
              {Object.entries(FORM_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <p role="status" className="mb-3 text-caption text-ink-muted">{count(rows.length, 'תרופה אחת', 'תרופות')}, נתוני הדגמה</p>

          {rows.length === 0 ? (
            <EmptyState icon={SearchX} title="אין תרופות שמתאימות לסינון" text="אפשר לשנות את החיפוש או להציג את כל התרופות." action={<Button onClick={clear}>ניקוי הסינון</Button>} />
          ) : (
            <Surface>
              <div aria-hidden className="hidden grid-cols-[1.5fr_1.2fr_1.3fr_1fr_1.2fr] gap-4 border-b border-line px-5 py-3 text-caption font-medium text-ink-muted lg:grid">
                <span>תרופה</span><span>מינון</span><span>תדירות</span><span>שעות</span><span>תקופה</span>
              </div>
              <ul className="divide-y divide-line">
                {rows.map((m) => (
                  <li key={m.id} className="grid gap-x-4 gap-y-3 p-4 sm:px-5 lg:grid-cols-[1.5fr_1.2fr_1.3fr_1fr_1.2fr] lg:items-center">
                    <div className="flex items-center gap-3">
                      <IconTile icon={FORM_ICONS[m.form]} tone={m.stage === 'current' ? 'brand' : 'neutral'} />
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold"><bdi>{m.name}</bdi></p>
                        <p className="text-caption text-ink-muted">{FORM_LABELS[m.form]}</p>
                      </div>
                      <span className="lg:hidden"><StageBadge stage={m.stage} /></span>
                    </div>
                    <Cell label="מינון"><bdi>{m.dose}</bdi></Cell>
                    <Cell label="תדירות">{describeSchedule(m)}</Cell>
                    <Cell label="שעות">{m.times.length > 0 ? m.times.join(', ') : 'ללא שעה קבועה'}</Cell>
                    <Cell label="תקופה">
                      <span className="flex flex-wrap items-center gap-2">
                        {m.period}
                        <span className="max-lg:hidden"><StageBadge stage={m.stage} /></span>
                      </span>
                    </Cell>
                    {m.notes && <p className="text-caption text-ink-soft lg:col-span-full lg:ps-13">{m.notes}</p>}
                  </li>
                ))}
              </ul>
            </Surface>
          )}
        </>
      )}
    </>
  )
}

const StageBadge = ({ stage }: { stage: Stage }) => (
  <Badge tone={stage === 'current' ? 'brand' : 'neutral'}>{STAGE_LABELS[stage]}</Badge>
)

/** The label is visible on phones; on desktop the header row takes its place. */
function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 lg:block">
      <span className="w-16 shrink-0 text-ink-muted lg:sr-only">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
