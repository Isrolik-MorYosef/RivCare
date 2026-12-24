import type { ReactNode } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { useToast } from '../../components/ui/toast-context'
import { Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { ageInYears, formatDate } from '../../domain/dates'

export function SettingsPage() {
  const { data, today, currentParent, reload } = useCare()
  const toast = useToast()
  const { child, parents } = data
  const facts = [
    ['שם', `${child.firstName} ${child.lastName}`],
    ['תאריך לידה', `${formatDate(child.birthDate)} (גיל ${ageInYears(child.birthDate, today)})`],
    ['בית חולים', child.hospital],
    ['מחלקה', child.department],
  ]
  return (
    <>
      <PageHeader title="הגדרות" />
      <div className="divide-y divide-line border-t border-line">
        <Group title="פרופיל הילד" text="פרטים בדויים. עריכת הפרופיל תתווסף בשלב הבא.">
          <Surface className="px-5">
            <dl className="divide-y divide-line">
              {facts.map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3.5">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </Surface>
        </Group>
        <Group id="sharing" title="שיתוף בין ההורים" text="שני ההורים רואים את אותם נתונים. הזמנה וסנכרון אמיתיים יתווספו יחד עם הכניסה לחשבון.">
          <Surface>
            <ul className="divide-y divide-line">
              {parents.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-4">
                  <Avatar name={p.firstName} tone={p.id === currentParent.id ? 'brand' : 'visit'} className="size-10" />
                  <div className="flex-1">
                    <p className="font-medium">{p.firstName} {p.lastName}</p>
                    <p className="text-caption text-ink-muted">{p.relation}{p.id === currentParent.id && ', החשבון שלך'}</p>
                  </div>
                  <Badge tone="brand">גישה מלאה</Badge>
                </li>
              ))}
            </ul>
          </Surface>
        </Group>
        <Group title="נתוני ההדגמה" text="שינויים נשמרים בזיכרון הדפדפן בלבד ונעלמים ברענון הדף.">
          <Button onClick={() => { reload(); toast('נתוני ההדגמה אופסו') }}>איפוס נתוני ההדגמה</Button>
        </Group>
        <Group title="על RivCare" text="כלי לארגון ולמעקב. הוא אינו מספק אבחון, המלצות טיפול או חישובי מינון. בכל שאלה רפואית יש לפנות לצוות המטפל.">
          {null}
        </Group>
      </div>
    </>
  )
}

function Group({ id, title, text, children }: { id?: string; title: string; text: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-20 gap-x-12 gap-y-4 py-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-heading font-semibold">{title}</h2>
        <p className="mt-1 text-ink-muted">{text}</p>
      </div>
      <div>{children}</div>
    </section>
  )
}
