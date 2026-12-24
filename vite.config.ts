import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `--mode embed` builds a copy that runs from any folder or sandboxed frame:
// relative asset paths, and in-memory routing instead of the address bar.
export default defineConfig(({ mode }) => ({
  base: mode === 'embed' ? './' : '/',
  build: {
    outDir: mode === 'embed' ? 'dist-embed' : 'dist',
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] } },
    },
  },
  plugins: [react(), tailwindcss()],
}))
