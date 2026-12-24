import { copyFileSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { PATHS } from './src/app/paths.ts'

/**
 * GitHub Pages serves files only. A copy of index.html for each page lets it be
 * refreshed or opened directly, and 404.html shows the in-app "not found" screen.
 */
function staticPages(): Plugin {
  let outDir = ''
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir)
    },
    closeBundle() {
      const pages = Object.values(PATHS).filter((path) => path !== '/').map((path) => path.slice(1))
      for (const page of [...pages, '404']) {
        copyFileSync(join(outDir, 'index.html'), join(outDir, `${page}.html`))
      }
    },
  }
}

// `--mode embed` builds a copy that runs from any folder or sandboxed frame:
// relative asset paths, and in-memory routing instead of the address bar.
export default defineConfig(({ mode }) => {
  const embed = mode === 'embed'
  return {
    base: embed ? './' : (process.env.BASE_PATH ?? '/'),
    build: {
      outDir: embed ? 'dist-embed' : 'dist',
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] } },
      },
    },
    plugins: [react(), tailwindcss(), !embed && staticPages()],
  }
})
