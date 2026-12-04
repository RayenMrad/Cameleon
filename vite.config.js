import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En dev, /api est redirigé vers le backend (server/, port 4000 par défaut) : pas de CORS à configurer.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': process.env.API_TARGET || 'http://localhost:4000' } },
  build: { chunkSizeWarningLimit: 900 },
})
