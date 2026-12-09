import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Tailwind v4 plugs into Vite directly, so there is no separate tailwind.config.js.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/UNIREG/',
})
