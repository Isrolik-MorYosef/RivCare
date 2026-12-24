import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog, DialogFooter } from '../../components/ui/Dialog'
import { Field } from '../../components/ui/Field'
import { useToast } from '../../components/ui/toast-context'
import { useCare } from '../../data/care-context'
import { EVENT_LABELS } from '../../domain/labels'
import { positionOn } from '../../domain/schedule'
import type { EventType, IsoDate } from '../../domain/types'

export function EventForm({ onClose, date: initialDate }: { onClose: () => void; date?: IsoDate }) {
  const { data, today, actions } = useCare()
  const toast = useToast()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<EventType>('clinic')
  const [date, setDate] = useState(initialDate ?? today)
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<{ title?: string; date?: string; time?: string }>({})

  const position = positionOn(data.protocol, date)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!title.trim()) next.title = 'יש להזין כותרת לאירוע.'
    if (!date) next.date = 'יש לבחור תאריך.'
    if (!time) next.time = 'יש לבחור שעה.'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    actions.addEvent({
      title: title.trim(), type, date, time, periodId: position?.period.id,
      location: location.trim() || undefined, notes: notes.trim() || undefined,
    })
    toast('האירוע נוסף ללוח הטיפולים')
    onClose()
  }

  return (
    <Dialog title="הוספת אירוע רפואי" onClose={onClose}>
      <form noValidate onSubmit={submit}>
        <div className="space-y-5 px-5 pt-2 pb-6 sm:px-6">
          <Field label="כותרת" error={errors.title}>
            {(p) => <input {...p} dir="auto" autoComplete="off" value={title} onChange={(e) => setTitle(e.target.value)} className="control" />}
          </Field>
          <Field label="סוג האירוע">
            {(p) => (
              <select {...p} value={type} onChange={(e) => setType(e.target.value as EventType)} className="control">
                {Object.entries(EVENT_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            )}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="תאריך" error={errors.date} hint={position ? `${position.period.name}, יום ${position.day}` : undefined}>
              {(p) => <input {...p} type="date" value={date} onChange={(e) => setDate(e.target.value)} className="control" />}
            </Field>
            <Field label="שעה" error={errors.time}>
              {(p) => <input {...p} type="time" value={time} onChange={(e) => setTime(e.target.value)} className="control" />}
            </Field>
          </div>
          <Field label="מיקום" optional>
            {(p) => <input {...p} dir="auto" value={location} onChange={(e) => setLocation(e.target.value)} className="control" />}
          </Field>
          <Field label="הערות" optional>
            {(p) => <textarea {...p} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="control" />}
          </Field>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>ביטול</Button>
          <Button type="submit" variant="primary">הוספת אירוע</Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
