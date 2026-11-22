import {resolve} from 'node:path'
import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'

export default defineConfig({
  base: '/ui/',
  plugins: [react()],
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
