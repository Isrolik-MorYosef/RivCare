import { useCallback, useState, type ReactNode } from 'react'
import { useCareState } from '../data/care-context'
import { EventForm } from '../features/calendar/EventForm'
import { MedicationForm } from '../features/medications/MedicationForm'
import { DocumentForm } from '../features/records/DocumentForm'
import { QuickFormContext, type QuickForm, type QuickFormOptions } from './quick-actions'

export function QuickFormProvider({ children }: { children: ReactNode }) {
  const { data } = useCareState()
  const [open, setOpen] = useState<{ form: QuickForm; options?: QuickFormOptions } | null>(null)
  const show = useCallback((form: QuickForm, options?: QuickFormOptions) => setOpen({ form, options }), [])
  const close = () => setOpen(null)

  return (
    <QuickFormContext value={show}>
      {children}
      {data && open?.form === 'medication' && <MedicationForm onClose={close} />}
      {data && open?.form === 'event' && <EventForm onClose={close} date={open.options?.date} />}
      {data && open?.form === 'document' && <DocumentForm onClose={close} />}
    </QuickFormContext>
  )
}
