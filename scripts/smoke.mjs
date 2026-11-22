import {existsSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, '..')
const require = createRequire(import.meta.url)

const cjs = require(join(rootDir, 'dist/index.cjs'))
if (typeof cjs.Button !== 'function' || typeof cjs.Dialog?.Root !== 'function') {
  throw new Error('CJS entry is missing expected component exports')
}

const esm = await import(join(rootDir, 'dist/index.js'))
if (typeof esm.Button !== 'function' || typeof esm.Select?.Root !== 'function' || typeof esm.Toaster !== 'function') {
  throw new Error('ESM entry is missing expected component exports')
}

for (const file of ['dist/styles.css', 'dist/tokens.css', 'dist/themes.css', 'dist/base.css', 'dist/index.d.ts', 'dist/registry/registry.json']) {
  const full = join(rootDir, file)
  if (!existsSync(full) || readFileSync(full, 'utf8').trim().length === 0) {
    throw new Error(`Missing or empty build artifact: ${file}`)
  }
}

const cliOut = execFileSync(process.execPath, [join(rootDir, 'dist/cli.js'), 'list'], {encoding: 'utf8'})
if (!cliOut.includes('accordion') || !cliOut.includes('dialog') || !cliOut.includes('toast')) {
  throw new Error(`CLI list output missing expected components: ${cliOut}`)
}

console.log('Smoke check passed: ESM, CJS, CSS bundles, declarations, registry, and CLI verified.')
