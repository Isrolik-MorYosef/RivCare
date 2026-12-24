import clsx from 'clsx'
import type { ReactNode } from 'react'

interface Option<T extends string> {
  value: T
  label: ReactNode
}

interface ChoiceProps<T extends string> {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

/** Two to four mutually exclusive views. */
export function Segmented<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex rounded-control bg-sunken p-1">
      {options.map((o) => (
        <button
          key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={clsx(
            'h-9 flex-1 rounded-md px-3.5 text-body font-medium whitespace-nowrap transition-colors',
            o.value === value ? 'bg-surface text-ink shadow-surface' : 'text-ink-soft hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Filters. Scrolls sideways on phones instead of wrapping. */
export function Chips<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((o) => (
        <button
          key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={clsx(
            'h-10 shrink-0 rounded-full border px-4 font-medium whitespace-nowrap transition-colors',
            o.value === value
              ? 'border-brand bg-brand text-white'
              : 'border-line-strong bg-surface text-ink-soft hover:border-ink-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
