import { useId, type ReactNode } from 'react'

interface ControlProps {
  id: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

/** Label, hint and error around one control, wired together for screen readers. */
export function Field({ label, hint, error, optional, children }: {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: (props: ControlProps) => ReactNode
}) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
        {optional && <span className="font-normal text-ink-muted"> (לא חובה)</span>}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': message ? messageId : undefined })}
      {message && (
        <p id={messageId} className={error ? 'text-caption text-danger' : 'text-caption text-ink-muted'}>
          {message}
        </p>
      )}
    </div>
  )
}
