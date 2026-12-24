import { Route, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { PATHS } from '../../app/navigation'
import { QUICK_FORMS, useQuickForm } from '../../app/quick-actions'

const TILE =
  'flex min-h-14 items-center gap-3 rounded-surface border border-line bg-surface px-4 py-3 text-start font-medium shadow-surface transition-colors hover:border-brand'

const Content = ({ icon: Icon, label }: { icon: LucideIcon; label: string }) => (
  <>
    <Icon aria-hidden className="size-5 shrink-0 text-brand" />
    {label}
  </>
)

export function QuickActions() {
  const openForm = useQuickForm()
  return (
    <section aria-label="פעולות מהירות" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
      {QUICK_FORMS.map(({ form, label, icon }) => (
        <button key={form} type="button" className={TILE} onClick={() => openForm(form)}>
          <Content icon={icon} label={label} />
        </button>
      ))}
      <Link to={PATHS.protocol} className={TILE}><Content icon={Route} label="פתיחת הפרוטוקול" /></Link>
    </section>
  )
}
