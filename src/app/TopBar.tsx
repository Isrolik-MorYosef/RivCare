import * as Menu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, Settings, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Avatar } from '../components/ui/Avatar'
import { Logo } from '../components/care/Logo'
import { useCareState } from '../data/care-context'
import { PATHS } from './navigation'

export function TopBar() {
  const { data } = useCareState()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
      <div className="flex h-15 items-center justify-between px-4 md:h-17 md:px-6">
        <Link to={PATHS.dashboard} aria-label="RivCare, סקירה כללית" className="rounded-control"><Logo /></Link>
        {data && <ProfileMenu />}
      </div>
    </header>
  )
}

function ProfileMenu() {
  const { data } = useCareState()
  const navigate = useNavigate()
  if (!data) return null
  const me = data.parents.find((p) => p.id === data.currentParentId)!
  const item = 'flex h-11 items-center gap-2.5 rounded-md px-3 outline-none data-[highlighted]:bg-canvas'

  return (
    <Menu.Root dir="rtl">
      <Menu.Trigger className="flex h-11 items-center gap-2.5 rounded-full ps-1 pe-2 transition-colors hover:bg-canvas" aria-label={`הפרופיל של ${me.firstName}`}>
        <Avatar name={me.firstName} />
        <span className="hidden text-start leading-tight sm:block">
          <span className="block font-medium">{me.firstName} {me.lastName}</span>
          <span className="block text-caption text-ink-muted">{me.relation} של {data.child.firstName}</span>
        </span>
        <ChevronDown aria-hidden className="size-4 text-ink-muted" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={8} className="z-40 w-64 rounded-surface border border-line bg-surface p-1.5 shadow-raised">
          <Menu.Label className="px-3 pt-2 pb-1 text-caption text-ink-muted">הורים בחשבון</Menu.Label>
          {data.parents.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2.5 px-3 py-2">
              <Avatar name={p.firstName} tone={i === 0 ? 'brand' : 'visit'} className="size-8" />
              <span className="flex-1">{p.firstName} {p.lastName}</span>
              {p.id === me.id && <span className="text-caption text-ink-muted">החשבון שלך</span>}
            </div>
          ))}
          <Menu.Separator className="my-1.5 h-px bg-line" />
          <Menu.Item className={item} onSelect={() => navigate(`${PATHS.settings}#sharing`)}>
            <Users aria-hidden className="size-4.5 text-ink-muted" /> שיתוף בין ההורים
          </Menu.Item>
          <Menu.Item className={item} onSelect={() => navigate(PATHS.settings)}>
            <Settings aria-hidden className="size-4.5 text-ink-muted" /> הגדרות
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
