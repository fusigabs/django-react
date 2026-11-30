import 'vite/modulepreload-polyfill'
import './index.css'

import { createInertiaApp } from '@inertiajs/react'

createInertiaApp({
  // Page components live in src/pages; Django renders them by name, e.g. render(request, "Home")
  pages: './pages',
  strictMode: true,
  // Django's CSRF names (Inertia defaults to Laravel's XSRF-TOKEN / X-XSRF-TOKEN)
  http: {
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
  },
})
