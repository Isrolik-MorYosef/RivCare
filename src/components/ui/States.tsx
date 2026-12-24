import { CloudOff, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { Surface } from './Surface'

export function EmptyState({ icon: Icon, title, text, action }: {
  icon: LucideIcon
  title: string
  text: string
  action?: ReactNode
}) {
  return (
    <Surface className="flex flex-col items-center px-6 py-10 text-center">
      <Icon aria-hidden className="size-8 text-brand" strokeWidth={1.5} />
      <h3 className="mt-3 text-heading font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-ink-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </Surface>
  )
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState
        icon={CloudOff}
        title="הנתונים לא נטענו"
        text="לא הצלחנו להתחבר. יש לבדוק את החיבור לאינטרנט ולנסות שוב."
        action={<Button variant="primary" onClick={onRetry}>ניסיון נוסף</Button>}
      />
    </div>
  )
}

const Bone = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded-surface bg-sunken ${className}`} />
)

export function PageSkeleton() {
  return (
    <div role="status" aria-label="הנתונים נטענים">
      <Bone className="h-9 w-56" />
      <Bone className="mt-3 h-5 w-72 max-w-full" />
      <Bone className="mt-8 h-56 rounded-panel" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          <Bone className="h-20" /><Bone className="h-20" /><Bone className="h-20" />
        </div>
        <Bone className="h-64" />
      </div>
    </div>
  )
}
