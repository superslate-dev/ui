#!/usr/bin/env node
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

interface RegistryFile {
  path: string
  content: string
}

interface RegistryItem {
  name: string
  title: string
  category: string
  zag: string | null
  description: string
  dependencies: string[]
  registryDependencies: string[]
  files: RegistryFile[]
}

interface RegistryIndex {
  name: string
  version: string
  items: Array<Omit<RegistryItem, 'files'> & {url: string}>
}

interface SharedRecord {
  name: string
  path: string
  content: string
}

interface UiConfig {
  uiDir: string
  overwrite: boolean
}

const DEFAULT_CONFIG: UiConfig = {
  uiDir: 'src/components/ui',
  overwrite: false,
}

const CONFIG_FILE = 'superslate-ui.json'

function getBundledRegistryDir(): string {
  const here = dirname(fileURLToPath(import.meta.url))
  const candidates = [join(here, 'registry'), join(here, '../dist/registry')]
  for (const candidate of candidates) {
    if (existsSync(join(candidate, 'registry.json'))) return candidate
  }
  throw new Error('Bundled registry not found. Run `bun run build:registry` first.')
}

function readJson<T>(filePath: string): T {
  return JSON.parse(readFileSync(filePath, 'utf8')) as T
}

function loadConfig(cwd: string): UiConfig {
  const configPath = join(cwd, CONFIG_FILE)
  if (!existsSync(configPath)) return DEFAULT_CONFIG
  const parsed = readJson<Partial<UiConfig>>(configPath)
  return {
    uiDir: parsed.uiDir ?? DEFAULT_CONFIG.uiDir,
    overwrite: parsed.overwrite ?? DEFAULT_CONFIG.overwrite,
  }
}

function writeTargetFile(
  fullPath: string,
  content: string,
  overwrite: boolean,
): 'written' | 'skipped' {
  if (existsSync(fullPath) && !overwrite) return 'skipped'
  mkdirSync(dirname(fullPath), {recursive: true})
  writeFileSync(fullPath, content)
  return 'written'
}

function parseFlags(args: string[]) {
  let cwd = process.cwd()
  let dirOverride: string | undefined
  let overwrite = false
  let all = false
  const positionals: string[] = []

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]
    if (!arg) continue
    if (arg === '--yes' || arg === '--overwrite' || arg === '-y') {
      overwrite = true
    } else if (arg === '--all') {
      all = true
    } else if (arg === '--dir' || arg === '-d') {
      dirOverride = args[++i]
    } else if (arg === '--cwd') {
      cwd = resolve(args[++i] ?? process.cwd())
    } else if (!arg.startsWith('-')) {
      positionals.push(arg)
    }
  }

  return {cwd, dirOverride, overwrite, all, positionals}
}

function runInit(args: string[]) {
  const {cwd, dirOverride, overwrite} = parseFlags(args)
  const registryDir = getBundledRegistryDir()
  const shared = readJson<Record<string, SharedRecord>>(join(registryDir, 'shared.json'))
  const config: UiConfig = {
    uiDir: dirOverride ?? DEFAULT_CONFIG.uiDir,
    overwrite,
  }

  const configPath = join(cwd, CONFIG_FILE)
  writeFileSync(configPath, JSON.stringify({uiDir: config.uiDir}, null, 2) + '\n')

  const baseDir = resolve(cwd, config.uiDir)
  const keys = ['styles/tokens', 'styles/themes', 'styles/base', 'styles/index', 'utils/cn', 'utils/icons', 'utils/slot']
  const written: string[] = []
  const skipped: string[] = []

  for (const key of keys) {
    const entry = shared[key]
    if (!entry) continue
    const target = join(baseDir, entry.path)
    const status = writeTargetFile(target, entry.content, overwrite)
    const rel = join(config.uiDir, entry.path)
    if (status === 'written') written.push(rel)
    else skipped.push(rel)
  }

  console.log(`Initialized @superslate/ui in ${config.uiDir}`)
  console.log(`  config:  ${CONFIG_FILE}`)
  if (written.length > 0) console.log(`  wrote:   ${written.length} files`)
  if (skipped.length > 0) console.log(`  skipped: ${skipped.length} existing files (use --overwrite to replace)`)
  console.log(`\nImport ${config.uiDir}/styles/index.css in your app entry, then run:`)
  console.log('  npx @superslate/ui add button dialog select')
}

function runList() {
  const registryDir = getBundledRegistryDir()
  const index = readJson<RegistryIndex>(join(registryDir, 'registry.json'))
  console.log(`${index.name} v${index.version} — ${index.items.length} components\n`)
  for (const item of index.items) {
    const tag = item.zag ? `[${item.zag}]` : '[core]'
    console.log(`  ${item.name.padEnd(15)} ${tag.padEnd(22)} ${item.description}`)
  }
}

function runAdd(args: string[]) {
  const {cwd, dirOverride, overwrite, all, positionals} = parseFlags(args)
  const registryDir = getBundledRegistryDir()
  const index = readJson<RegistryIndex>(join(registryDir, 'registry.json'))
  const shared = readJson<Record<string, SharedRecord>>(join(registryDir, 'shared.json'))
  const config = loadConfig(cwd)
  const uiDir = dirOverride ?? config.uiDir
  const forceOverwrite = overwrite || config.overwrite
  const baseDir = resolve(cwd, uiDir)

  const requested = all ? index.items.map(i => i.name) : positionals
  if (requested.length === 0) {
    console.error('Specify at least one component name, or pass --all. Run `superslate-ui list` to see available components.')
    process.exit(1)
  }

  const available = new Set(index.items.map(i => i.name))
  for (const name of requested) {
    if (!available.has(name)) {
      console.error(`Unknown component "${name}". Run \`superslate-ui list\` to see available components.`)
      process.exit(1)
    }
  }

  const componentQueue = [...requested]
  const resolvedComponents = new Set<string>()
  const resolvedShared = new Set<string>(['styles/tokens', 'styles/base', 'styles/index'])
  const npmDeps = new Set<string>()

  while (componentQueue.length > 0) {
    const name = componentQueue.shift()!
    if (resolvedComponents.has(name)) continue
    resolvedComponents.add(name)

    const item = readJson<RegistryItem>(join(registryDir, `${name}.json`))
    for (const dep of item.dependencies) npmDeps.add(dep)
    for (const regDep of item.registryDependencies) {
      if (regDep.startsWith('utils/') || regDep.startsWith('styles/')) {
        resolvedShared.add(regDep)
      } else if (available.has(regDep) && !resolvedComponents.has(regDep)) {
        componentQueue.push(regDep)
      }
    }
  }

  const written: string[] = []
  const skipped: string[] = []

  for (const sharedKey of resolvedShared) {
    const entry = shared[sharedKey]
    if (!entry) continue
    const target = join(baseDir, entry.path)
    const status = writeTargetFile(target, entry.content, forceOverwrite)
    const rel = join(uiDir, entry.path)
    if (status === 'written') written.push(rel)
    else skipped.push(rel)
  }

  for (const name of resolvedComponents) {
    const item = readJson<RegistryItem>(join(registryDir, `${name}.json`))
    for (const file of item.files) {
      const target = join(baseDir, file.path)
      const status = writeTargetFile(target, file.content, forceOverwrite)
      const rel = join(uiDir, file.path)
      if (status === 'written') written.push(rel)
      else skipped.push(rel)
    }
  }

  console.log(`Added ${resolvedComponents.size} component(s) to ${uiDir}:`)
  for (const rel of written) console.log(`  + ${rel}`)
  if (skipped.length > 0) {
    console.log(`  (${skipped.length} existing file(s) kept; pass --overwrite to replace)`)
  }
  if (npmDeps.size > 0) {
    console.log('\nInstall required Zag.js packages:')
    console.log(`  npm install ${[...npmDeps].sort().join(' ')}`)
  }
}

function showHelp() {
  console.log(`@superslate/ui — Zag.js + CSS Modules UI CLI

Usage:
  npx @superslate/ui init [--dir src/components/ui] [--overwrite]
  npx @superslate/ui add <component...> [--all] [--dir path] [--overwrite]
  npx @superslate/ui list
  npx @superslate/ui help

Docs & interactive studio:
  https://superslate.dev/ui/`)
}

const [, , command = 'help', ...rest] = process.argv

switch (command) {
  case 'init':
    runInit(rest)
    break
  case 'add':
    runAdd(rest)
    break
  case 'list':
  case 'ls':
    runList()
    break
  case 'help':
  case '-h':
  case '--help':
    showHelp()
    break
  default:
    console.error(`Unknown command: ${command}`)
    showHelp()
    process.exit(1)
}
