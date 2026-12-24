import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toClockTime, toIsoDate } from '../domain/dates'
import type { ActivityKind, CareData } from '../domain/types'
import { loadCareData, readScenario } from './api'
import { CareContext, type CareActions, type CareState } from './care-context'

const newId = () => Math.random().toString(36).slice(2)

const withActivity = (data: CareData, kind: ActivityKind, text: string): CareData => ({
  ...data,
  activity: [
    { id: newId(), kind, text, parentId: data.currentParentId, at: new Date().toISOString() },
    ...data.activity,
  ],
})

/** Holds the family's data in memory. A page refresh returns to the demo data. */
export function CareProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<CareState['status']>('loading')
  const [data, setData] = useState<CareData | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [clock, setClock] = useState(() => new Date())

  useEffect(() => {
    let active = true
    loadCareData(readScenario()).then(
      (loaded) => {
        if (!active) return
        setData(loaded)
        setStatus('ready')
      },
      () => active && setStatus('error'),
    )
    return () => {
      active = false
    }
  }, [attempt])

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const reload = useCallback(() => {
    setStatus('loading')
    setData(null)
    setAttempt((n) => n + 1)
  }, [])

  const actions = useMemo<CareActions>(() => {
    const update = (change: (data: CareData) => CareData) => setData((d) => d && change(d))
    const matches = (dose: Parameters<CareActions['clearDose']>[0]) =>
      (r: CareData['doseRecords'][number]) =>
        r.medicationId === dose.medication.id && r.date === dose.date && r.time === dose.time

    return {
      recordDose: (dose, outcome) =>
        update((d) =>
          withActivity(
            {
              ...d,
              doseRecords: [
                ...d.doseRecords.filter((r) => !matches(dose)(r)),
                {
                  medicationId: dose.medication.id, date: dose.date, time: dose.time, outcome,
                  parentId: d.currentParentId, recordedAt: new Date().toISOString(),
                },
              ],
            },
            'dose',
            `${dose.medication.name} (${dose.time}) סומנה כתרופה ${outcome === 'given' ? 'שניתנה' : 'שלא ניתנה'}`,
          ),
        ),
      clearDose: (dose) =>
        update((d) =>
          withActivity(
            { ...d, doseRecords: d.doseRecords.filter((r) => !matches(dose)(r)) },
            'dose',
            `בוטל הסימון של ${dose.medication.name} (${dose.time})`,
          ),
        ),
      addMedication: (medication) =>
        update((d) =>
          withActivity(
            { ...d, medications: [{ ...medication, id: newId() }, ...d.medications] },
            'medication', `נוספה תרופה: ${medication.name}`,
          ),
        ),
      addEvent: (event) =>
        update((d) =>
          withActivity(
            { ...d, events: [...d.events, { ...event, id: newId() }] },
            'event', `נוסף אירוע: ${event.title}`,
          ),
        ),
      addDocument: (document) =>
        update((d) =>
          withActivity(
            { ...d, documents: [{ ...document, id: newId(), parentId: d.currentParentId }, ...d.documents] },
            'document', `הועלה מסמך: ${document.title}`,
          ),
        ),
    }
  }, [])

  const today = toIsoDate(clock)
  const now = toClockTime(clock)
  const value = useMemo(
    () => ({ status, data, today, now, reload, actions }),
    [status, data, today, now, reload, actions],
  )
  return <CareContext value={value}>{children}</CareContext>
}
