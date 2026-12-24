import type { ReactNode } from 'react'

export function PageHeader({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-8">
      <div>
        <h1 className="text-title font-semibold sm:text-display">{title}</h1>
        {text && <p className="mt-1.5 max-w-[60ch] text-ink-muted">{text}</p>}
      </div>
      {action}
    </header>
  )
}
