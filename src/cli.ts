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
  agentActions?: string[]
  exports?: string[]
  notes?: string[]
  example?: string
  dependencies: string[]
  registryDependencies: string[]
  files: RegistryFile[]
}

interface RegistryIndex {
  name: string
  version: string
  homepage: string
  llmsTxt?: string
  items: Array<Omit<RegistryItem, 'files' | 'notes' | 'example'> & {url: string; docsUrl?: string}>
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
const AGENT_SHARED_KEYS = ['utils/agent-registry', 'agent/marks', 'agent/observe', 'agent/bridge', 'agent/history', 'agent/index']
const BEHAVIOR_SHARED_KEYS = ['behaviors/text', 'behaviors/focus', 'behaviors/layer', 'behaviors/announce', 'behaviors/index']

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
  let json = false
  let withAgent = false
  let withBehaviors = false
  const positionals: string[] = []

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]
    if (!arg) continue
    if (arg === '--yes' || arg === '--overwrite' || arg === '-y') {
      overwrite = true
    } else if (arg === '--all') {
      all = true
    } else if (arg === '--json') {
      json = true
    } else if (arg === '--with-agent') {
      withAgent = true
    } else if (arg === '--with-behaviors') {
      withBehaviors = true
    } else if (arg === '--dir' || arg === '-d') {
      dirOverride = args[++i]
    } else if (arg === '--cwd') {
      cwd = resolve(args[++i] ?? process.cwd())
    } else if (!arg.startsWith('-')) {
      positionals.push(arg)
    }
  }

  return {cwd, dirOverride, overwrite, all, json, withAgent, withBehaviors, positionals}
}

function runInit(args: string[]) {
  const {cwd, dirOverride, overwrite, withAgent, withBehaviors} = parseFlags(args)
  const registryDir = getBundledRegistryDir()
  const shared = readJson<Record<string, SharedRecord>>(join(registryDir, 'shared.json'))
  const config: UiConfig = {
    uiDir: dirOverride ?? DEFAULT_CONFIG.uiDir,
    overwrite,
  }

  const configPath = join(cwd, CONFIG_FILE)
  writeFileSync(configPath, JSON.stringify({uiDir: config.uiDir}, null, 2) + '\n')

  const baseDir = resolve(cwd, config.uiDir)
  const keys = [
    'styles/tokens',
    'styles/themes',
    'styles/base',
    'styles/index',
    'utils/cn',
    'utils/icons',
    'utils/slot',
    'utils/agent-registry',
    ...(withAgent ? AGENT_SHARED_KEYS : []),
    ...(withBehaviors ? BEHAVIOR_SHARED_KEYS : []),
  ]
  const uniqueKeys = [...new Set(keys)]
  const written: string[] = []
  const skipped: string[] = []

  for (const key of uniqueKeys) {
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

function runList(args: string[]) {
  const {json} = parseFlags(args)
  const registryDir = getBundledRegistryDir()
  const index = readJson<RegistryIndex>(join(registryDir, 'registry.json'))
  if (json) {
    console.log(JSON.stringify(index, null, 2))
    return
  }
  console.log(`${index.name} v${index.version}: ${index.items.length} components\n`)
  for (const item of index.items) {
    const tag = item.zag ? `[${item.zag}]` : item.category === 'interactive' ? '[behaviors]' : '[core]'
    console.log(`  ${item.name.padEnd(15)} ${tag.padEnd(24)} ${item.description}`)
  }
}

function runInfo(args: string[]) {
  const {json, positionals} = parseFlags(args)
  const name = positionals[0]
  if (!name) {
    console.error('Specify a component name, e.g. `npx @superslate/ui info dialog`.')
    process.exit(1)
  }
  const registryDir = getBundledRegistryDir()
  const itemPath = join(registryDir, `${name}.json`)
  if (!existsSync(itemPath)) {
    console.error(`Unknown component "${name}". Run \`superslate-ui list\` to see available components.`)
    process.exit(1)
  }
  const item = readJson<RegistryItem>(itemPath)
  if (json) {
    console.log(JSON.stringify({...item, files: item.files.map(f => f.path)}, null, 2))
    return
  }
  console.log(`${item.title} (${item.name})`)
  console.log(`  ${item.description}`)
  console.log(`  category:     ${item.category}`)
  console.log(`  machine:      ${item.zag ?? 'none'}`)
  console.log(`  exports:      ${(item.exports ?? []).join(', ') || 'none'}`)
  console.log(`  agentActions: ${(item.agentActions ?? []).join(', ') || 'none'}`)
  console.log(`  dependencies: ${item.dependencies.join(', ') || 'none'}`)
  console.log(`  files:        ${item.files.map(f => f.path).join(', ')}`)
  for (const note of item.notes ?? []) console.log(`  note:         ${note}`)
  if (item.example) console.log(`\n${item.example}`)
}

function runAdd(args: string[]) {
  const {cwd, dirOverride, overwrite, all, withAgent, withBehaviors, positionals} = parseFlags(args)
  const registryDir = getBundledRegistryDir()
  const index = readJson<RegistryIndex>(join(registryDir, 'registry.json'))
  const shared = readJson<Record<string, SharedRecord>>(join(registryDir, 'shared.json'))
  const config = loadConfig(cwd)
  const uiDir = dirOverride ?? config.uiDir
  const forceOverwrite = overwrite || config.overwrite
  const baseDir = resolve(cwd, uiDir)

  const requested = all ? index.items.map(i => i.name) : positionals
  if (requested.length === 0 && !withAgent && !withBehaviors) {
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
  if (withAgent) {
    for (const k of AGENT_SHARED_KEYS) resolvedShared.add(k)
  }
  if (withBehaviors) {
    for (const k of BEHAVIOR_SHARED_KEYS) resolvedShared.add(k)
  }
  const npmDeps = new Set<string>()

  while (componentQueue.length > 0) {
    const name = componentQueue.shift()!
    if (resolvedComponents.has(name)) continue
    resolvedComponents.add(name)

    const item = readJson<RegistryItem>(join(registryDir, `${name}.json`))
    for (const dep of item.dependencies) npmDeps.add(dep)
    for (const regDep of item.registryDependencies) {
      if (
        regDep.startsWith('utils/') ||
        regDep.startsWith('styles/') ||
        regDep.startsWith('agent/') ||
        regDep.startsWith('behaviors/')
      ) {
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
  console.log(`@superslate/ui: Agent-Ready Zag.js + CSS Modules UI CLI

Usage:
  npx @superslate/ui init [--dir src/components/ui] [--with-agent] [--with-behaviors] [--overwrite]
  npx @superslate/ui add <component...> [--all] [--with-agent] [--with-behaviors] [--dir path] [--overwrite]
  npx @superslate/ui list [--json]
  npx @superslate/ui info <component> [--json]
  npx @superslate/ui help

Docs, llms.txt & interactive studio:
  https://superslate.dev/ui/
  https://superslate.dev/ui/llms.txt`)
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
    runList(rest)
    break
  case 'info':
    runInfo(rest)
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
