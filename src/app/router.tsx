import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router'
import { CalendarPage } from '../features/calendar/CalendarPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { MedicationsPage } from '../features/medications/MedicationsPage'
import { ProtocolPage } from '../features/protocol/ProtocolPage'
import { RecordsPage } from '../features/records/RecordsPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { TrackingPage } from '../features/tracking/TrackingPage'
import { AppShell } from './AppShell'
import { PATHS } from './navigation'
import { CrashScreen, NotFound } from './NotFound'

const routes: RouteObject[] = [
  {
    element: <AppShell />,
    errorElement: <CrashScreen />,
    children: [
      { path: PATHS.dashboard, element: <DashboardPage /> },
      { path: PATHS.protocol, element: <ProtocolPage /> },
      { path: PATHS.medications, element: <MedicationsPage /> },
      { path: PATHS.calendar, element: <CalendarPage /> },
      { path: PATHS.records, element: <RecordsPage /> },
      { path: PATHS.tracking, element: <TrackingPage /> },
      { path: PATHS.settings, element: <SettingsPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export const router =
  import.meta.env.MODE === 'embed'
    ? createMemoryRouter(routes)
    : createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
