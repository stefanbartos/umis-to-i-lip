import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative, so the build works in any folder (GitHub Pages serves it from /<repo name>/).
  base: './',
  plugins: [react()],
})
