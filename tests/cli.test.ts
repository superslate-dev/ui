import {describe, expect, test} from 'bun:test'
import {execFileSync} from 'node:child_process'
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, '..')

describe('superslate-ui CLI and registry', () => {
  test('registry.json lists all 35 components and every file and doc resolves', () => {
    const registryPath = join(rootDir, 'dist/registry/registry.json')
    expect(existsSync(registryPath)).toBe(true)
    const index = JSON.parse(readFileSync(registryPath, 'utf8')) as {
      llmsTxt: string
      items: Array<{name: string; docsUrl: string; agentActions: string[]}>
    }
    expect(index.items.length).toBe(35)
    expect(index.llmsTxt).toContain('/ui/llms.txt')
    expect(existsSync(join(rootDir, 'docs/llms.txt'))).toBe(true)
    expect(existsSync(join(rootDir, 'docs/agents.md'))).toBe(true)
    expect(existsSync(join(rootDir, 'docs/behaviors.md'))).toBe(true)
    expect(existsSync(join(rootDir, 'docs/testing.md'))).toBe(true)
    expect(existsSync(join(rootDir, 'skills/superslate-ui/SKILL.md'))).toBe(true)

    for (const entry of index.items) {
      const itemPath = join(rootDir, `dist/registry/${entry.name}.json`)
      expect(existsSync(itemPath)).toBe(true)
      const item = JSON.parse(readFileSync(itemPath, 'utf8')) as {
        files: Array<{path: string; content: string}>
      }
      expect(item.files.filter(file => file.path.endsWith('.tsx')).length).toBe(1)
      expect(item.files.filter(file => file.path.endsWith('.module.css')).length).toBe(1)
      for (const file of item.files) {
        expect(file.content.length).toBeGreaterThan(20)
      }
      expect(existsSync(join(rootDir, `docs/components/${entry.name}.md`))).toBe(true)
    }
  })

  test('init and add copy source files, agent bridge, behaviors, and transitive deps', () => {
    const workDir = mkdtempSync(join(tmpdir(), 'superslate-ui-cli-'))
    try {
      const cliEntry = join(rootDir, 'src/cli.ts')
      const initOut = execFileSync(
        'bun',
        [cliEntry, 'init', '--cwd', workDir, '--dir', 'src/ui', '--with-agent', '--with-behaviors'],
        {encoding: 'utf8'},
      )
      expect(initOut).toContain('Initialized @superslate/ui in src/ui')
      expect(existsSync(join(workDir, 'superslate-ui.json'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/styles/tokens.css'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/utils/cn.ts'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/utils/agent-registry.ts'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/agent/bridge.ts'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/behaviors/text.ts'))).toBe(true)

      const addOut = execFileSync('bun', [cliEntry, 'add', 'select', 'dialog', 'command', '--cwd', workDir], {
        encoding: 'utf8',
      })
      expect(addOut).toContain('Added 4 component(s) to src/ui')
      expect(addOut).toContain('@zag-js/dialog@')
      expect(addOut).toContain('@zag-js/select@')
      expect(existsSync(join(workDir, 'src/ui/components/select/Select.tsx'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/components/field/Field.tsx'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/components/dialog/Dialog.tsx'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/components/dialog/index.ts'))).toBe(true)
      expect(existsSync(join(workDir, 'src/ui/components/command/Command.tsx'))).toBe(true)

      const listJson = JSON.parse(
        execFileSync('bun', [cliEntry, 'list', '--json'], {encoding: 'utf8'}),
      ) as {items: Array<{name: string}>}
      expect(listJson.items.length).toBe(35)

      const infoJson = JSON.parse(
        execFileSync('bun', [cliEntry, 'info', 'combobox', '--json'], {encoding: 'utf8'}),
      ) as {name: string; zag: string; agentActions: string[]}
      expect(infoJson.name).toBe('combobox')
      expect(infoJson.zag).toBe('@zag-js/combobox')
      expect(infoJson.agentActions).toContain('setValue')
    } finally {
      rmSync(workDir, {recursive: true, force: true})
    }
  })
})
