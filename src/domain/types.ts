/** Calendar date without a time, `YYYY-MM-DD`, in the family's local time zone. */
export type IsoDate = string
/** Wall-clock time, `HH:mm`. */
export type ClockTime = string

export interface Child {
  firstName: string
  lastName: string
  birthDate: IsoDate
  hospital: string
  department: string
}

export interface Parent {
  id: string
  firstName: string
  lastName: string
  relation: string
}

export interface Phase {
  id: string
  name: string
  /** First and last day, counted from day 1 of the period. */
  fromDay: number
  toDay: number
}

export interface Period {
  id: string
  name: string
  /** Name used by medical staff, usually in English. */
  clinicalName: string
  summary: string
  startDate: IsoDate
  lengthDays: number
  phases: Phase[]
}

export interface Protocol {
  name: string
  description: string
  periods: Period[]
}

export type MedicationForm = 'tablet' | 'liquid' | 'infusion' | 'injection'

export type Schedule =
  | { type: 'daily' }
  /** 0 = Sunday */
  | { type: 'weekdays'; days: number[] }
  /** Relative to the medication's period: day 1, day 8, day 15 */
  | { type: 'periodDays'; days: number[] }
  | { type: 'asNeeded' }

export interface Medication {
  id: string
  name: string
  form: MedicationForm
  /** Free text exactly as the parent copied it. Never parsed or calculated. */
  dose: string
  schedule: Schedule
  times: ClockTime[]
  periodId: string
  startDate: IsoDate
  endDate: IsoDate
  notes?: string
}

export interface DoseRecord {
  medicationId: string
  date: IsoDate
  time: ClockTime
  outcome: 'given' | 'skipped'
  parentId: string
  recordedAt: string
}

export type EventType = 'clinic' | 'bloodTest' | 'dayHospital' | 'procedure' | 'imaging' | 'other'

export interface MedicalEvent {
  id: string
  title: string
  type: EventType
  date: IsoDate
  time: ClockTime
  location?: string
  notes?: string
  periodId?: string
}

export type DocumentCategory = 'summary' | 'lab' | 'imaging' | 'protocol' | 'prescription' | 'form'

export interface MedicalDocument {
  id: string
  title: string
  category: DocumentCategory
  date: IsoDate
  description?: string
  parentId: string
  fileName: string
  fileType?: string
  /** Set only for files added in this browser session. */
  url?: string
}

export type ActivityKind = 'dose' | 'medication' | 'event' | 'document' | 'protocol'

export interface Activity {
  id: string
  kind: ActivityKind
  text: string
  parentId: string
  at: string
}

export interface Measurement {
  date: IsoDate
  value: number
}

export interface MeasurementSeries {
  id: string
  name: string
  unit: string
  digits: number
  points: Measurement[]
}

export interface SymptomEntry {
  id: string
  date: IsoDate
  name: string
  intensity: string
  note?: string
}

export interface LabResult {
  id: string
  date: IsoDate
  name: string
  clinicalName: string
  value: string
  unit: string
}

export interface CareData {
  child: Child
  parents: Parent[]
  currentParentId: string
  protocol: Protocol | null
  medications: Medication[]
  doseRecords: DoseRecord[]
  events: MedicalEvent[]
  documents: MedicalDocument[]
  activity: Activity[]
  measurements: MeasurementSeries[]
  symptoms: SymptomEntry[]
  labs: LabResult[]
}
