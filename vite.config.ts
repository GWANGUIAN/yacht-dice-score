import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the project under /<repo>/
  base: '/yacht-dice-score/',
  plugins: [react()],
})
