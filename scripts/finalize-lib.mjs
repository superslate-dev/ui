import {copyFileSync, existsSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, '..')
const distDir = join(rootDir, 'dist')
const stylesDir = join(rootDir, 'src/styles')

const tokens = readFileSync(join(stylesDir, 'tokens.css'), 'utf8')
const base = readFileSync(join(stylesDir, 'base.css'), 'utf8')
const componentsPath = join(distDir, 'components.css')
const componentsCss = existsSync(componentsPath) ? readFileSync(componentsPath, 'utf8') : ''

writeFileSync(join(distDir, 'styles.css'), `${tokens}\n${base}\n${componentsCss}`)
copyFileSync(join(stylesDir, 'tokens.css'), join(distDir, 'tokens.css'))
copyFileSync(join(stylesDir, 'themes.css'), join(distDir, 'themes.css'))
copyFileSync(join(stylesDir, 'base.css'), join(distDir, 'base.css'))

if (existsSync(componentsPath)) {
  rmSync(componentsPath)
}

console.log('Finalized dist/styles.css, dist/tokens.css, dist/themes.css, and dist/base.css.')
