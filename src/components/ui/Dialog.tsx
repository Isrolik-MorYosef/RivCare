import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { IconButton } from './Button'

/** Native modal dialog: a bottom sheet on phones, centred from `sm` up. */
export function Dialog({ title, description, onClose, children }: {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement as HTMLElement | null
    if (!dialog?.open) dialog?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      dialog?.close()
      opener?.focus?.()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        // File inputs also fire `cancel`, and it bubbles up to here.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      className="modal m-0 mt-auto max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-panel bg-surface text-ink shadow-raised open:flex sm:m-auto sm:max-w-lg sm:rounded-panel"
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
        <div>
          <h2 id={id} className="text-heading font-semibold">{title}</h2>
          {description && <p className="mt-1 text-caption text-ink-muted">{description}</p>}
        </div>
        <IconButton label="סגירה" icon={X} onClick={onClose} className="-me-2 -mt-1.5" />
      </div>
      <div className="flex min-h-0 flex-col overflow-y-auto">{children}</div>
    </dialog>
  )
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 flex justify-end gap-2 border-t border-line bg-surface px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
      {children}
    </div>
  )
}
