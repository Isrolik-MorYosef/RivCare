import { Compass } from 'lucide-react'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/States'
import { PATHS } from './navigation'

export function NotFound() {
  return (
    <EmptyState
      icon={Compass} title="העמוד לא נמצא" text="ייתכן שהקישור השתנה. אפשר להמשיך מהסקירה הכללית."
      action={<ButtonLink to={PATHS.dashboard} variant="primary">לסקירה הכללית</ButtonLink>}
    />
  )
}

export function CrashScreen() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <EmptyState
        icon={Compass} title="המסך לא נטען" text="אירעה תקלה בהצגת המסך. רענון הדף יטען אותו מחדש."
        action={<a href="." className="inline-flex h-11 items-center rounded-control bg-brand px-4 font-medium text-white">רענון הדף</a>}
      />
    </div>
  )
}
