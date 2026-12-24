import clsx from 'clsx'
import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button, IconButton } from '../../components/ui/Button'
import { Dialog, DialogFooter } from '../../components/ui/Dialog'
import { Field } from '../../components/ui/Field'
import { useToast } from '../../components/ui/toast-context'
import { useCare } from '../../data/care-context'
import { addDays } from '../../domain/dates'
import { FORM_LABELS, WEEKDAYS, WEEKDAYS_SHORT } from '../../domain/labels'
import { periodEnd, positionOn } from '../../domain/schedule'
import type { Medication, MedicationForm as Form, Schedule } from '../../domain/types'

type Frequency = Exclude<Schedule['type'], 'periodDays'>
type Errors = Partial<Record<'name' | 'dose' | 'times' | 'days' | 'startDate' | 'endDate', string>>

export function MedicationForm({ onClose }: { onClose: () => void }) {
  const { data, today, actions } = useCare()
  const toast = useToast()
  const periods = data.protocol?.periods ?? []
  const current = positionOn(data.protocol, today)?.period

  const [name, setName] = useState('')
  const [form, setForm] = useState<Form>('tablet')
  const [dose, setDose] = useState('')
  const [frequency, setFrequency] = useState<Frequency>('daily')
  const [days, setDays] = useState<number[]>([])
  const [times, setTimes] = useState<string[]>([''])
  const [periodId, setPeriodId] = useState(current?.id ?? '')
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(current ? periodEnd(current) : addDays(today, 30))
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const choosePeriod = (id: string) => {
    setPeriodId(id)
    const period = periods.find((p) => p.id === id)
    if (!period) return
    setStartDate(period.startDate > today ? period.startDate : today)
    setEndDate(periodEnd(period))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const filledTimes = [...new Set(times.filter(Boolean))].sort()
    const next: Errors = {}
    if (!name.trim()) next.name = 'יש להזין את שם התרופה.'
    if (!dose.trim()) next.dose = 'יש להזין את המינון כפי שהוא מופיע במרשם.'
    if (frequency !== 'asNeeded' && filledTimes.length === 0) next.times = 'יש להזין שעה אחת לפחות.'
    if (frequency === 'weekdays' && days.length === 0) next.days = 'יש לבחור יום אחד לפחות.'
    if (!startDate) next.startDate = 'יש לבחור תאריך התחלה.'
    if (!endDate) next.endDate = 'יש לבחור תאריך סיום.'
    else if (startDate && endDate < startDate) next.endDate = 'תאריך הסיום מוקדם מתאריך ההתחלה.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const schedule: Medication['schedule'] =
      frequency === 'weekdays' ? { type: 'weekdays', days: [...days].sort() } : { type: frequency }
    actions.addMedication({
      name: name.trim(), form, dose: dose.trim(), schedule,
      times: frequency === 'asNeeded' ? [] : filledTimes,
      periodId, startDate, endDate, notes: notes.trim() || undefined,
    })
    toast(`התרופה ${name.trim()} נוספה`)
    onClose()
  }

  return (
    <Dialog title="הוספת תרופה" description="יש להעתיק את הפרטים מהמרשם. המערכת אינה בודקת או מחשבת מינונים." onClose={onClose}>
      <form noValidate onSubmit={submit}>
        <div className="space-y-5 px-5 pt-2 pb-6 sm:px-6">
          <Field label="שם התרופה" error={errors.name}>
            {(p) => <input {...p} dir="auto" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} className="control text-start" />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="צורת מתן">
              {(p) => (
                <select {...p} value={form} onChange={(e) => setForm(e.target.value as Form)} className="control">
                  {Object.entries(FORM_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              )}
            </Field>
            <Field label="מינון" error={errors.dose} hint="כפי שמופיע במרשם">
              {(p) => <input {...p} dir="auto" autoComplete="off" value={dose} onChange={(e) => setDose(e.target.value)} className="control" />}
            </Field>
          </div>
          <Field label="תדירות">
            {(p) => (
              <select {...p} value={frequency} onChange={(e) => setFrequency(e.target.value as Frequency)} className="control">
                <option value="daily">כל יום</option>
                <option value="weekdays">בימים קבועים בשבוע</option>
                <option value="asNeeded">לפי הצורך</option>
              </select>
            )}
          </Field>

          {frequency === 'weekdays' && (
            <fieldset>
              <legend className="mb-1.5 font-medium">ימים בשבוע</legend>
              <div className="flex gap-1.5">
                {WEEKDAYS_SHORT.map((label, i) => {
                  const on = days.includes(i)
                  return (
                    <button
                      key={label} type="button" aria-pressed={on} aria-label={`יום ${WEEKDAYS[i]}`}
                      onClick={() => setDays(on ? days.filter((d) => d !== i) : [...days, i])}
                      className={clsx('h-11 flex-1 rounded-control border font-medium', on ? 'border-brand bg-brand text-white' : 'border-line-strong hover:border-ink-muted')}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
              {errors.days && <p className="mt-1.5 text-caption text-danger">{errors.days}</p>}
            </fieldset>
          )}

          {frequency !== 'asNeeded' && (
            <fieldset>
              <legend className="mb-1.5 font-medium">שעות מתן</legend>
              <div className="flex flex-wrap items-center gap-2">
                {times.map((time, i) => (
                  <span key={i} className="flex items-center">
                    <input
                      type="time" aria-label={`שעת מתן ${i + 1}`} aria-invalid={errors.times ? true : undefined}
                      value={time} onChange={(e) => setTimes(times.map((t, j) => (j === i ? e.target.value : t)))}
                      className="control w-34"
                    />
                    {times.length > 1 && <IconButton label={`הסרת שעת מתן ${i + 1}`} icon={X} onClick={() => setTimes(times.filter((_, j) => j !== i))} />}
                  </span>
                ))}
                <Button variant="quiet" size="sm" icon={Plus} onClick={() => setTimes([...times, ''])}>שעה נוספת</Button>
              </div>
              {errors.times && <p className="mt-1.5 text-caption text-danger">{errors.times}</p>}
            </fieldset>
          )}

          {periods.length > 0 && (
            <Field label="תקופת טיפול">
              {(p) => (
                <select {...p} value={periodId} onChange={(e) => choosePeriod(e.target.value)} className="control">
                  {periods.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  <option value="">ללא תקופה</option>
                </select>
              )}
            </Field>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="תאריך התחלה" error={errors.startDate}>
              {(p) => <input {...p} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="control" />}
            </Field>
            <Field label="תאריך סיום" error={errors.endDate}>
              {(p) => <input {...p} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="control" />}
            </Field>
          </div>
          <Field label="הערות" optional>
            {(p) => <textarea {...p} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="control" />}
          </Field>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>ביטול</Button>
          <Button type="submit" variant="primary">הוספת תרופה</Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
