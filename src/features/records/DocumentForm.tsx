import clsx from 'clsx'
import { FileCheck, FileUp } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog, DialogFooter } from '../../components/ui/Dialog'
import { Field } from '../../components/ui/Field'
import { useToast } from '../../components/ui/toast-context'
import { useCare } from '../../data/care-context'
import { DOCUMENT_LABELS } from '../../domain/labels'
import type { DocumentCategory } from '../../domain/types'

const MAX_MB = 20
const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png']

/** Stores the file as is. Its contents are never read or analysed. */
export function DocumentForm({ onClose }: { onClose: () => void }) {
  const { today, actions } = useCare()
  const toast = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DocumentCategory>('summary')
  const [date, setDate] = useState(today)
  const [description, setDescription] = useState('')
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState<{ file?: string; title?: string; date?: string }>({})

  const choose = (next?: File) => {
    if (!next) return
    const problem = !ACCEPTED.includes(next.type) ? 'אפשר להעלות קובצי PDF, JPG או PNG.'
      : next.size > MAX_MB * 1024 * 1024 ? `הקובץ גדול מ־${MAX_MB} מ״ב. יש לבחור קובץ קטן יותר.` : undefined
    setErrors({ ...errors, file: problem })
    setFile(problem ? null : next)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!file) next.file = errors.file ?? 'יש לבחור קובץ.'
    if (!title.trim()) next.title = 'יש להזין שם למסמך.'
    if (!date) next.date = 'יש לבחור תאריך.'
    setErrors(next)
    if (!file || Object.keys(next).length > 0) return
    actions.addDocument({
      title: title.trim(), category, date, description: description.trim() || undefined,
      fileName: file.name, fileType: file.type, url: URL.createObjectURL(file),
    })
    toast('המסמך נוסף לתיק הרפואי')
    onClose()
  }

  return (
    <Dialog title="העלאת מסמך" description="בגרסת ההדגמה הקובץ נשאר בדפדפן ונמחק ברענון הדף." onClose={onClose}>
      <form noValidate onSubmit={submit}>
        <div className="space-y-5 px-5 pt-2 pb-6 sm:px-6">
          <div>
            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files[0]) }}
              className={clsx(
                'flex cursor-pointer flex-col items-center rounded-surface border border-dashed px-4 py-7 text-center has-focus-visible:outline-2 has-focus-visible:outline-brand',
                dragging ? 'border-brand bg-brand-tint' : errors.file ? 'border-danger' : 'border-line-strong bg-canvas hover:border-brand',
              )}
            >
              <input
                type="file" accept={ACCEPTED.join()} className="sr-only" aria-describedby="file-error"
                onChange={(e) => choose(e.target.files?.[0])}
              />
              {file ? <FileCheck aria-hidden className="size-7 text-brand" /> : <FileUp aria-hidden className="size-7 text-brand" />}
              <span className="mt-2 max-w-full font-medium break-words"><bdi>{file ? file.name : 'בחירת קובץ או גרירה לכאן'}</bdi></span>
              <span className="text-caption text-ink-muted">{file ? 'לחיצה תחליף את הקובץ' : `PDF, JPG או PNG, עד ${MAX_MB} מ״ב`}</span>
            </label>
            <p id="file-error" className="mt-1.5 text-caption text-danger empty:hidden">{errors.file}</p>
          </div>
          <Field label="שם המסמך" error={errors.title}>
            {(p) => <input {...p} dir="auto" autoComplete="off" value={title} onChange={(e) => setTitle(e.target.value)} className="control" />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="קטגוריה">
              {(p) => (
                <select {...p} value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)} className="control">
                  {Object.entries(DOCUMENT_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              )}
            </Field>
            <Field label="תאריך המסמך" error={errors.date}>
              {(p) => <input {...p} type="date" value={date} onChange={(e) => setDate(e.target.value)} className="control" />}
            </Field>
          </div>
          <Field label="תיאור" optional>
            {(p) => <textarea {...p} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="control" />}
          </Field>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>ביטול</Button>
          <Button type="submit" variant="primary">העלאת מסמך</Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
