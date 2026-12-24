import clsx from 'clsx'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import type { LucideIcon } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'quiet'
type Size = 'md' | 'sm'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-deep',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-ink-muted hover:bg-canvas',
  quiet: 'text-brand hover:bg-brand-tint',
}
const SIZES: Record<Size, string> = {
  md: 'h-11 px-4 text-body',
  sm: 'h-10 px-3 text-body sm:h-9 sm:text-caption',
}

const classes = (variant: Variant, size: Size, className?: string) =>
  clsx(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors disabled:opacity-50',
    VARIANTS[variant], SIZES[size], className,
  )

interface Look {
  variant?: Variant
  size?: Size
  icon?: LucideIcon
}

export function Button({ variant = 'secondary', size = 'md', icon: Icon, className, children, ...props }: Look & ComponentProps<'button'>) {
  return (
    <button type="button" className={classes(variant, size, className)} {...props}>
      {Icon && <Icon aria-hidden className="size-4.5" />}
      {children}
    </button>
  )
}

export function ButtonLink({ variant = 'secondary', size = 'md', icon: Icon, className, children, ...props }: Look & ComponentProps<typeof Link>) {
  return (
    <Link className={classes(variant, size, className)} {...props}>
      {Icon && <Icon aria-hidden className="size-4.5" />}
      {children}
    </Link>
  )
}

export function IconButton({ label, icon: Icon, className, ...props }: { label: string; icon: LucideIcon } & ComponentProps<'button'>) {
  return (
    <button
      type="button" aria-label={label} title={label}
      className={clsx('grid size-10 shrink-0 place-items-center rounded-control text-ink-soft transition-colors hover:bg-sunken hover:text-ink', className)}
      {...props}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  )
}
