import {existsSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, '..')
const require = createRequire(import.meta.url)

const cjs = require(join(rootDir, 'dist/index.cjs'))
if (
  typeof cjs.Button !== 'function' ||
  typeof cjs.Dialog?.Root !== 'function' ||
  typeof cjs.Combobox !== 'function' ||
  typeof cjs.Command !== 'function'
) {
  throw new Error('CJS index entry is missing expected component exports')
}

const cjsAgent = require(join(rootDir, 'dist/agent.cjs'))
if (
  typeof cjsAgent.createAgent !== 'function' ||
  typeof cjsAgent.registerTools !== 'function' ||
  typeof cjsAgent.createHistory !== 'function' ||
  !Array.isArray(cjsAgent.agentTools)
) {
  throw new Error('CJS agent entry is missing expected exports')
}

const cjsBehaviors = require(join(rootDir, 'dist/behaviors.cjs'))
if (
  typeof cjsBehaviors.fuzzyScore !== 'function' ||
  typeof cjsBehaviors.useRovingFocus !== 'function' ||
  typeof cjsBehaviors.spatialMove !== 'function'
) {
  throw new Error('CJS behaviors entry is missing expected exports')
}

const cjsTesting = require(join(rootDir, 'dist/testing.cjs'))
if (
  typeof cjsTesting.checkPattern !== 'function' ||
  typeof cjsTesting.assertAgentReady !== 'function'
) {
  throw new Error('CJS testing entry is missing expected exports')
}

const esm = await import(join(rootDir, 'dist/index.js'))
if (
  typeof esm.Button !== 'function' ||
  typeof esm.Select?.Root !== 'function' ||
  typeof esm.Toaster !== 'function' ||
  typeof esm.Slider !== 'function'
) {
  throw new Error('ESM index entry is missing expected component exports')
}

const esmAgent = await import(join(rootDir, 'dist/agent.js'))
if (typeof esmAgent.createAgent !== 'function' || typeof esmAgent.registerTools !== 'function') {
  throw new Error('ESM agent entry is missing expected exports')
}

const esmBehaviors = await import(join(rootDir, 'dist/behaviors.js'))
if (typeof esmBehaviors.rankMatches !== 'function' || typeof esmBehaviors.announce !== 'function') {
  throw new Error('ESM behaviors entry is missing expected exports')
}

const esmTesting = await import(join(rootDir, 'dist/testing.js'))
if (typeof esmTesting.checkPattern !== 'function') {
  throw new Error('ESM testing entry is missing expected exports')
}

for (const file of [
  'dist/styles.css',
  'dist/tokens.css',
  'dist/themes.css',
  'dist/base.css',
  'dist/index.d.ts',
  'dist/agent.d.ts',
  'dist/behaviors.d.ts',
  'dist/testing.d.ts',
  'dist/registry/registry.json',
  'docs/llms.txt',
  'docs/agents.md',
  'docs/behaviors.md',
  'docs/testing.md',
  'skills.sh.json',
  'skills/superslate-ui/SKILL.md',
]) {
  const full = join(rootDir, file)
  if (!existsSync(full) || readFileSync(full, 'utf8').trim().length === 0) {
    throw new Error(`Missing or empty build artifact: ${file}`)
  }
}

const cliJson = JSON.parse(
  execFileSync(process.execPath, [join(rootDir, 'dist/cli.js'), 'list', '--json'], {encoding: 'utf8'}),
)
if (!Array.isArray(cliJson.items) || cliJson.items.length !== 35) {
  throw new Error(`CLI list --json expected 35 items, got ${cliJson.items?.length}`)
}

const infoOut = execFileSync(process.execPath, [join(rootDir, 'dist/cli.js'), 'info', 'command', '--json'], {
  encoding: 'utf8',
})
const info = JSON.parse(infoOut)
if (info.name !== 'command' || !info.agentActions?.includes('run')) {
  throw new Error(`CLI info command output invalid: ${infoOut}`)
}

console.log(
  'Smoke check passed: ESM & CJS entries (index, agent, behaviors, testing), CSS bundles, declarations, docs, skill, registry (35), and CLI verified.',
)
