import { describe, expect, it } from 'vitest'
import { addDays, ageInYears, daysBetween, monthGrid, weekday } from './dates'
import { doseStatus, dosesOn, isScheduledOn, positionOn } from './schedule'
import type { Medication, Period, Protocol } from './types'

const period = (id: string, startDate: string, lengthDays: number): Period => ({
  id, startDate, lengthDays, name: id, clinicalName: id, summary: '',
  phases: [
    { id: 'a', name: 'a', fromDay: 1, toDay: 7 },
    { id: 'b', name: 'b', fromDay: 8, toDay: lengthDays },
  ],
})
const protocol: Protocol = {
  name: '', description: '', periods: [period('p1', '2026-03-01', 28), period('p2', '2026-03-29', 14)],
}
const medication: Medication = {
  id: 'm', name: 'm', form: 'tablet', dose: '', times: ['20:00', '08:00'], periodId: 'p1',
  startDate: '2026-03-01', endDate: '2026-03-28', schedule: { type: 'periodDays', days: [1, 8, 15] },
}

describe('dates', () => {
  it('counts whole days across the daylight saving change in Israel', () => {
    expect(addDays('2026-03-26', 2)).toBe('2026-03-28')
    expect(daysBetween('2026-03-26', '2026-03-28')).toBe(2)
  })
  it('builds full Sunday-first weeks', () => {
    const grid = monthGrid('2026-12-24')
    expect(grid.length % 7).toBe(0)
    expect(weekday(grid[0])).toBe(0)
    expect(grid).toContain('2026-12-31')
  })
  it('changes age on the birthday', () => {
    expect(ageInYears('2019-05-10', '2026-05-09')).toBe(6)
    expect(ageInYears('2019-05-10', '2026-05-10')).toBe(7)
  })
})

describe('protocol days', () => {
  it('starts at day 1 and moves to the next period', () => {
    expect(positionOn(protocol, '2026-03-01')).toMatchObject({ day: 1, phase: { id: 'a' } })
    expect(positionOn(protocol, '2026-03-28')).toMatchObject({ day: 28, period: { id: 'p1' } })
    expect(positionOn(protocol, '2026-03-29')).toMatchObject({ day: 1, period: { id: 'p2' } })
    expect(positionOn(protocol, '2026-02-28')).toBeNull()
  })
  it('schedules medications on relative days only', () => {
    expect(isScheduledOn(medication, '2026-03-08', protocol.periods)).toBe(true)
    expect(isScheduledOn(medication, '2026-03-09', protocol.periods)).toBe(false)
  })
})

describe('doses', () => {
  it('sorts by time and reports whether each was recorded', () => {
    const doses = dosesOn('2026-03-01', [medication], [{
      medicationId: 'm', date: '2026-03-01', time: '08:00', outcome: 'given', parentId: 'x', recordedAt: '',
    }], protocol.periods)
    expect(doses.map((d) => d.time)).toEqual(['08:00', '20:00'])
    expect(doseStatus(doses[0], '2026-03-01', '12:00')).toBe('given')
    expect(doseStatus(doses[1], '2026-03-01', '12:00')).toBe('upcoming')
    expect(doseStatus(doses[1], '2026-03-01', '20:30')).toBe('unrecorded')
  })
})
