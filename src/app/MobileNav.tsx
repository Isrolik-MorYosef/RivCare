import clsx from 'clsx'
import { ChevronLeft, Menu, Plus, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Dialog } from '../components/ui/Dialog'
import { useCareState } from '../data/care-context'
import { NAV_ITEMS, PATHS, type NavItem } from './navigation'
import { QUICK_FORMS, useQuickForm } from './quick-actions'

const TAB_PATHS: string[] = [PATHS.dashboard, PATHS.medications, PATHS.calendar]
const TABS = NAV_ITEMS.filter((i) => TAB_PATHS.includes(i.to))
const MORE = NAV_ITEMS.filter((i) => !TAB_PATHS.includes(i.to))

const tabClass = (active: boolean) =>
  clsx('flex h-full flex-1 flex-col items-center justify-center gap-1 text-caption font-medium', active ? 'text-brand' : 'text-ink-muted')

const rowClass = 'flex min-h-13 w-full items-center gap-3 rounded-control px-3 text-start text-base font-medium hover:bg-canvas'

export function MobileNav() {
  const [sheet, setSheet] = useState<'add' | 'more' | null>(null)
  const { data } = useCareState()
  const { pathname } = useLocation()
  const openForm = useQuickForm()
  const close = () => setSheet(null)
  const inMore = MORE.some((i) => i.to === pathname)

  return (
    <>
      <nav aria-label="ניווט ראשי" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="mx-auto flex h-17 max-w-md items-center px-2">
          <Tab item={TABS[0]} />
          <Tab item={TABS[1]} />
          <div className="flex flex-1 justify-center">
            <button
              type="button" aria-label="הוספה" aria-haspopup="dialog" disabled={!data} onClick={() => setSheet('add')}
              className="grid size-12 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-deep"
            >
              <Plus aria-hidden className="size-6" />
            </button>
          </div>
          <Tab item={TABS[2]} />
          <button type="button" aria-haspopup="dialog" onClick={() => setSheet('more')} className={tabClass(inMore)}>
            <Menu aria-hidden className="size-5.5" />
            עוד
          </button>
        </div>
      </nav>

      {sheet === 'add' && (
        <Dialog title="מה להוסיף?" onClose={close}>
          <div className="px-2 pb-6">
            {QUICK_FORMS.map(({ form, label, icon }) => (
              <button key={form} type="button" className={rowClass} onClick={() => { close(); openForm(form) }}>
                <RowContent icon={icon} label={label} />
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {sheet === 'more' && (
        <Dialog title="עוד ב־RivCare" onClose={close}>
          <div className="px-2 pb-6">
            {MORE.map(({ to, label, icon }) => (
              <Link key={to} to={to} onClick={close} aria-current={to === pathname ? 'page' : undefined} className={rowClass}>
                <RowContent icon={icon} label={label} />
              </Link>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}

function Tab({ item: { to, shortLabel, icon: Icon } }: { item: NavItem }) {
  return (
    <NavLink to={to} end={to === PATHS.dashboard} className={({ isActive }) => tabClass(isActive)}>
      <Icon aria-hidden className="size-5.5" />
      {shortLabel}
    </NavLink>
  )
}

function RowContent({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon aria-hidden className="size-5.5 text-brand" />
      <span className="flex-1">{label}</span>
      <ChevronLeft aria-hidden className="size-5 text-ink-muted" />
    </>
  )
}
