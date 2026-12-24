import { CalendarPlus, FileUp, Pill, type LucideIcon } from 'lucide-react'
import { createContext, use } from 'react'
import type { IsoDate } from '../domain/types'

export type QuickForm = 'medication' | 'event' | 'document'
export interface QuickFormOptions { date?: IsoDate }

export const QUICK_FORMS: { form: QuickForm; label: string; icon: LucideIcon }[] = [
  { form: 'medication', label: 'הוספת תרופה', icon: Pill },
  { form: 'event', label: 'הוספת אירוע רפואי', icon: CalendarPlus },
  { form: 'document', label: 'העלאת מסמך', icon: FileUp },
]

export const QuickFormContext = createContext<(form: QuickForm, options?: QuickFormOptions) => void>(() => {})

/** Opens one of the "add" dialogs from any screen. */
export const useQuickForm = () => use(QuickFormContext)
