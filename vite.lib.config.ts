import {resolve} from 'node:path'
import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      generateScopedName: 'ss-[name]_[local]',
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, 'dist'),
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        agent: resolve(import.meta.dirname, 'src/agent.ts'),
        behaviors: resolve(import.meta.dirname, 'src/behaviors.ts'),
        testing: resolve(import.meta.dirname, 'src/testing.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => (format === 'es' ? `${entryName}.js` : `${entryName}.cjs`),
      cssFileName: 'components',
    },
    rolldownOptions: {
      output: {
        banner: "'use client';",
      },
      external: id =>
        id === 'react' ||
        id === 'react-dom' ||
        id.startsWith('react/') ||
        id.startsWith('react-dom/') ||
        id.startsWith('@zag-js/'),
    },
  },
})
