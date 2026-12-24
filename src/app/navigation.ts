import { CalendarDays, FolderOpen, HeartPulse, House, Pill, Route, Settings, type LucideIcon } from 'lucide-react'
import { PATHS } from './paths'

export interface NavItem {
  to: string
  label: string
  /** For the tablet rail and the phone tab bar. */
  shortLabel: string
  icon: LucideIcon
}

export { PATHS }

export const NAV_ITEMS: NavItem[] = [
  { to: PATHS.dashboard, label: 'סקירה כללית', shortLabel: 'סקירה', icon: House },
  { to: PATHS.protocol, label: 'פרוטוקול טיפול', shortLabel: 'פרוטוקול', icon: Route },
  { to: PATHS.medications, label: 'תרופות', shortLabel: 'תרופות', icon: Pill },
  { to: PATHS.calendar, label: 'לוח טיפולים', shortLabel: 'לוח', icon: CalendarDays },
  { to: PATHS.records, label: 'תיק רפואי', shortLabel: 'תיק רפואי', icon: FolderOpen },
  { to: PATHS.tracking, label: 'מעקב רפואי', shortLabel: 'מעקב', icon: HeartPulse },
  { to: PATHS.settings, label: 'הגדרות', shortLabel: 'הגדרות', icon: Settings },
]
