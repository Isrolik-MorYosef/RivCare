import { addDays, daysBetween, weekday } from './dates'
import type {
  ClockTime, DoseRecord, IsoDate, MedicalEvent, Medication, Period, Phase, Protocol,
} from './types'

export type Stage = 'past' | 'current' | 'upcoming'

export const periodEnd = (period: Period) => addDays(period.startDate, period.lengthDays - 1)

export const stageOf = (start: IsoDate, end: IsoDate, today: IsoDate): Stage =>
  end < today ? 'past' : start > today ? 'upcoming' : 'current'

export interface ProtocolPosition {
  period: Period
  /** Day 1 is the first day of the period. */
  day: number
  phase?: Phase
}

export function positionOn(protocol: Protocol | null, date: IsoDate): ProtocolPosition | null {
  for (const period of protocol?.periods ?? []) {
    const day = daysBetween(period.startDate, date) + 1
    if (day >= 1 && day <= period.lengthDays) {
      return { period, day, phase: period.phases.find((p) => day >= p.fromDay && day <= p.toDay) }
    }
  }
  return null
}

export function isScheduledOn(medication: Medication, date: IsoDate, periods: Period[]): boolean {
  if (date < medication.startDate || date > medication.endDate) return false
  const { schedule } = medication
  switch (schedule.type) {
    case 'daily':
      return true
    case 'weekdays':
      return schedule.days.includes(weekday(date))
    case 'periodDays': {
      const period = periods.find((p) => p.id === medication.periodId)
      return !!period && schedule.days.includes(daysBetween(period.startDate, date) + 1)
    }
    case 'asNeeded':
      return false
  }
}

export interface Dose {
  key: string
  medication: Medication
  date: IsoDate
  time: ClockTime
  record?: DoseRecord
}

export function dosesOn(
  date: IsoDate,
  medications: Medication[],
  records: DoseRecord[],
  periods: Period[],
): Dose[] {
  return medications
    .filter((m) => isScheduledOn(m, date, periods))
    .flatMap((medication) =>
      medication.times.map((time) => ({
        key: `${medication.id}|${date}|${time}`,
        medication,
        date,
        time,
        record: records.find(
          (r) => r.medicationId === medication.id && r.date === date && r.time === time,
        ),
      })),
    )
    .sort((a, b) => a.time.localeCompare(b.time))
}

export type DoseStatus = 'given' | 'skipped' | 'unrecorded' | 'upcoming'

/** Reports only whether a dose was recorded. It never advises what to do about it. */
export function doseStatus(dose: Dose, today: IsoDate, now: ClockTime): DoseStatus {
  if (dose.record) return dose.record.outcome
  return dose.date < today || (dose.date === today && dose.time <= now) ? 'unrecorded' : 'upcoming'
}

const byDateTime = (a: MedicalEvent, b: MedicalEvent) =>
  `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)

export const sortEvents = (events: MedicalEvent[]) => [...events].sort(byDateTime)

export const upcomingEvents = (events: MedicalEvent[], today: IsoDate, now: ClockTime) =>
  sortEvents(events).filter((e) => e.date > today || (e.date === today && e.time >= now))
