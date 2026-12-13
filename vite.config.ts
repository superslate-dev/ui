import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import react from '@vitejs/plugin-react'
import {defineConfig, type Plugin} from 'vite'
import {injectPrerenderedStudioHtml, type PrerenderRegistryData} from './studio/prerender.ts'

function prerenderStudioPlugin(): Plugin {
  return {
    name: 'superslate-ui-prerender-studio',
    transformIndexHtml(html) {
      const registry = JSON.parse(
        readFileSync(resolve(import.meta.dirname, 'studio/generated/registry.json'), 'utf8'),
      ) as PrerenderRegistryData
      const pkg = JSON.parse(
        readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8'),
      ) as {dependencies?: Record<string, string>}
      const zagVersion = pkg.dependencies?.['@zag-js/react'] ?? '1.49.0'
      return injectPrerenderedStudioHtml(html, registry, zagVersion)
    },
  }
}

export default defineConfig({
  base: '/ui/',
  plugins: [react(), prerenderStudioPlugin()],
  root: resolve(import.meta.dirname, 'studio'),
  publicDir: resolve(import.meta.dirname, 'studio/public'),
  css: {
    modules: {
      generateScopedName: 'ss-[name]_[local]',
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, 'dist-studio'),
    emptyOutDir: true,
  },
  server: {
    port: 5174,
  },
})
