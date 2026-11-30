import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import inertia from '@inertiajs/vite'
import { defineConfig } from 'vite'

const port = Number(process.env.VITE_PORT ?? 5173)

// Django serves the HTML page; Vite serves assets (dev) or builds them into
// dist/ with a manifest that django-vite reads (prod).
export default defineConfig({
  base: '/static/', // must match Django's STATIC_URL
  // inertia(): resolves pages from `pages: './pages'` in main.tsx. SSR is off for now.
  plugins: [inertia({ ssr: false }), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  // No index.html, so tell Vite where to scan for dependencies up front
  // (avoids a "new dependencies optimized, reloading" on first page load).
  optimizeDeps: {
    entries: ['src/main.tsx', 'src/pages/**/*.tsx'],
  },
  server: {
    port,
    strictPort: true,
    // Absolute origin so asset URLs work when the page is served from Django (:8000)
    origin: `http://localhost:${port}`,
  },
  build: {
    manifest: 'manifest.json',
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/main.tsx',
    },
  },
})
