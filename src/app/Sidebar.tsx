import clsx from 'clsx'
import { NavLink } from 'react-router'
import { NAV_ITEMS, PATHS } from './navigation'

/** A labelled rail on tablets that widens into a full sidebar on desktop. */
export function Sidebar() {
  return (
    <nav aria-label="ניווט ראשי" className="sticky top-17 hidden h-[calc(100dvh-4.25rem)] w-23 shrink-0 flex-col gap-1 overflow-y-auto border-e border-line bg-surface p-2 md:flex lg:w-60 lg:p-4">
      {NAV_ITEMS.map(({ to, label, shortLabel, icon: Icon }) => (
        <NavLink
          key={to} to={to} end={to === PATHS.dashboard} aria-label={label}
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center gap-1 rounded-control px-1 py-2.5 text-caption font-medium transition-colors lg:h-11 lg:flex-row lg:gap-3 lg:px-3 lg:py-0 lg:text-body',
              to === PATHS.settings && 'mt-auto',
              isActive ? 'bg-brand-tint text-brand-deep' : 'text-ink-soft hover:bg-canvas hover:text-ink',
            )
          }
        >
          <Icon aria-hidden className="size-5 shrink-0" />
          <span className="lg:hidden">{shortLabel}</span>
          <span className="hidden lg:inline">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
