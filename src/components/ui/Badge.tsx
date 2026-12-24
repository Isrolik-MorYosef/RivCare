import clsx from 'clsx'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export type Tone = 'neutral' | 'brand' | 'visit' | 'procedure' | 'attention'

const TONES: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-soft',
  brand: 'bg-brand-tint text-brand-deep',
  visit: 'bg-visit-tint text-visit',
  procedure: 'bg-procedure-tint text-procedure',
  attention: 'bg-attention-tint text-attention',
}

export function Badge({ tone = 'neutral', icon: Icon, children }: { tone?: Tone; icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className={clsx('inline-flex h-6.5 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-caption font-medium whitespace-nowrap', TONES[tone])}>
      {Icon && <Icon aria-hidden className="size-3.5" />}
      {children}
    </span>
  )
}

export function IconTile({ tone = 'neutral', icon: Icon, className }: { tone?: Tone; icon: LucideIcon; className?: string }) {
  return (
    <span className={clsx('grid size-10 shrink-0 place-items-center rounded-control', TONES[tone], className)}>
      <Icon aria-hidden className="size-5" />
    </span>
  )
}
