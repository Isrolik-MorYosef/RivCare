import clsx from 'clsx'
import { useId, type ReactNode } from 'react'

export function Surface({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={clsx('rounded-surface border border-line bg-surface shadow-surface', className)}>
      {children}
    </div>
  )
}

/** A titled region of a page. The title sits on the canvas, above its content. */
export function Section({ title, note, action, className, children }: {
  title: string
  note?: ReactNode
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-3 flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 id={id} className="text-heading font-semibold">{title}</h2>
          {note && <span className="text-caption text-ink-muted">{note}</span>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
