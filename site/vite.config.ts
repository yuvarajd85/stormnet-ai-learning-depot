import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base + HashRouter: works under /<repo>/ on GitHub Pages and any custom domain.
// emptyOutDir false: docs/ also holds input/ and .nojekyll; the build script prunes docs/assets itself.
// Output goes to docs/ (Pages source: main branch, /docs folder) and is committed.
export default defineConfig({
  base: './',
  build: { outDir: '../docs', emptyOutDir: false },
  plugins: [react(), tailwindcss()],
})
