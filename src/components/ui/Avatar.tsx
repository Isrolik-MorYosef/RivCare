import clsx from 'clsx'

export function Avatar({ name, tone = 'brand', className }: { name: string; tone?: 'brand' | 'visit'; className?: string }) {
  return (
    <span
      aria-hidden
      className={clsx(
        'grid size-9 shrink-0 place-items-center rounded-full text-body font-semibold',
        tone === 'brand' ? 'bg-brand-tint text-brand-deep' : 'bg-visit-tint text-visit',
        className,
      )}
    >
      {name.charAt(0)}
    </span>
  )
}
