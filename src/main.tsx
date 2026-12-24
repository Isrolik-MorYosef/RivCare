import '@fontsource/ibm-plex-sans-hebrew/hebrew-400.css'
import '@fontsource/ibm-plex-sans-hebrew/hebrew-500.css'
import '@fontsource/ibm-plex-sans-hebrew/hebrew-600.css'
import '@fontsource/ibm-plex-sans-hebrew/latin-400.css'
import '@fontsource/ibm-plex-sans-hebrew/latin-500.css'
import '@fontsource/ibm-plex-sans-hebrew/latin-600.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './app/router'
import { ToastProvider } from './components/ui/ToastProvider'
import { CareProvider } from './data/CareProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CareProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </CareProvider>
  </StrictMode>,
)
