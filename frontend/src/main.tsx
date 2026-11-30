import 'vite/modulepreload-polyfill'
import './index.css'

import { createInertiaApp, router } from '@inertiajs/react'

import { Toaster } from '@/components/ui/sonner'
import { showFlashToasts } from '@/lib/flash'

// Django messages arrive as flash data on any visit, including the first load.
// Registered before the app renders so the first-load event isn't missed; Sonner
// replays toasts created before <Toaster> mounts.
router.on('flash', (event) => showFlashToasts(event.detail.flash))

createInertiaApp({
  // Page components live in src/pages; Django renders them by name, e.g. render(request, "Home")
  pages: './pages',
  strictMode: true,
  // Mounted once, outside the page, so toasts survive page changes
  withApp: (app) => (
    <>
      {app}
      <Toaster position="top-right" richColors closeButton />
    </>
  ),
  // Django's CSRF names (Inertia defaults to Laravel's XSRF-TOKEN / X-XSRF-TOKEN)
  http: {
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
  },
})
