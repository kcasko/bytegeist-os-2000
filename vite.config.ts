import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // casko.dev serves this build next to static pages that already own /assets/.
  // Hashed bundles live under /app/ so the server can cache them as immutable.
  build: { assetsDir: 'app' },
})
