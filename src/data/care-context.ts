import { createContext, use } from 'react'
import type { ClockTime, CareData, DoseRecord, IsoDate, MedicalDocument, MedicalEvent, Medication, Parent } from '../domain/types'
import type { Dose } from '../domain/schedule'

export interface CareActions {
  recordDose: (dose: Dose, outcome: DoseRecord['outcome']) => void
  clearDose: (dose: Dose) => void
  addMedication: (medication: Omit<Medication, 'id'>) => void
  addEvent: (event: Omit<MedicalEvent, 'id'>) => void
  addDocument: (document: Omit<MedicalDocument, 'id' | 'parentId'>) => void
}

export interface CareState {
  status: 'loading' | 'error' | 'ready'
  data: CareData | null
  today: IsoDate
  now: ClockTime
  reload: () => void
  actions: CareActions
}

export const CareContext = createContext<CareState | null>(null)

/** Load status plus data that may still be missing. For the shell. */
export function useCareState() {
  const state = use(CareContext)
  if (!state) throw new Error('useCareState must be used inside CareProvider')
  return state
}

/** Loaded data. For screens, which render only after loading succeeds. */
export function useCare() {
  const { data, ...rest } = useCareState()
  if (!data) throw new Error('useCare was called before the data loaded')
  const currentParent = data.parents.find((p) => p.id === data.currentParentId) as Parent
  const otherParents = data.parents.filter((p) => p.id !== data.currentParentId)
  const parentName = (id: string) => data.parents.find((p) => p.id === id)?.firstName ?? ''
  return { ...rest, data, currentParent, otherParents, parentName }
}
