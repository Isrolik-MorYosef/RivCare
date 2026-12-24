import { addDays, toClockTime, toIsoDate, weekday } from '../domain/dates'
import type { CareData, DoseRecord, IsoDate, Period } from '../domain/types'

/*
 * Fictional demo data. The family, hospital, medications (Demoxan, Placetrin...),
 * doses, protocol and results are all invented. Dates are relative to today so
 * the demo always shows a treatment in progress.
 */

/** Day of the current period that "today" falls on. */
const CURRENT_DAY = 17

const PERIODS: Omit<Period, 'startDate'>[] = [
  {
    id: 'induction', name: 'אינדוקציה', clinicalName: 'Induction', lengthDays: 35,
    summary: 'תקופת הפתיחה של הטיפול.',
    phases: [
      { id: 'ind-a', name: 'שלב א׳', fromDay: 1, toDay: 14 },
      { id: 'ind-b', name: 'שלב ב׳', fromDay: 15, toDay: 35 },
    ],
  },
  {
    id: 'consolidation', name: 'קונסולידציה', clinicalName: 'Consolidation', lengthDays: 56,
    summary: 'שני שלבים של ארבעה שבועות, עם ביקורים קבועים באשפוז יום.',
    phases: [
      { id: 'con-a', name: 'שלב א׳', fromDay: 1, toDay: 28 },
      { id: 'con-b', name: 'שלב ב׳', fromDay: 29, toDay: 56 },
    ],
  },
  {
    id: 'interim', name: 'תקופת ביניים', clinicalName: 'Interim Maintenance', lengthDays: 49,
    summary: 'תקופה רגועה יותר, עם מעקב במרפאה.',
    phases: [{ id: 'int-a', name: 'שלב יחיד', fromDay: 1, toDay: 49 }],
  },
  {
    id: 'intensification', name: 'אינטנסיפיקציה מאוחרת', clinicalName: 'Delayed Intensification',
    lengthDays: 56, summary: 'שני שלבים. התאריכים ייקבעו סופית בהמשך.',
    phases: [
      { id: 'di-a', name: 'שלב א׳', fromDay: 1, toDay: 28 },
      { id: 'di-b', name: 'שלב ב׳', fromDay: 29, toDay: 56 },
    ],
  },
  {
    id: 'maintenance', name: 'אחזקה', clinicalName: 'Maintenance', lengthDays: 168,
    summary: 'התקופה הארוכה ביותר, ברובה בבית.',
    phases: [
      { id: 'mnt-a', name: 'מחזור 1', fromDay: 1, toDay: 84 },
      { id: 'mnt-b', name: 'מחזור 2', fromDay: 85, toDay: 168 },
    ],
  },
]

/** Clinics are closed on Friday and Saturday, so move visits to Sunday. */
const clinicDay = (iso: IsoDate) => {
  const day = weekday(iso)
  return day === 5 ? addDays(iso, 2) : day === 6 ? addDays(iso, 1) : iso
}

export function createDemoData(now = new Date()): CareData {
  const today = toIsoDate(now)
  const clock = toClockTime(now)
  const at = (offset: number, time: string) => {
    const [y, m, d] = addDays(today, offset).split('-').map(Number)
    const [h, min] = time.split(':').map(Number)
    return new Date(y, m - 1, d, h, min).toISOString()
  }

  let start = addDays(today, 1 - CURRENT_DAY - PERIODS[0].lengthDays)
  const periods = PERIODS.map((p) => {
    const period = { ...p, startDate: start }
    start = addDays(start, p.lengthDays)
    return period
  })
  const range = (id: string) => {
    const p = periods.find((x) => x.id === id)!
    return { periodId: id, startDate: p.startDate, endDate: addDays(p.startDate, p.lengthDays - 1) }
  }

  const morning: DoseRecord[] = [
    { medicationId: 'demoxan', date: today, time: '08:00', outcome: 'given' as const, parentId: 'michal', recordedAt: at(0, '08:05') },
    { medicationId: 'placetrin', date: today, time: '08:00', outcome: 'given' as const, parentId: 'michal', recordedAt: at(0, '08:06') },
  ].filter((r) => clock >= '08:10' && r.date === today)

  return {
    child: {
      firstName: 'איתן', lastName: 'כרמי',
      birthDate: `${Number(today.slice(0, 4)) - 7}-01-18`,
      hospital: 'מרכז רפואי לדוגמה', department: 'המטולוגיה ואונקולוגיה ילדים',
    },
    parents: [
      { id: 'michal', firstName: 'מיכל', lastName: 'כרמי', relation: 'אמא' },
      { id: 'daniel', firstName: 'דניאל', lastName: 'כרמי', relation: 'אבא' },
    ],
    currentParentId: 'michal',
    protocol: {
      name: 'פרוטוקול לדוגמה RC-01',
      description: 'תוכנית טיפול בדויה בחמש תקופות, להמחשת מבנה המערכת בלבד.',
      periods,
    },
    medications: [
      { id: 'demoxan', name: 'Demoxan', form: 'tablet', dose: '2 טבליות', schedule: { type: 'daily' }, times: ['08:00', '20:00'], notes: 'הערה לדוגמה: אריזה כחולה, במדף העליון.', ...range('consolidation') },
      { id: 'placetrin', name: 'Placetrin', form: 'liquid', dose: '5 מ״ל', schedule: { type: 'daily' }, times: ['08:00'], ...range('consolidation') },
      { id: 'samplidol', name: 'Samplidol', form: 'liquid', dose: '3 מ״ל', schedule: { type: 'daily' }, times: ['14:00'], notes: 'הערה לדוגמה: לשמור במקרר.', ...range('consolidation') },
      { id: 'mockazole', name: 'Mockazole', form: 'tablet', dose: 'טבליה אחת', schedule: { type: 'daily' }, times: ['21:00'], ...range('consolidation') },
      { id: 'fictomab', name: 'Fictomab', form: 'infusion', dose: 'לפי מנת הדגמה בבית החולים', schedule: { type: 'periodDays', days: [1, 8, 15, 22] }, times: ['10:00'], ...range('consolidation') },
      { id: 'exemplin', name: 'Exemplin', form: 'tablet', dose: 'טבליה אחת', schedule: { type: 'asNeeded' }, times: [], ...range('consolidation') },
      { id: 'demoxan-ind', name: 'Demoxan', form: 'tablet', dose: 'טבליה אחת', schedule: { type: 'daily' }, times: ['08:00'], ...range('induction') },
      { id: 'protoline', name: 'Protolinex', form: 'infusion', dose: 'לפי מנת הדגמה בבית החולים', schedule: { type: 'periodDays', days: [1, 8, 15, 22, 29] }, times: ['10:00'], ...range('induction') },
      { id: 'placetrin-int', name: 'Placetrin', form: 'liquid', dose: '4 מ״ל', schedule: { type: 'weekdays', days: [0, 2, 4] }, times: ['18:00'], ...range('interim') },
      { id: 'fictomab-di', name: 'Fictomab', form: 'infusion', dose: 'לפי מנת הדגמה בבית החולים', schedule: { type: 'periodDays', days: [1, 8, 15] }, times: ['10:00'], ...range('intensification') },
      { id: 'mockazole-mnt', name: 'Mockazole', form: 'tablet', dose: 'חצי טבליה', schedule: { type: 'daily' }, times: ['20:00'], ...range('maintenance') },
    ],
    doseRecords: morning,
    events: [
      { id: 'e1', title: 'ספירת דם', type: 'bloodTest', date: clinicDay(addDays(today, 1)), time: '08:30', location: 'מעבדה, קומה 1', periodId: 'consolidation' },
      { id: 'e2', title: 'ביקור מעקב, ד״ר לדוגמה', type: 'clinic', date: clinicDay(addDays(today, 3)), time: '11:00', location: 'מרפאת ילדים, חדר 4', periodId: 'consolidation' },
      { id: 'e3', title: 'אשפוז יום, עירוי Fictomab', type: 'dayHospital', date: addDays(today, 5), time: '09:30', location: 'אשפוז יום ילדים, קומה 3', periodId: 'consolidation' },
      { id: 'e4', title: 'אקו לב', type: 'imaging', date: clinicDay(addDays(today, 8)), time: '13:15', location: 'מכון הלב', periodId: 'consolidation' },
      { id: 'e5', title: 'ניקור מותני (LP)', type: 'procedure', date: clinicDay(addDays(today, 12)), time: '08:00', location: 'חדר פרוצדורות', periodId: 'consolidation' },
      { id: 'e6', title: 'אשפוז יום, עירוי Fictomab', type: 'dayHospital', date: addDays(today, -2), time: '09:30', location: 'אשפוז יום ילדים, קומה 3', periodId: 'consolidation' },
      { id: 'e7', title: 'ספירת דם', type: 'bloodTest', date: clinicDay(addDays(today, -10)), time: '08:30', location: 'מעבדה, קומה 1', periodId: 'consolidation' },
      { id: 'e8', title: 'הכנסת צנתר (Port)', type: 'procedure', date: clinicDay(addDays(today, -49)), time: '09:00', location: 'חדר פרוצדורות', periodId: 'induction' },
      { id: 'e9', title: 'ביקור סיכום תקופה', type: 'clinic', date: clinicDay(addDays(today, -20)), time: '12:00', location: 'מרפאת ילדים, חדר 4', periodId: 'induction' },
      { id: 'e10', title: 'ביקור פתיחת תקופה', type: 'clinic', date: clinicDay(addDays(today, 41)), time: '10:00', location: 'מרפאת ילדים, חדר 4', periodId: 'interim' },
    ],
    documents: [
      { id: 'd1', title: 'סיכום אשפוז יום', category: 'summary', date: addDays(today, -2), description: 'סיכום הביקור ביום 15 לתקופה.', parentId: 'daniel', fileName: 'day-hospital-summary.pdf' },
      { id: 'd2', title: 'תוצאות ספירת דם', category: 'lab', date: clinicDay(addDays(today, -10)), description: 'בדיקה שגרתית לפני אשפוז יום.', parentId: 'michal', fileName: 'blood-count.pdf' },
      { id: 'd3', title: 'תוכנית טיפול, קונסולידציה', category: 'protocol', date: addDays(today, -17), description: 'לוח הטיפולים שנמסר מהמחלקה.', parentId: 'michal', fileName: 'consolidation-plan.pdf' },
      { id: 'd4', title: 'מרשם חודשי', category: 'prescription', date: addDays(today, -15), description: 'מרשם לדוגמה לתרופות הבית.', parentId: 'daniel', fileName: 'prescription.jpg' },
      { id: 'd5', title: 'צילום חזה', category: 'imaging', date: addDays(today, -48), description: 'צילום לאחר הכנסת הצנתר.', parentId: 'michal', fileName: 'chest-xray.jpg' },
      { id: 'd6', title: 'טופס הסכמה לטיפול', category: 'form', date: addDays(today, -51), parentId: 'michal', fileName: 'consent-form.pdf' },
    ],
    activity: [
      ...(morning.length
        ? [{ id: 'a1', kind: 'dose' as const, text: 'Demoxan ו־Placetrin סומנו כתרופות שניתנו', parentId: 'michal', at: at(0, '08:06') }]
        : []),
      { id: 'a2', kind: 'dose', text: 'Mockazole סומנה כתרופה שניתנה', parentId: 'daniel', at: at(-1, '21:04') },
      { id: 'a3', kind: 'event', text: 'נוסף אירוע: אקו לב', parentId: 'daniel', at: at(-1, '16:20') },
      { id: 'a4', kind: 'document', text: 'הועלה מסמך: סיכום אשפוז יום', parentId: 'daniel', at: at(-2, '15:42') },
      { id: 'a5', kind: 'protocol', text: 'עודכנו תאריכי שלב ב׳ בקונסולידציה', parentId: 'michal', at: at(-3, '19:10') },
    ],
    measurements: [
      { id: 'temperature', name: 'חום', unit: '°C', digits: 1, points: [36.7, 36.8, 36.6, 37.1, 37.0, 36.7, 36.8, 36.9, 36.6, 36.7, 36.8, 36.7, 36.9, 36.7].map((value, i) => ({ date: addDays(today, i - 13), value })) },
      { id: 'weight', name: 'משקל', unit: 'ק״ג', digits: 1, points: [22.9, 22.7, 22.6, 22.8, 23.0, 23.1].map((value, i) => ({ date: addDays(today, (i - 5) * 7), value })) },
    ],
    symptoms: [
      { id: 's1', date: addDays(today, 0), name: 'עייפות', intensity: 'קלה', note: 'נרשם בבוקר.' },
      { id: 's2', date: addDays(today, -1), name: 'ירידה בתיאבון', intensity: 'בינונית' },
      { id: 's3', date: addDays(today, -2), name: 'בחילה', intensity: 'קלה', note: 'בערב, אחרי אשפוז היום.' },
    ],
    labs: [
      { id: 'l1', name: 'המוגלובין', clinicalName: 'HGB', value: '10.8', unit: 'g/dL' },
      { id: 'l2', name: 'תאי דם לבנים', clinicalName: 'WBC', value: '3.9', unit: 'K/µL' },
      { id: 'l3', name: 'נויטרופילים', clinicalName: 'ANC', value: '1.7', unit: 'K/µL' },
      { id: 'l4', name: 'טסיות', clinicalName: 'PLT', value: '184', unit: 'K/µL' },
    ].map((lab) => ({ ...lab, date: clinicDay(addDays(today, -10)) })),
  }
}

/** A new family that has not entered anything yet. */
export function createEmptyData(): CareData {
  return {
    ...createDemoData(),
    protocol: null, medications: [], doseRecords: [], events: [], documents: [],
    activity: [], measurements: [], symptoms: [], labs: [],
  }
}
