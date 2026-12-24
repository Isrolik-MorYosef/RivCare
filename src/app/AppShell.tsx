import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { ErrorState, PageSkeleton } from '../components/ui/States'
import { useCareState } from '../data/care-context'
import { MobileNav } from './MobileNav'
import { NAV_ITEMS } from './navigation'
import { QuickFormProvider } from './QuickFormProvider'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell() {
  const { status, reload } = useCareState()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const page = NAV_ITEMS.find((i) => i.to === pathname)
    document.title = page ? `${page.label} | RivCare` : 'RivCare'
  }, [pathname])

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <QuickFormProvider>
      <a href="#main" className="sr-only z-50 rounded-control bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        דילוג לתוכן
      </a>
      <TopBar />
      <div className="flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <p className="border-b border-line bg-attention-tint px-4 py-2 text-center text-caption text-attention">
            סביבת הדגמה. כל הנתונים, התרופות והמינונים בדויים ואינם הוראות רפואיות.
          </p>
          <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pt-6 pb-32 outline-none sm:px-6 md:pb-16 lg:px-10 lg:pt-10">
            {status === 'loading' && <PageSkeleton />}
            {status === 'error' && <ErrorState onRetry={reload} />}
            {status === 'ready' && <Outlet />}
          </main>
        </div>
      </div>
      <MobileNav />
    </QuickFormProvider>
  )
}
