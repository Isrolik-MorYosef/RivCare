import {
  CalendarPlus, Droplet, FileText, FlaskConical, HeartPulse, Hospital, ListChecks, Pill, Route,
  ScanLine, Stethoscope, Syringe, TestTube, type LucideIcon,
} from 'lucide-react'
import type { ActivityKind, DocumentCategory, EventType, MedicationForm } from '../../domain/types'
import type { Tone } from '../ui/Badge'

interface Visual {
  icon: LucideIcon
  tone: Tone
}

/** Blue is for visits and tests, violet for procedures. Teal always means medication. */
export const EVENT_VISUALS: Record<EventType, Visual> = {
  clinic: { icon: Stethoscope, tone: 'visit' },
  bloodTest: { icon: TestTube, tone: 'visit' },
  dayHospital: { icon: Hospital, tone: 'visit' },
  procedure: { icon: Syringe, tone: 'procedure' },
  imaging: { icon: ScanLine, tone: 'visit' },
  other: { icon: CalendarPlus, tone: 'neutral' },
}

export const FORM_ICONS: Record<MedicationForm, LucideIcon> = {
  tablet: Pill,
  liquid: FlaskConical,
  infusion: Droplet,
  injection: Syringe,
}

export const DOCUMENT_ICONS: Record<DocumentCategory, LucideIcon> = {
  summary: FileText,
  lab: TestTube,
  imaging: ScanLine,
  protocol: Route,
  prescription: Pill,
  form: ListChecks,
}

export const ACTIVITY_ICONS: Record<ActivityKind, LucideIcon> = {
  dose: ListChecks,
  medication: Pill,
  event: HeartPulse,
  document: FileText,
  protocol: Route,
}
