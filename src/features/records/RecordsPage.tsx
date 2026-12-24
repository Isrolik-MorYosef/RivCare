import { ChevronLeft, FileUp, FolderOpen, SearchX } from 'lucide-react'
import { useState } from 'react'
import { useQuickForm } from '../../app/quick-actions'
import { DOCUMENT_ICONS } from '../../components/care/visuals'
import { IconTile } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Chips } from '../../components/ui/Choices'
import { Dialog } from '../../components/ui/Dialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchInput } from '../../components/ui/SearchInput'
import { EmptyState } from '../../components/ui/States'
import { Surface } from '../../components/ui/Surface'
import { useCare } from '../../data/care-context'
import { formatDate } from '../../domain/dates'
import { count, DOCUMENT_LABELS } from '../../domain/labels'
import type { DocumentCategory, MedicalDocument } from '../../domain/types'

type Filter = DocumentCategory | 'all'

export function RecordsPage() {
  const { documents } = useCare().data
  const openForm = useQuickForm()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Filter>('all')
  const [viewed, setViewed] = useState<MedicalDocument | null>(null)

  const upload = <Button variant="primary" icon={FileUp} onClick={() => openForm('document')}>העלאת מסמך</Button>
  const needle = query.trim().toLowerCase()
  const visible = documents
    .filter((d) => (category === 'all' || d.category === category) &&
      `${d.title} ${d.description ?? ''} ${d.fileName}`.toLowerCase().includes(needle))
    .sort((a, b) => b.date.localeCompare(a.date))

  const options: { value: Filter; label: string }[] = [
    { value: 'all', label: `כל המסמכים (${documents.length})` },
    ...Object.entries(DOCUMENT_LABELS).map(([value, label]) => ({
      value: value as DocumentCategory,
      label: `${label} (${documents.filter((d) => d.category === value).length})`,
    })),
  ]

  return (
    <>
      <PageHeader title="תיק רפואי" text="כל המסמכים במקום אחד, לפי קטגוריה ותאריך." action={upload} />
      {documents.length === 0 ? (
        <EmptyState icon={FolderOpen} title="התיק עוד ריק" text="אפשר להתחיל מסיכום הביקור האחרון או מתוצאות בדיקה." action={upload} />
      ) : (
        <>
          <div className="mb-5 space-y-3">
            <SearchInput label="חיפוש במסמכים" value={query} onChange={setQuery} />
            <Chips label="סינון לפי קטגוריה" options={options} value={category} onChange={setCategory} />
          </div>
          <p role="status" className="sr-only">{count(visible.length, 'מסמך אחד', 'מסמכים')}</p>
          {visible.length === 0 ? (
            <EmptyState
              icon={SearchX} title="לא נמצאו מסמכים" text="אפשר לנסות מילה אחרת או להציג את כל הקטגוריות."
              action={<Button onClick={() => { setQuery(''); setCategory('all') }}>הצגת כל המסמכים</Button>}
            />
          ) : (
            <Surface className="overflow-hidden">
              <ul className="divide-y divide-line">
                {visible.map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => setViewed(d)} className="flex w-full items-center gap-4 px-4 py-4 text-start transition-colors hover:bg-canvas sm:px-5">
                      <IconTile icon={DOCUMENT_ICONS[d.category]} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-medium">{d.title}</span>
                        {d.description && <span className="block text-ink-soft">{d.description}</span>}
                        <span className="block text-caption text-ink-muted md:hidden">{DOCUMENT_LABELS[d.category]}, {formatDate(d.date)}</span>
                      </span>
                      <span className="w-32 text-ink-soft max-md:hidden">{DOCUMENT_LABELS[d.category]}</span>
                      <span className="w-36 text-ink-soft max-md:hidden">{formatDate(d.date)}</span>
                      <ChevronLeft aria-hidden className="size-5 shrink-0 text-ink-muted" />
                    </button>
                  </li>
                ))}
              </ul>
            </Surface>
          )}
        </>
      )}
      {viewed && <DocumentDetails document={viewed} onClose={() => setViewed(null)} />}
    </>
  )
}

function DocumentDetails({ document: d, onClose }: { document: MedicalDocument; onClose: () => void }) {
  const { parentName } = useCare()
  const facts = [
    ['קטגוריה', DOCUMENT_LABELS[d.category]], ['תאריך המסמך', formatDate(d.date)],
    ['הועלה על ידי', parentName(d.parentId)], ['שם הקובץ', d.fileName],
  ]
  return (
    <Dialog title={d.title} description={d.description} onClose={onClose}>
      <div className="px-5 pb-6 sm:px-6">
        <dl className="divide-y divide-line">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 py-3">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="min-w-0 font-medium break-words"><bdi>{value}</bdi></dd>
            </div>
          ))}
        </dl>
        {!d.url && <p className="mt-3 rounded-control bg-canvas p-4 text-ink-soft">זהו מסמך הדגמה, ולכן אין לו קובץ לפתיחה.</p>}
        {d.url && d.fileType?.startsWith('image/') && <img src={d.url} alt={d.title} className="mt-3 max-h-96 w-full rounded-control bg-canvas object-contain" />}
        {d.url && !d.fileType?.startsWith('image/') && (
          <a href={d.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-11 items-center rounded-control bg-brand px-4 font-medium text-white hover:bg-brand-deep">פתיחת הקובץ</a>
        )}
      </div>
    </Dialog>
  )
}
