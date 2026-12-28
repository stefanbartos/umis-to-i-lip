import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The lyrics are copyrighted, so the public site is built without them (WITHOUT_LYRICS=true).
// The songs stay in the list, with no text.
const withoutLyrics = {
  name: 'without-lyrics',
  enforce: 'pre',
  load(id) {
    if (id.includes('/src/songs/lyrics/')) return "export default ''"
  },
}

// https://vite.dev/config/
export default defineConfig({
  // Relative, so the build works in any folder (GitHub Pages serves it from /<repo name>/).
  base: './',
  plugins: [react(), process.env.WITHOUT_LYRICS === 'true' && withoutLyrics],
})
