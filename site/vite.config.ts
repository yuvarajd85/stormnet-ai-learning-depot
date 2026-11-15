import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base + HashRouter: works under /<repo>/ on GitHub Pages and any custom domain.
// Output goes to docs/ (Pages source: main branch, /docs folder) and is committed.
export default defineConfig({
  base: './',
  build: { outDir: '../docs', emptyOutDir: true },
  plugins: [react(), tailwindcss()],
})
