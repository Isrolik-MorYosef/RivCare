import type { DocumentCategory, EventType, Medication, MedicationForm } from './types'
import type { DoseStatus, Stage } from './schedule'

export const FORM_LABELS: Record<MedicationForm, string> = {
  tablet: 'טבליות',
  liquid: 'תמיסה לשתייה',
  infusion: 'עירוי',
  injection: 'זריקה',
}

export const EVENT_LABELS: Record<EventType, string> = {
  clinic: 'ביקור מרפאה',
  bloodTest: 'בדיקת דם',
  dayHospital: 'אשפוז יום',
  procedure: 'פרוצדורה',
  imaging: 'הדמיה',
  other: 'אחר',
}

export const DOCUMENT_LABELS: Record<DocumentCategory, string> = {
  summary: 'סיכומי ביקור',
  lab: 'תוצאות מעבדה',
  imaging: 'הדמיה',
  protocol: 'פרוטוקול',
  prescription: 'מרשמים',
  form: 'טפסים ואישורים',
}

export const DOSE_LABELS: Record<DoseStatus, string> = {
  given: 'ניתנה',
  skipped: 'לא ניתנה',
  unrecorded: 'טרם סומנה',
  upcoming: 'בהמשך היום',
}

export const STAGE_LABELS: Record<Stage, string> = {
  past: 'הסתיימה',
  current: 'פעילה',
  upcoming: 'עתידית',
}

export const WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
export const WEEKDAYS_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']

/** Hebrew count: `תרופה אחת`, `3 תרופות`. */
export const count = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`)

export function describeSchedule({ schedule }: Medication) {
  switch (schedule.type) {
    case 'daily':
      return 'כל יום'
    case 'weekdays':
      return `בימים ${schedule.days.map((d) => WEEKDAYS_SHORT[d]).join(', ')}`
    case 'periodDays':
      return schedule.days.length === 1
        ? `ביום ${schedule.days[0]} לתקופה`
        : `בימים ${schedule.days.join(', ')} לתקופה`
    case 'asNeeded':
      return 'לפי הצורך'
  }
}
