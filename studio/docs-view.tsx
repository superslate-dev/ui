import * as React from 'react'
import {Badge, Button} from '../src/index'

export interface DocsRegistryItem {
  name: string
  title: string
  category: string
  zag: string | null
  description: string
  agentActions?: string[]
  exports?: string[]
  dependencies: string[]
  files: Array<{path: string; content: string}>
}

interface DocSectionBlock {
  id: string
  heading?: string
  paragraphs?: string[]
  bullets?: Array<{label: string; text: string}>
  code?: {title?: string; lang?: string; content: string}
  table?: {headers: string[]; rows: string[][]}
  callout?: {title: string; body: string}
}

interface DocPage {
  slug: string
  group: 'Get Started' | 'Agents & WebMCP' | 'Behaviors' | 'Testing' | 'Reference'
  title: string
  summary: string
  rawDocUrl?: string
  blocks: DocSectionBlock[]
}

const DOC_GROUPS: DocPage['group'][] = [
  'Get Started',
  'Agents & WebMCP',
  'Behaviors',
  'Testing',
  'Reference',
]

function buildStaticDocs(version: string, items: DocsRegistryItem[]): DocPage[] {
  const interactiveCount = items.filter(i => i.category === 'interactive').length
  const coreCount = items.filter(i => i.category === 'core').length

  return [
    {
      slug: 'introduction',
      group: 'Get Started',
      title: 'Introduction',
      summary:
        'Accessible React 19 UI primitives, composable headless behaviors, and a built-in runtime Agent Bridge + WebMCP adapter, authored in plain CSS Modules and OKLCH tokens.',
      rawDocUrl: '/ui/llms.txt',
      blocks: [
        {
          id: 'what-superslate-ui-gives-you',
          heading: 'What @superslate/ui gives you',
          paragraphs: [
            `@superslate/ui (v${version}) combines ${items.length} styled React 19 primitives (${interactiveCount} interactive + ${coreCount} core) with zero-dependency headless behaviors and a runtime Agent Bridge so AI agents can both build and operate your interface.`,
            'There is no Tailwind dependency and no runtime CSS-in-JS. Every component uses scoped CSS Modules backed by semantic OKLCH CSS custom properties, and ships both as a versioned npm package and as uncompiled code copied with the CLI.',
          ],
          bullets: [
            {
              label: 'Styled Zag.js primitives',
              text: '21 Zag.js 1.49 state-machine components, 1 behavior-composed Command palette, and 14 core form/presentation primitives.',
            },
            {
              label: 'Runtime Agent Bridge + WebMCP',
              text: 'Import @superslate/ui/agent to inspect mounted controls with snapshot(), search with query(), and run multi-step workflows with act().',
            },
            {
              label: 'Composable headless behaviors',
              text: 'Import @superslate/ui/behaviors for fuzzy ranking, roving focus, 2D spatial grids, focus recovery, dismissable layers, hotkeys, and ARIA announcements.',
            },
            {
              label: 'Built-in WAI-ARIA & agent testing',
              text: 'Import @superslate/ui/testing to audit 14 WAI-ARIA patterns and prove every control is named and safe for agents.',
            },
          ],
        },
        {
          id: 'package-entry-points',
          heading: 'Package entry points',
          table: {
            headers: ['Import path', 'Purpose'],
            rows: [
              ['@superslate/ui', 'All 36 React 19 components, cn(), useAgentControl(), and types'],
              ['@superslate/ui/styles.css', 'Tokens, base animations, and component styles'],
              ['@superslate/ui/themes.css', 'Optional cobalt and stone OKLCH theme presets'],
              ['@superslate/ui/agent', 'createAgent, agentTools, registerTools (WebMCP), observe, createHistory'],
              ['@superslate/ui/behaviors', 'fuzzyScore, rankMatches, useRovingFocus, spatialMove, useHotkeys, announce'],
              ['@superslate/ui/testing', 'checkPattern, assertAgentReady, pressKey, resetAgentRegistry'],
              ['@superslate/ui/llms.txt', 'Version-pinned Markdown index shipped inside node_modules'],
            ],
          },
        },
      ],
    },
    {
      slug: 'installation',
      group: 'Get Started',
      title: 'Installation',
      summary: 'Install as an npm dependency, copy editable code into your repo with the CLI, and give coding agents the official skill.',
      rawDocUrl: '/ui/llms.txt',
      blocks: [
        {
          id: 'option-1-npm-package',
          heading: 'Option 1: npm package',
          paragraphs: [
            'Install @superslate/ui once and import the stylesheet at your application entry.',
          ],
          code: {
            title: 'Terminal',
            content: 'npm install @superslate/ui',
          },
        },
        {
          id: 'src-main-tsx-import',
          code: {
            title: 'src/main.tsx',
            content: `import '@superslate/ui/styles.css'
import '@superslate/ui/themes.css' // optional cobalt / stone presets
import {Button, Dialog} from '@superslate/ui'`,
          },
        },
        {
          id: 'option-2-copy-source-via-cli',
          heading: 'Option 2: Copy the code with the CLI',
          paragraphs: [
            'Own every .tsx and .module.css file directly in your repository. Pass --with-agent and --with-behaviors to also copy the runtime Agent Bridge and behavior hooks.',
          ],
          code: {
            title: 'Terminal',
            content: `npx @superslate/ui init --with-agent --with-behaviors
npx @superslate/ui add button field input select combobox dialog tabs switch`,
          },
        },
        {
          id: 'option-3-add-the-coding-agent-skill',
          heading: 'Option 3: Add the coding agent skill',
          paragraphs: [
            'Give Claude Code, Cursor, Codex, or Antigravity the version-aware workflow skill and reference guides. Local Markdown docs also ship inside node_modules/@superslate/ui/docs/.',
          ],
          code: {
            title: 'Terminal',
            content: 'npx skills add superslate-dev/ui --skill superslate-ui',
          },
        },
      ],
    },
    {
      slug: 'styling-and-tokens',
      group: 'Get Started',
      title: 'Styling & OKLCH Tokens',
      summary: 'Zero-Tailwind CSS Modules powered by semantic OKLCH variables, light/dark modes, and built-in theme presets.',
      blocks: [
        {
          id: 'modes-theme-presets',
          heading: 'Modes & theme presets',
          paragraphs: [
            'Neutral light and dark OKLCH tokens ship in @superslate/ui/styles.css. Toggle dark mode with class="dark" or data-ui-mode="dark" on <html>. Import @superslate/ui/themes.css to switch presets with data-ui-theme.',
          ],
          code: {
            title: 'index.html',
            content: `<html lang="en" data-ui-mode="dark" data-ui-theme="cobalt">`,
          },
        },
        {
          id: 'stable-styling-hooks',
          heading: 'Stable styling hooks',
          paragraphs: [
            'Every component renders a predictable data-ss-ui="<name>" attribute alongside Zag.js state attributes (data-state, data-highlighted, data-disabled, data-invalid, data-variant, data-size). Target those attributes or override CSS variables rather than coupling to hashed class names.',
          ],
          code: {
            title: 'custom.css',
            content: `:root {
  --radius: 0.5rem;
  --primary: oklch(0.56 0.19 258);
  --primary-foreground: oklch(0.985 0 0);
}`,
          },
        },
      ],
    },
    {
      slug: 'agents-overview',
      group: 'Agents & WebMCP',
      title: 'Built for Agents',
      summary: 'Let AI agents read live component state and execute multi-step tasks through component APIs instead of screenshots or click loops.',
      rawDocUrl: '/ui/docs/agents.md',
      blocks: [
        {
          id: 'how-the-agent-bridge-works',
          heading: 'How the Agent Bridge works',
          paragraphs: [
            'Every interactive and form primitive in @superslate/ui registers with an in-memory global registry on mount (with zero extra re-renders when no bridge is active). Calling createAgent() exposes three structured operations: snapshot(), query(), and act().',
            'Instead of taking screenshots, guessing coordinates, and running 15+ click-type-wait turns, an agent reads semantic component entries and sends a single multi-step act() payload.',
          ],
          code: {
            title: 'src/agent.ts',
            content: `import {createAgent, agentTools} from '@superslate/ui/agent'

export const agent = createAgent({
  allow: step => !step.confirm || window.confirm(step.confirm),
})

// Inspect mounted controls:
const controls = agent.snapshot()

// Execute a full workflow in one call:
const result = await agent.act({
  steps: [
    {ref: 'Project name', action: 'setValue', args: ['Atlas']},
    {ref: 'Primary region', action: 'setValue', args: ['EU Central (Frankfurt)']},
    {ref: 'Weekly digest', action: 'setChecked', args: [true]},
    {ref: 'Invoice email', action: 'setValue', args: ['finance@atlas.dev']},
    {ref: 'Project name', action: 'expect', args: ['Atlas']},
    {ref: 'Save settings', action: 'press'},
  ],
})`,
          },
        },
        {
          id: 'how-act-resolves-targets',
          heading: 'How act() resolves targets',
          bullets: [
            {label: 'By ref ID', text: 'Exact stable ref returned by snapshot(), e.g. "c4".'},
            {label: 'By accessible label', text: 'From Field.Label, label prop, Dialog.Title, or aria-label, e.g. "Primary region".'},
            {label: 'By section path', text: 'Disambiguate duplicate names with "Section > Label", e.g. "Billing > Auto renew".'},
            {label: 'By row text', text: 'Add data-agent-row on repeating rows so {ref: "Maya Lin", action: "press", args: ["Remove member"]} targets her menu.'},
            {label: 'Automatic reveal', text: 'Closed Tabs, Accordions, Collapsibles, and Dialogs are opened to reach a control, and put back if nothing matches.'},
            {label: 'Pre-save guards', text: 'Use {ref: "...", action: "expect", args: ["Atlas"]} to assert state before pressing Save; execution stops at the first failed step.'},
            {label: 'Slow work', text: 'act() waits while a pressed Button has isLoading. For anything slower, add {ref: "toast", action: "waitFor", args: ["Saved"]}.'},
            {label: 'Honest results', text: 'A press that produces field errors returns ok: false. The result also lists invalid fields, the alerts and toasts that appeared, and controls still pending.'},
          ],
        },
        {
          id: 'paginating-large-lists-reading-closed-tabs',
          heading: 'Paginating large lists & reading closed tabs',
          paragraphs: [
            'Lists with more than 10 options omit inline items from snapshot() and report more: <count>. Agents inspect them on demand with query({within, from}), 50 items at a time, or scan closed tabs/accordions with query({closed: true}), which restores them afterwards.',
          ],
          code: {
            title: 'query() examples',
            content: `const page1 = await agent.query({within: 'Country', from: 0})
const hiddenSwitches = await agent.query({closed: true, kind: 'switch'})
const matches = await agent.query({text: 'billing'})`,
          },
        },
      ],
    },
    {
      slug: 'agents-safety',
      group: 'Agents & WebMCP',
      title: 'Safety Marks & Provenance',
      summary: 'Gate destructive actions, redact secrets, hide private subtrees, and cancel or undo agent-originated edits.',
      rawDocUrl: '/ui/docs/agents.md',
      blocks: [
        {
          id: 'three-dom-safety-attributes',
          heading: 'Three DOM safety attributes',
          paragraphs: [
            'Place these attributes on any control or enclosing section. They change no visuals or ARIA for human users. Only the Agent Bridge reads them.',
          ],
          table: {
            headers: ['Attribute', 'Effect'],
            rows: [
              [
                'data-agent-confirm="<warning>"',
                'Refuses the step unless createAgent({allow}) returns true (or Promise<true>). Without it, act() fails with "Needs a person" and closes any dialog or menu it opened.',
              ],
              [
                'data-agent-hidden',
                'Completely hides the element and its subtree from snapshot(), query(), and act().',
              ],
              [
                'data-agent-secret',
                'Redacts value as "[redacted]" in snapshot(), observe(), and createHistory(). Automatic on <Input type="password"> and <PinInput otp>.',
              ],
            ],
          },
        },
        {
          id: 'change-provenance-cancellation',
          heading: 'Change provenance & cancellation',
          paragraphs: [
            'Every @superslate/ui change callback passes a trailing details argument with {source: "user" | "agent" | "programmatic", cancel: () => void}. Calling details.cancel() refuses the change and marks the act() step as failed.',
          ],
          code: {
            title: 'Refusing an agent edit',
            content: `<Switch
  label="Strict 2FA"
  checked={strict2fa}
  onCheckedChange={(next, details) => {
    if (details.source === 'agent' && orgLocked) {
      details.cancel()
      return
    }
    setStrict2fa(next)
  }}
/>`,
          },
        },
        {
          id: 'observe-agent-only-undo',
          heading: 'Observe & Agent-Only Undo',
          paragraphs: [
            'Track user and agent edits with observe() and createHistory(agent). Call history.undoSource("agent") to revert only what the agent changed while preserving human edits and skipping redacted secrets.',
          ],
          code: {
            title: 'src/history.ts',
            content: `import {createAgent, createHistory, observe} from '@superslate/ui/agent'

const agent = createAgent()
const history = createHistory(agent)

const stop = observe(change => {
  console.log(change.source, change.label, change.previous, '->', change.value)
})

// Revert everything the agent touched:
const {reverted, skipped} = await history.undoSource('agent')`,
          },
        },
      ],
    },
    {
      slug: 'agents-webmcp',
      group: 'Agents & WebMCP',
      title: 'WebMCP & Custom Controls',
      summary: 'Register act/query/snapshot tools with WebMCP browsers and connect custom components via useAgentControl.',
      rawDocUrl: '/ui/docs/agents.md',
      blocks: [
        {
          id: 'connect-a-webmcp-browser',
          heading: 'Connect a WebMCP browser',
          paragraphs: [
            'registerTools(agent) registers act, query, and snapshot on document.modelContext.registerTool with readOnlyHint, untrustedContentHint, and consequentialHint annotations. In browsers without WebMCP, it is a safe no-op. Approval stays with createAgent({allow}); an allow passed to registerTools can only refuse more.',
          ],
          code: {
            title: 'src/webmcp.ts',
            content: `import {createAgent, registerTools} from '@superslate/ui/agent'

const agent = createAgent({
  allow: step => !step.confirm || window.confirm(step.confirm),
})

const unregister = registerTools(agent)

// Call unregister() on cleanup (aborts registered WebMCP tools).`,
          },
        },
        {
          id: 'connect-your-own-llm-backend',
          heading: 'Connect your own LLM backend',
          paragraphs: [
            'Pass agentTools (or agent.tools) straight into Vercel AI SDK, OpenAI, Anthropic, or MCP tool schemas, and route tool calls to agent.act, agent.query, and agent.snapshot in the browser.',
          ],
        },
        {
          id: 'register-custom-widgets-with-useagentcontrol',
          heading: 'Register custom widgets with useAgentControl',
          paragraphs: [
            'Any bespoke widget you build, such as a star rating, kanban column, color picker, or timeline scrubber, joins the exact same snapshot(), act(), history, and WebMCP bridge with one hook.',
          ],
          code: {
            title: 'src/StarRating.tsx',
            content: `import * as React from 'react'
import {useAgentControl} from '@superslate/ui/agent'
import {useRovingFocus} from '@superslate/ui/behaviors'

export function StarRating({label = 'Rating'}: {label?: string}) {
  const [value, setValue] = React.useState(3)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const roving = useRovingFocus({count: 5, activeIndex: value - 1, onActiveIndexChange: i => setValue(i + 1)})

  const agent = useAgentControl({
    component: 'rating',
    elementRef: rootRef,
    getLabel: () => label,
    getState: () => ({value, min: 1, max: 5}),
    actions: {
      setValue: next => {
        const n = Number(next)
        if (!Number.isInteger(n) || n < 1 || n > 5) return false
        const prev = value
        setValue(n)
        agent.emit('value', n, prev, 'rating-change')
        return true
      },
    },
  })

  return (
    <div ref={rootRef} role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star, idx) => (
        <button key={star} type="button" role="radio" aria-checked={value === star} onClick={() => setValue(star)} {...roving.getItemProps(idx)}>
          {star} ★
        </button>
      ))}
    </div>
  )
}`,
          },
        },
      ],
    },
    {
      slug: 'behaviors',
      group: 'Behaviors',
      title: 'Composable Behaviors',
      summary: 'Zero-dependency interaction building blocks in @superslate/ui/behaviors for authoring bespoke accessible widgets.',
      rawDocUrl: '/ui/docs/behaviors.md',
      blocks: [
        {
          id: 'why-headless-behaviors',
          heading: 'Why headless behaviors?',
          paragraphs: [
            'Standard component libraries cover dialogs, selects, and tabs, but real products also need icon pickers, spatial grids, command palettes, and custom toolbars. @superslate/ui/behaviors gives both humans and coding agents tested primitives so bespoke UI keeps proper keyboard, focus, RTL, and screen-reader semantics.',
          ],
          table: {
            headers: ['Export', 'Behavior'],
            rows: [
              ['fuzzyScore / rankMatches', 'Diacritic-insensitive fuzzy scoring with match highlight ranges and multi-field keyword ranking'],
              ['useTypeahead', 'Prefix typeahead character buffer with timeout reset and disabled-item skipping'],
              ['useRovingFocus', 'Single Tab-stop roving tabIndex with Arrow/Home/End keys and automatic RTL support'],
              ['spatialMove', '2D layout-aware nearest-neighbor navigation for responsive icon pickers and grids'],
              ['useFocusRecovery', 'Restores focus to a fallback element when the focused item unmounts from the DOM'],
              ['useDismissableLayer', 'Stacked Escape and outside-pointer dismissal (only the topmost layer dismisses)'],
              ['useHotkeys / formatShortcut', 'Platform-aware keyboard shortcuts ($mod+k -> ⌘K / Ctrl+K), ignoring editable inputs by default'],
              ['announce', 'Singleton ARIA live-region announcer (polite or assertive) hidden from agent snapshots'],
            ],
          },
        },
        {
          id: 'example-spatial-grid-fuzzy-search',
          heading: 'Example: Spatial grid + fuzzy search',
          code: {
            title: 'IconPicker.tsx',
            content: `import {announce, rankMatches, spatialMove, useFocusRecovery} from '@superslate/ui/behaviors'

const results = rankMatches(icons, query, icon => [icon.name, ...icon.keywords])
announce(\`\${results.length} icons match "\${query}"\`, 'polite')

// Move focus by 2D layout coordinates when ArrowDown / ArrowRight is pressed:
const nextIndex = spatialMove(cellRects, activeIndex, 'down')`,
          },
        },
      ],
    },
    {
      slug: 'testing',
      group: 'Testing',
      title: 'Testing Kit',
      summary: 'Verify WAI-ARIA patterns and prove every screen is agent-ready with @superslate/ui/testing.',
      rawDocUrl: '/ui/docs/testing.md',
      blocks: [
        {
          id: 'prove-agent-readiness-on-every-screen',
          heading: 'Prove agent-readiness on every screen',
          paragraphs: [
            'assertAgentReady() inspects agent.snapshot() and verifies that every mounted interactive control has an accessible name, required controls are present, data-agent-hidden regions did not leak, and data-agent-confirm marks are attached.',
          ],
          code: {
            title: 'settings.test.tsx',
            content: `import {createAgent} from '@superslate/ui/agent'
import {assertAgentReady, checkPattern, resetAgentRegistry} from '@superslate/ui/testing'

afterEach(() => resetAgentRegistry())

test('settings screen is accessible and agent-ready', async () => {
  const agent = createAgent({allow: step => !step.confirm})
  // mount <SettingsScreen /> in happy-dom / jsdom...

  checkPattern(container, 'tabs')
  assertAgentReady(agent, {
    requiredLabels: ['Project name', 'Primary region', 'Save settings'],
    forbiddenLabels: ['Internal debug reset'],
  })

  const res = await agent.act({
    steps: [
      {ref: 'Project name', action: 'setValue', args: ['Atlas']},
      {ref: 'Primary region', action: 'setValue', args: ['EU Central (Frankfurt)']},
      {ref: 'Save settings', action: 'press'},
    ],
  })
  expect(res.ok, res.error?.message).toBe(true)
})`,
          },
        },
        {
          id: 'supported-wai-aria-patterns-in-checkpattern',
          heading: 'Supported WAI-ARIA patterns in checkPattern()',
          paragraphs: [
            'checkPattern(root, pattern) validates roles, accessible names, required ARIA state attributes, roving tabindex, and aria-controls / aria-labelledby ID references in one call.',
          ],
          callout: {
            title: '14 verified patterns',
            body: 'tabs, dialog, alertdialog, accordion, disclosure, menu, listbox, combobox, command, checkbox, switch, radio-group, slider, progress.',
          },
        },
      ],
    },
    {
      slug: 'cli-and-registry',
      group: 'Reference',
      title: 'CLI & Machine Registry',
      summary: 'Inspect, copy, and automate component installation from terminals and coding agents.',
      rawDocUrl: '/ui/r/registry.json',
      blocks: [
        {
          id: 'cli-commands',
          heading: 'CLI commands',
          code: {
            title: 'Terminal',
            content: `# Initialize tokens, utilities, and optional agent bridge / behaviors
npx @superslate/ui init [--dir src/components/ui] [--with-agent] [--with-behaviors] [--overwrite]

# Add components (resolves transitive component & shared dependencies automatically)
npx @superslate/ui add button dialog select combobox command [--all] [--with-agent] [--with-behaviors]

# Machine-readable discovery for agents
npx @superslate/ui list --json
npx @superslate/ui info combobox --json`,
          },
        },
        {
          id: 'static-endpoints',
          heading: 'Static endpoints',
          table: {
            headers: ['Endpoint', 'Description'],
            rows: [
              ['https://superslate.dev/ui/llms.txt', 'Master Markdown index for LLMs and coding agents'],
              ['https://superslate.dev/ui/docs/agents.md', 'Full Agent Bridge, WebMCP, safety marks, and history docs'],
              ['https://superslate.dev/ui/docs/behaviors.md', 'Composable headless behaviors documentation'],
              ['https://superslate.dev/ui/docs/testing.md', 'WAI-ARIA and agent-readiness testing guide'],
              ['https://superslate.dev/ui/docs/components/<name>.md', 'Per-component Markdown spec with props and agent actions'],
              ['https://superslate.dev/ui/r/registry.json', 'Machine-readable registry index (36 primitives + shared files)'],
              ['https://superslate.dev/ui/r/<name>.json', 'Full TSX + CSS Module payload for a single component'],
            ],
          },
        },
      ],
    },
    {
      slug: 'components-reference',
      group: 'Reference',
      title: `Components Matrix (${items.length})`,
      summary: 'Every primitive in @superslate/ui with its state machine, supported agent bridge actions, and quick links to live previews.',
      rawDocUrl: '/ui/llms.txt',
      blocks: [],
    },
  ]
}

function pageToMarkdown(page: DocPage, items: DocsRegistryItem[]): string {
  const lines: string[] = [`# ${page.title}`, '', page.summary, '']
  if (page.slug === 'components-reference') {
    lines.push('| Component | Machine | Agent actions | Description |')
    lines.push('| --- | --- | --- | --- |')
    for (const item of items) {
      lines.push(
        `| \`${item.name}\` | ${item.zag ?? (item.category === 'interactive' ? 'behaviors' : 'core')} | ${(item.agentActions ?? []).join(', ') || 'None'} | ${item.description} |`,
      )
    }
    return lines.join('\n')
  }
  for (const block of page.blocks) {
    if (block.heading) lines.push(`## ${block.heading}`, '')
    if (block.paragraphs) {
      for (const p of block.paragraphs) lines.push(p, '')
    }
    if (block.bullets) {
      for (const b of block.bullets) lines.push(`- **${b.label}:** ${b.text}`)
      lines.push('')
    }
    if (block.table) {
      lines.push(`| ${block.table.headers.join(' | ')} |`)
      lines.push(`| ${block.table.headers.map(() => '---').join(' | ')} |`)
      for (const row of block.table.rows) lines.push(`| ${row.join(' | ')} |`)
      lines.push('')
    }
    if (block.callout) {
      lines.push(`> **${block.callout.title}:** ${block.callout.body}`, '')
    }
    if (block.code) {
      lines.push('```ts', block.code.content, '```', '')
    }
  }
  return lines.join('\n')
}

export function DocsView({
  version,
  items,
  activeSlug,
  onSelectSlug,
  onOpenComponent,
  onOpenAgentPlayground,
}: {
  version: string
  items: DocsRegistryItem[]
  activeSlug: string
  onSelectSlug: (slug: string) => void
  onOpenComponent: (name: string) => void
  onOpenAgentPlayground: () => void
}) {
  const [search, setSearch] = React.useState('')
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const pages = React.useMemo(() => buildStaticDocs(version, items), [version, items])

  const activePage = pages.find(p => p.slug === activeSlug) ?? pages[0]!
  const activeIdx = pages.findIndex(p => p.slug === activePage.slug)
  const prevPage = activeIdx > 0 ? pages[activeIdx - 1] : null
  const nextPage = activeIdx >= 0 && activeIdx < pages.length - 1 ? pages[activeIdx + 1] : null

  const filteredPages = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return pages
    return pages.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.group.toLowerCase().includes(q) ||
        p.blocks.some(
          b =>
            b.heading?.toLowerCase().includes(q) ||
            b.paragraphs?.some(text => text.toLowerCase().includes(q)),
        ),
    )
  }, [pages, search])

  const copyText = (id: string, text: string) => {
    void navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(curr => (curr === id ? null : curr)), 1600)
  }

  return (
    <div className="studio-workbench">
      <aside className="studio-panel studio-sidebar" aria-label="Documentation navigation">
        <div className="studio-panel-head">
          <span>DOCS · v{version}</span>
          <span>{pages.length} pages</span>
        </div>
        <div className="studio-search-wrap">
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search docs…"
            aria-label="Search documentation"
            className="studio-search"
          />
        </div>
        {DOC_GROUPS.map(group => {
          const groupPages = filteredPages.filter(p => p.group === group)
          if (groupPages.length === 0) return null
          return (
            <div key={group} className="studio-list-group">
              <div className="studio-group-title">{group.toUpperCase()}</div>
              {groupPages.map(page => (
                <button
                  key={page.slug}
                  type="button"
                  className={`studio-comp-btn ${page.slug === activePage.slug ? 'active' : ''}`}
                  onClick={() => onSelectSlug(page.slug)}
                >
                  <span>{page.title}</span>
                </button>
              ))}
            </div>
          )
        })}
      </aside>

      <article className="studio-main-col studio-doc-article">
        <div className="studio-comp-header">
          <div style={{display: 'grid', gap: 6, maxWidth: '68ch'}}>
            <span className="studio-spec">{activePage.group.toUpperCase()}</span>
            <h2 className="studio-comp-title" style={{fontSize: '1.625rem'}}>
              {activePage.title}
            </h2>
            <p className="studio-comp-desc" style={{margin: 0}}>
              {activePage.summary}
            </p>
          </div>
          <div className="studio-pill-meta">
            <button
              type="button"
              className={`studio-copy-btn ${copiedId === 'copy-md' ? 'copied' : ''}`}
              onClick={() => copyText('copy-md', pageToMarkdown(activePage, items))}
            >
              {copiedId === 'copy-md' ? 'Copied Markdown' : 'Copy Markdown'}
            </button>
            {activePage.rawDocUrl && (
              <a
                className="studio-chip"
                href={activePage.rawDocUrl}
                target="_blank"
                rel="noopener"
              >
                Raw .md ↗
              </a>
            )}
          </div>
        </div>

        {activePage.slug === 'agents-overview' && (
          <div className="studio-doc-callout" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap'}}>
            <div>
              <strong>Try it live in the browser</strong>
              <div style={{fontSize: '0.84rem', color: 'var(--ss-ink-3)', marginTop: 2}}>
                Run a 10-step <code>act()</code> call, trigger <code>data-agent-confirm</code>, and test <code>undoSource(&apos;agent&apos;)</code> in the Agent Bridge Playground.
              </div>
            </div>
            <Button size="sm" onClick={onOpenAgentPlayground}>
              Open Agent Bridge →
            </Button>
          </div>
        )}

        {activePage.slug === 'components-reference' ? (
          <section className="studio-panel">
            <div className="studio-panel-head">
              <span>ALL {items.length} PRIMITIVES</span>
              <span>CLICK ANY COMPONENT TO OPEN LIVE PREVIEW</span>
            </div>
            <div className="studio-doc-table-wrap">
              <table className="studio-doc-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Engine</th>
                    <th>Agent actions</th>
                    <th>Specs</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.name}>
                      <td>
                        <button
                          type="button"
                          className="studio-doc-link-btn"
                          onClick={() => onOpenComponent(item.name)}
                        >
                          {item.title}
                        </button>
                        <div style={{fontSize: '0.78rem', color: 'var(--ss-muted)', marginTop: 2}}>
                          {item.description}
                        </div>
                      </td>
                      <td>
                        <Badge variant="outline" size="sm">
                          {item.zag ?? (item.category === 'interactive' ? 'behaviors' : 'core')}
                        </Badge>
                      </td>
                      <td style={{fontFamily: 'var(--ss-font-mono)', fontSize: '0.75rem', color: 'var(--ss-ink-2)'}}>
                        {(item.agentActions ?? []).length > 0
                          ? item.agentActions!.join(', ')
                          : 'None'}
                      </td>
                      <td>
                        <div style={{display: 'flex', gap: 6}}>
                          <a className="studio-chip" href={`/ui/docs/components/${item.name}.md`} target="_blank" rel="noopener">
                            .md
                          </a>
                          <a className="studio-chip" href={`/ui/r/${item.name}.json`} target="_blank" rel="noopener">
                            .json
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <div className="studio-doc-sections">
            {activePage.blocks.map(block => (
              <section key={block.id} className="studio-doc-section">
                {block.heading && <h3 className="studio-doc-h3">{block.heading}</h3>}
                {block.paragraphs?.map((p, pi) => (
                  <p key={pi} className="studio-doc-p">
                    {p}
                  </p>
                ))}
                {block.bullets && (
                  <ul className="studio-doc-list">
                    {block.bullets.map(b => (
                      <li key={b.label}>
                        <strong>{b.label}:</strong> {b.text}
                      </li>
                    ))}
                  </ul>
                )}
                {block.table && (
                  <div className="studio-panel">
                    <div className="studio-doc-table-wrap">
                      <table className="studio-doc-table">
                        <thead>
                          <tr>
                            {block.table.headers.map(h => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {block.table.rows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td
                                  key={ci}
                                  style={
                                    ci === 0
                                      ? {fontFamily: 'var(--ss-font-mono)', fontSize: '0.78rem', color: 'var(--ss-ink)'}
                                      : undefined
                                  }
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {block.callout && (
                  <div className="studio-doc-callout">
                    <strong>{block.callout.title}</strong>
                    <p className="studio-doc-p" style={{margin: '4px 0 0'}}>
                      {block.callout.body}
                    </p>
                  </div>
                )}
                {block.code && (
                  <div className="studio-panel">
                    <div className="studio-panel-head">
                      <span>{block.code.title ?? 'Example'}</span>
                      <button
                        type="button"
                        className={`studio-copy-btn ${copiedId === `code-${activePage.slug}/${block.id}` ? 'copied' : ''}`}
                        onClick={() => copyText(`code-${activePage.slug}/${block.id}`, block.code!.content)}
                      >
                        {copiedId === `code-${activePage.slug}/${block.id}` ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="studio-code-body">
                      <pre>
                        <code>{block.code.content}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        <nav className="studio-doc-pager" aria-label="Documentation pagination">
          {prevPage ? (
            <button
              type="button"
              className="studio-doc-pager-btn"
              onClick={() => onSelectSlug(prevPage.slug)}
            >
              <span className="studio-doc-pager-dir">← Previous</span>
              <span className="studio-doc-pager-title">{prevPage.title}</span>
            </button>
          ) : (
            <span />
          )}
          {nextPage && (
            <button
              type="button"
              className="studio-doc-pager-btn studio-doc-pager-next"
              onClick={() => onSelectSlug(nextPage.slug)}
            >
              <span className="studio-doc-pager-dir">Next →</span>
              <span className="studio-doc-pager-title">{nextPage.title}</span>
            </button>
          )}
        </nav>
      </article>
    </div>
  )
}
