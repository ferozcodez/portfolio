import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, open: true },
  preview: { allowedHosts: true },
  // Three.js is lazy-loaded in its own chunk after the page text is on screen.
  build: { chunkSizeWarningLimit: 1100 }
})
