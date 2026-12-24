import { CircleCheck } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ToastContext } from './toast-context'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string } | null>(null)
  const show = useCallback((message: string) => setToast({ message }), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center md:bottom-8">
        {toast && (
          <p className="flex items-center gap-2 rounded-control bg-ink px-4 py-3 text-white shadow-raised">
            <CircleCheck aria-hidden className="size-5 shrink-0 text-brand-light" />
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  )
}
