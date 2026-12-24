import { Search } from 'lucide-react'

export function SearchInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative w-full sm:max-w-72">
      <Search aria-hidden className="pointer-events-none absolute start-3 top-3 size-5 text-ink-muted" />
      <input
        type="search" aria-label={label} placeholder={label} value={value}
        onChange={(e) => onChange(e.target.value)} className="control ps-10"
      />
    </div>
  )
}
