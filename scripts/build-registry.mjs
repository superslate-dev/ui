import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, '..')
const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'))

const ZAG_VERSION = pkg.dependencies['@zag-js/react'] ?? '1.49.0'

const ITEMS = [
  {
    name: 'accordion',
    title: 'Accordion',
    category: 'interactive',
    zag: '@zag-js/accordion',
    description: 'Vertically stacked disclosure sections powered by Zag.js.',
    agentActions: ['setValue', 'expand', 'collapse'],
    dependencies: [`@zag-js/accordion@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry'],
    files: [
      'src/components/accordion/Accordion.tsx',
      'src/components/accordion/index.ts',
      'src/components/accordion/accordion.module.css',
    ],
  },
  {
    name: 'alert',
    title: 'Alert',
    category: 'core',
    zag: null,
    description: 'Inline feedback callout with semantic status variants and optional dismiss trigger.',
    agentActions: ['dismiss', 'close'],
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry'],
    files: ['src/components/alert/Alert.tsx', 'src/components/alert/alert.module.css'],
  },
  {
    name: 'alert-dialog',
    title: 'Alert Dialog',
    category: 'interactive',
    zag: '@zag-js/dialog',
    description: 'Blocking confirmation modal with role="alertdialog", focus trapping, and agent confirmation support.',
    agentActions: ['setOpen', 'press'],
    dependencies: [`@zag-js/dialog@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/alert-dialog/AlertDialog.tsx',
      'src/components/alert-dialog/index.ts',
      'src/components/alert-dialog/alert-dialog.module.css',
    ],
  },
  {
    name: 'avatar',
    title: 'Avatar',
    category: 'core',
    zag: null,
    description: 'User or entity thumbnail with image fallback, deterministic OKLCH initials, and status dot.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/avatar/Avatar.tsx', 'src/components/avatar/avatar.module.css'],
  },
  {
    name: 'badge',
    title: 'Badge',
    category: 'core',
    zag: null,
    description: 'Compact status and category tag with semantic color tokens.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/badge/Badge.tsx', 'src/components/badge/badge.module.css'],
  },
  {
    name: 'breadcrumb',
    title: 'Breadcrumb',
    category: 'core',
    zag: null,
    description: 'Semantic hierarchical trail with aria-current page indicator.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: [
      'src/components/breadcrumb/Breadcrumb.tsx',
      'src/components/breadcrumb/index.ts',
      'src/components/breadcrumb/breadcrumb.module.css',
    ],
  },
  {
    name: 'button',
    title: 'Button',
    category: 'core',
    zag: null,
    description: 'Action trigger with six variants, four sizes, icon slots, loading spinner, and agent press integration.',
    agentActions: ['press'],
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/agent-registry'],
    files: [
      'src/components/button/Button.tsx',
      'src/components/button/button-class-name.ts',
      'src/components/button/button.module.css',
    ],
  },
  {
    name: 'card',
    title: 'Card',
    category: 'core',
    zag: null,
    description: 'Structured surface container with header, action, content, and footer slots.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/card/Card.tsx', 'src/components/card/card.module.css'],
  },
  {
    name: 'checkbox',
    title: 'Checkbox',
    category: 'interactive',
    zag: '@zag-js/checkbox',
    description: 'Accessible checkbox supporting controlled, uncontrolled, and indeterminate states.',
    agentActions: ['setChecked'],
    dependencies: [`@zag-js/checkbox@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry'],
    files: ['src/components/checkbox/Checkbox.tsx', 'src/components/checkbox/checkbox.module.css'],
  },
  {
    name: 'collapsible',
    title: 'Collapsible',
    category: 'interactive',
    zag: '@zag-js/collapsible',
    description: 'Single-section disclosure panel with animated indicator and automatic agent reveal.',
    agentActions: ['setOpen'],
    dependencies: [`@zag-js/collapsible@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/collapsible/Collapsible.tsx',
      'src/components/collapsible/index.ts',
      'src/components/collapsible/collapsible.module.css',
    ],
  },
  {
    name: 'combobox',
    title: 'Combobox',
    category: 'interactive',
    zag: '@zag-js/combobox',
    description: 'Searchable autocomplete selector with single/multi-select, clear trigger, and Field wiring.',
    agentActions: ['setValue', 'setInputValue', 'clear', 'setOpen'],
    dependencies: [`@zag-js/combobox@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry', 'field'],
    files: ['src/components/combobox/Combobox.tsx', 'src/components/combobox/combobox.module.css'],
  },
  {
    name: 'command',
    title: 'Command',
    category: 'interactive',
    zag: null,
    description: 'Fuzzy-ranked command palette built on @superslate/ui/behaviors with keyboard navigation and screen-reader announcements.',
    agentActions: ['setQuery', 'clear', 'run'],
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry', 'behaviors/text', 'behaviors/announce'],
    files: ['src/components/command/Command.tsx', 'src/components/command/command.module.css'],
  },
  {
    name: 'dialog',
    title: 'Dialog',
    category: 'interactive',
    zag: '@zag-js/dialog',
    description: 'Accessible modal dialog with portal rendering, backdrop, focus trap, and Escape dismissal.',
    agentActions: ['setOpen', 'press'],
    dependencies: [`@zag-js/dialog@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/dialog/Dialog.tsx',
      'src/components/dialog/index.ts',
      'src/components/dialog/dialog.module.css',
    ],
  },
  {
    name: 'drawer',
    title: 'Drawer',
    category: 'interactive',
    zag: '@zag-js/dialog',
    description: 'Edge-anchored slide-over panel supporting right, left, and bottom sheets.',
    agentActions: ['setOpen', 'press'],
    dependencies: [`@zag-js/dialog@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/drawer/Drawer.tsx',
      'src/components/drawer/index.ts',
      'src/components/drawer/drawer.module.css',
    ],
  },
  {
    name: 'empty-state',
    title: 'Empty State',
    category: 'core',
    zag: null,
    description: 'Zero-data placeholder with optional icon, guidance copy, and primary action.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/empty-state/EmptyState.tsx', 'src/components/empty-state/empty-state.module.css'],
  },
  {
    name: 'field',
    title: 'Field',
    category: 'core',
    zag: null,
    description: 'Form field wrapper that automatically wires label, description, and error ARIA ids.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: [
      'src/components/field/Field.tsx',
      'src/components/field/index.ts',
      'src/components/field/field.module.css',
    ],
  },
  {
    name: 'input',
    title: 'Input',
    category: 'core',
    zag: null,
    description: 'Text Input and Textarea controls with prefix/suffix slots, Field integration, and automatic password redaction.',
    agentActions: ['setValue', 'clear'],
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/agent-registry', 'field'],
    files: ['src/components/input/Input.tsx', 'src/components/input/input.module.css'],
  },
  {
    name: 'kbd',
    title: 'Kbd',
    category: 'core',
    zag: null,
    description: 'Monospace keyboard shortcut keycap.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/kbd/Kbd.tsx', 'src/components/kbd/kbd.module.css'],
  },
  {
    name: 'menu',
    title: 'Menu',
    category: 'interactive',
    zag: '@zag-js/menu',
    description: 'Dropdown action menu with arrow-key navigation, groups, shortcuts, row-scoped agent resolution, and destructive items.',
    agentActions: ['setOpen', 'press'],
    dependencies: [`@zag-js/menu@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/menu/Menu.tsx',
      'src/components/menu/index.ts',
      'src/components/menu/menu.module.css',
    ],
  },
  {
    name: 'number-input',
    title: 'Number Input',
    category: 'interactive',
    zag: '@zag-js/number-input',
    description: 'Bounded numeric input with increment/decrement steppers, min/max clamping, and Field wiring.',
    agentActions: ['setValue', 'increment', 'decrement', 'clear'],
    dependencies: [`@zag-js/number-input@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry', 'field'],
    files: ['src/components/number-input/NumberInput.tsx', 'src/components/number-input/number-input.module.css'],
  },
  {
    name: 'pagination',
    title: 'Pagination',
    category: 'interactive',
    zag: '@zag-js/pagination',
    description: 'Page-range navigation bar with automatic ellipsis calculation and keyboard focus.',
    agentActions: ['setPage', 'nextPage', 'prevPage'],
    dependencies: [`@zag-js/pagination@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry'],
    files: ['src/components/pagination/Pagination.tsx', 'src/components/pagination/pagination.module.css'],
  },
  {
    name: 'pin-input',
    title: 'Pin Input',
    category: 'interactive',
    zag: '@zag-js/pin-input',
    description: 'Multi-slot OTP / verification code input with paste handling and automatic agent secret redaction.',
    agentActions: ['setValue', 'clear'],
    dependencies: [`@zag-js/pin-input@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/agent-registry'],
    files: ['src/components/pin-input/PinInput.tsx', 'src/components/pin-input/pin-input.module.css'],
  },
  {
    name: 'popover',
    title: 'Popover',
    category: 'interactive',
    zag: '@zag-js/popover',
    description: 'Floating surface anchored to a trigger with arrow support and click-outside dismissal.',
    agentActions: ['setOpen', 'press'],
    dependencies: [`@zag-js/popover@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/popover/Popover.tsx',
      'src/components/popover/index.ts',
      'src/components/popover/popover.module.css',
    ],
  },
  {
    name: 'progress',
    title: 'Progress',
    category: 'interactive',
    zag: '@zag-js/progress',
    description: 'Determinate and indeterminate linear progress meter with semantic status variants.',
    agentActions: [],
    dependencies: [`@zag-js/progress@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn'],
    files: ['src/components/progress/Progress.tsx', 'src/components/progress/progress.module.css'],
  },
  {
    name: 'radio-group',
    title: 'Radio Group',
    category: 'interactive',
    zag: '@zag-js/radio-group',
    description: 'Single-choice radio group with arrow-key roving selection and option descriptions.',
    agentActions: ['setValue', 'clear'],
    dependencies: [`@zag-js/radio-group@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/agent-registry'],
    files: ['src/components/radio-group/RadioGroup.tsx', 'src/components/radio-group/radio-group.module.css'],
  },
  {
    name: 'select',
    title: 'Select',
    category: 'interactive',
    zag: '@zag-js/select',
    description: 'Custom listbox selector with single and multi-select, typeahead search, and Field wiring.',
    agentActions: ['setValue', 'clear', 'setOpen'],
    dependencies: [`@zag-js/select@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry', 'field'],
    files: [
      'src/components/select/Select.tsx',
      'src/components/select/index.ts',
      'src/components/select/select.module.css',
    ],
  },
  {
    name: 'separator',
    title: 'Separator',
    category: 'core',
    zag: null,
    description: 'Horizontal or vertical hairline divider with optional semantic separator role.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/separator/Separator.tsx', 'src/components/separator/separator.module.css'],
  },
  {
    name: 'skeleton',
    title: 'Skeleton',
    category: 'core',
    zag: null,
    description: 'Pulsing loading placeholder in rect, text, and circle variants.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/skeleton/Skeleton.tsx', 'src/components/skeleton/skeleton.module.css'],
  },
  {
    name: 'slider',
    title: 'Slider',
    category: 'interactive',
    zag: '@zag-js/slider',
    description: 'Single or range value slider with keyboard stepping, min/max bounds, and formatted readout.',
    agentActions: ['setValue', 'increment', 'decrement'],
    dependencies: [`@zag-js/slider@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/agent-registry'],
    files: ['src/components/slider/Slider.tsx', 'src/components/slider/slider.module.css'],
  },
  {
    name: 'spinner',
    title: 'Spinner',
    category: 'core',
    zag: null,
    description: 'Accessible status spinner with screen-reader label.',
    agentActions: [],
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/spinner/Spinner.tsx', 'src/components/spinner/spinner.module.css'],
  },
  {
    name: 'switch',
    title: 'Switch',
    category: 'interactive',
    zag: '@zag-js/switch',
    description: 'Binary toggle switch with sm, md, and lg sizes plus label and description.',
    agentActions: ['setChecked'],
    dependencies: [`@zag-js/switch@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/agent-registry'],
    files: ['src/components/switch/Switch.tsx', 'src/components/switch/switch.module.css'],
  },
  {
    name: 'tabs',
    title: 'Tabs',
    category: 'interactive',
    zag: '@zag-js/tabs',
    description: 'Horizontal or vertical tabbed panels in line and pill styles with roving focus and automatic agent reveal.',
    agentActions: ['setValue'],
    dependencies: [`@zag-js/tabs@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/agent-registry'],
    files: [
      'src/components/tabs/Tabs.tsx',
      'src/components/tabs/index.ts',
      'src/components/tabs/tabs.module.css',
    ],
  },
  {
    name: 'tags-input',
    title: 'Tags Input',
    category: 'interactive',
    zag: '@zag-js/tags-input',
    description: 'Multi-value chip input with inline editing, keyboard deletion, and max tag bounds.',
    agentActions: ['setValue', 'add', 'remove', 'clear'],
    dependencies: [`@zag-js/tags-input@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry', 'field'],
    files: ['src/components/tags-input/TagsInput.tsx', 'src/components/tags-input/tags-input.module.css'],
  },
  {
    name: 'toast',
    title: 'Toast',
    category: 'interactive',
    zag: '@zag-js/toast',
    description: 'Stacking notification toasts powered by Zag.js with pause-on-hover and action buttons.',
    agentActions: ['dismiss'],
    dependencies: [`@zag-js/toast@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/agent-registry'],
    files: [
      'src/components/toast/Toast.tsx',
      'src/components/toast/toaster.ts',
      'src/components/toast/toast.module.css',
    ],
  },
  {
    name: 'tooltip',
    title: 'Tooltip',
    category: 'interactive',
    zag: '@zag-js/tooltip',
    description: 'Hover and focus hint anchored to any trigger with configurable delay and arrow.',
    agentActions: ['close'],
    dependencies: [`@zag-js/tooltip@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/slot', 'utils/agent-registry'],
    files: [
      'src/components/tooltip/Tooltip.tsx',
      'src/components/tooltip/index.ts',
      'src/components/tooltip/tooltip.module.css',
    ],
  },
]

const SHARED_FILES = {
  'utils/cn': 'src/utils/cn.ts',
  'utils/icons': 'src/utils/icons.tsx',
  'utils/slot': 'src/utils/slot.tsx',
  'utils/agent-registry': 'src/utils/agent-registry.ts',
  'styles/tokens': 'src/styles/tokens.css',
  'styles/themes': 'src/styles/themes.css',
  'styles/base': 'src/styles/base.css',
  'styles/index': 'src/styles/index.css',
  'agent/marks': 'src/agent/marks.ts',
  'agent/observe': 'src/agent/observe.ts',
  'agent/bridge': 'src/agent/bridge.ts',
  'agent/history': 'src/agent/history.ts',
  'agent/index': 'src/agent.ts',
  'behaviors/text': 'src/behaviors/text.ts',
  'behaviors/focus': 'src/behaviors/focus.ts',
  'behaviors/layer': 'src/behaviors/layer.ts',
  'behaviors/announce': 'src/behaviors/announce.ts',
  'behaviors/index': 'src/behaviors.ts',
}

function readSource(relPath) {
  return readFileSync(join(rootDir, relPath), 'utf8')
}

function extractExports(tsxContent) {
  const names = new Set()
  for (const m of tsxContent.matchAll(/export (?:function|const) ([A-Z][A-Za-z0-9_]*)/g)) {
    names.add(m[1])
  }
  return [...names]
}

function extractPropInterfaces(tsxContent) {
  const blocks = []
  for (const m of tsxContent.matchAll(/export interface ([A-Za-z0-9_]+Props(?:<[^>]+>)?)[\s\S]*?\n\}/g)) {
    blocks.push(m[0])
  }
  return blocks
}

const outDirs = [join(rootDir, 'dist/registry'), join(rootDir, 'studio/public/r')]
for (const dir of outDirs) {
  rmSync(dir, {recursive: true, force: true})
  mkdirSync(dir, {recursive: true})
}

const sharedRecords = Object.fromEntries(
  Object.entries(SHARED_FILES).map(([key, relPath]) => [
    key,
    {
      name: key,
      path: relPath.replace(/^src\//, ''),
      content: readSource(relPath),
    },
  ]),
)

const componentRecords = ITEMS.map(item => {
  const files = item.files.map(relPath => ({
    path: relPath.replace(/^src\//, ''),
    content: readSource(relPath),
  }))
  const scripts = files
    .filter(f => f.path.endsWith('.ts') || f.path.endsWith('.tsx'))
    .map(f => f.content)
    .join('\n')
  return {
    $schema: 'https://superslate.dev/ui/r/schema.json',
    name: item.name,
    title: item.title,
    category: item.category,
    zag: item.zag,
    description: item.description,
    agentActions: item.agentActions,
    exports: extractExports(scripts),
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    files,
  }
})

const indexPayload = {
  name: pkg.name,
  version: pkg.version,
  homepage: pkg.homepage,
  llmsTxt: 'https://superslate.dev/ui/llms.txt',
  items: componentRecords.map(
    ({name, title, category, zag, description, agentActions, exports: exp, dependencies, registryDependencies}) => ({
      name,
      title,
      category,
      zag,
      description,
      agentActions,
      exports: exp,
      dependencies,
      registryDependencies,
      url: `https://superslate.dev/ui/r/${name}.json`,
      docsUrl: `https://superslate.dev/ui/docs/components/${name}.md`,
    }),
  ),
  shared: Object.keys(sharedRecords),
}

for (const dir of outDirs) {
  writeFileSync(join(dir, 'registry.json'), JSON.stringify(indexPayload, null, 2) + '\n')
  writeFileSync(join(dir, 'shared.json'), JSON.stringify(sharedRecords, null, 2) + '\n')
  for (const record of componentRecords) {
    writeFileSync(join(dir, `${record.name}.json`), JSON.stringify(record, null, 2) + '\n')
  }
}

const studioGenDir = join(rootDir, 'studio/generated')
mkdirSync(studioGenDir, {recursive: true})
writeFileSync(
  join(studioGenDir, 'registry.json'),
  JSON.stringify(
    {
      version: pkg.version,
      items: componentRecords,
      shared: sharedRecords,
    },
    null,
    2,
  ) + '\n',
)

const docsDirs = [join(rootDir, 'docs'), join(rootDir, 'studio/public/docs')]
for (const d of docsDirs) {
  rmSync(d, {recursive: true, force: true})
  mkdirSync(join(d, 'components'), {recursive: true})
}

const interactiveItems = componentRecords.filter(i => i.category === 'interactive')
const coreItems = componentRecords.filter(i => i.category === 'core')

const llmsTxt = `# @superslate/ui (v${pkg.version})

> Accessible React 19 UI primitives built on Zag.js state machines, plain CSS Modules, OKLCH semantic tokens, composable headless behaviors, and a built-in runtime Agent Bridge + WebMCP adapter. Zero Tailwind required.

Use as an npm library (\`npm install @superslate/ui\`) or copy source directly into your repo (\`npx @superslate/ui add <component>\`).

## Guides

- [Agents & WebMCP](/ui/docs/agents.md): \`createAgent\`, \`snapshot\`, \`query\`, \`act\`, \`agentTools\`, \`registerTools\` (WebMCP), \`data-agent-confirm\` / \`data-agent-hidden\` / \`data-agent-secret\`, \`observe\`, \`createHistory\`, and custom controls via \`useAgentControl\`
- [Composable Behaviors](/ui/docs/behaviors.md): \`@superslate/ui/behaviors\` — \`fuzzyScore\`, \`rankMatches\`, \`useTypeahead\`, \`useRovingFocus\`, \`spatialMove\`, \`useFocusRecovery\`, \`useDismissableLayer\`, \`useHotkeys\`, \`formatShortcut\`, \`announce\`
- [Testing Kit](/ui/docs/testing.md): \`@superslate/ui/testing\` — \`checkPattern\` (WAI-ARIA audit), \`assertAgentReady\`, keyboard/DOM test helpers

## Interactive Primitives (${interactiveItems.length})

${interactiveItems
  .map(
    i =>
      `- [${i.title}](/ui/docs/components/${i.name}.md) (\`${i.name}\`${i.zag ? `, \`${i.zag}\`` : ', behaviors'}): ${i.description}${i.agentActions.length ? ` Actions: \`${i.agentActions.join('`, `')}\`.` : ''}`,
  )
  .join('\n')}

## Core Form & Presentation Primitives (${coreItems.length})

${coreItems
  .map(
    i =>
      `- [${i.title}](/ui/docs/components/${i.name}.md) (\`${i.name}\`): ${i.description}${i.agentActions.length ? ` Actions: \`${i.agentActions.join('`, `')}\`.` : ''}`,
  )
  .join('\n')}

## Machine-Readable Registry & Skill

- Registry JSON: https://superslate.dev/ui/r/registry.json
- Agent Skill: \`npx skills add superslate-dev/ui --skill superslate-ui\`
`

const agentsDoc = `# Agents & WebMCP (\`@superslate/ui/agent\`)

Every interactive and form primitive in \`@superslate/ui\` automatically registers with a zero-overhead live registry on mount. Create a bridge to let an AI agent inspect and drive the UI through component APIs instead of screenshots or brittle click loops.

## Create the Bridge

\`\`\`ts
import {createAgent, agentTools, registerTools, createHistory} from '@superslate/ui/agent'

const agent = createAgent({
  allow: action => !action.confirm || window.confirm(action.confirm),
})
\`\`\`

- \`agent.snapshot()\`: returns mounted components in document order with \`ref\`, \`component\`, \`label\`, \`row\`, \`section\`, state, inline \`items\` (up to 10; larger lists report \`more\`), \`buttons\`, \`confirm\`, and \`actions\`.
- \`agent.query({text?, within?, kind?, closed?, from?})\`: searches by word match, paginates long option lists in chunks of 50 with \`within\`/\`from\`, and reads inactive tabs/accordions when \`closed: true\`.
- \`agent.act({steps})\`: executes multi-step tasks in one call. Targets components by ref id, accessible label, \`"Section > Label"\`, row text, or component kind. Auto-reveals controls inside closed tabs, accordions, collapsibles, menus, and dialogs. Supports \`expect\` assertions before saving.

## Connect Your Model or Browser (WebMCP)

\`\`\`ts
// Pass agentTools (JSON Schema for act, query, snapshot) to your LLM SDK, OR
// expose them to WebMCP-capable browsers via document.modelContext:
const unregister = registerTools(agent, {
  allow: step => !step.confirm || window.confirm(step.confirm),
})
\`\`\`

## Three Safety Marks

- \`data-agent-confirm="<warning>"\`: requires \`allow(action)\` approval; without it, \`act\` refuses with \`"Needs a person"\` and closes any temporarily opened dialog or menu.
- \`data-agent-hidden\`: hides the element and its subtree from \`snapshot\`, \`query\`, and \`act\`.
- \`data-agent-secret\`: redacts \`value\` as \`"[redacted]"\` in snapshots, \`observe()\`, and \`createHistory()\`. Password inputs and OTP \`PinInput\` fields redact automatically.

## Provenance, Cancellation, and Undo

Change callbacks receive \`details: {source: 'user' | 'agent' | 'programmatic', cancel: () => void}\` as a trailing argument:

\`\`\`tsx
<Switch
  label="Auto deploy"
  checked={enabled}
  onCheckedChange={(next, details) => {
    if (details.source === 'agent' && locked) {
      details.cancel()
      return
    }
    setEnabled(next)
  }}
/>
\`\`\`

Record and revert agent-only changes with \`createHistory(agent)\`:

\`\`\`ts
const history = createHistory(agent)
await history.undoSource('agent')
\`\`\`

## Register Custom Components

Any custom widget built with \`@superslate/ui/behaviors\` joins the same bridge via \`useAgentControl\`:

\`\`\`tsx
import {useAgentControl} from '@superslate/ui/agent'

useAgentControl({
  component: 'rating',
  elementRef: rootRef,
  getLabel: () => 'Product rating',
  getState: () => ({value: stars, min: 1, max: 5}),
  actions: {setValue: next => { setStars(Number(next)); return true }},
})
\`\`\`
`

const behaviorsDoc = `# Composable Headless Behaviors (\`@superslate/ui/behaviors\`)

Zero-dependency interaction primitives for building bespoke UI components that standard libraries do not ship (icon pickers, kanban boards, spatial grids, command palettes, custom toolbars).

## Text & Ranking
- \`fuzzyScore(query, target)\` — diacritic- and case-insensitive fuzzy scoring with match highlight \`ranges\`.
- \`rankMatches(items, query, getText)\` — ranks an array of items across primary and keyword fields.
- \`useTypeahead({items, getLabel, onMatch, timeout?})\` — prefix typeahead keyboard handler with automatic buffer reset.

## Focus & Spatial Navigation
- \`useRovingFocus({count, orientation?, loop?, isItemDisabled?})\` — single Tab-stop roving \`tabIndex\` with Arrow/Home/End keys and automatic RTL awareness.
- \`spatialMove(rects, currentIndex, direction)\` — 2D layout-aware nearest-neighbor navigation for responsive grids and canvases.
- \`useFocusRecovery(containerRef, fallbackRef)\` — restores focus to a fallback element when the focused item is removed from DOM.

## Layers, Hotkeys & Announcements
- \`useDismissableLayer({open, onDismiss, containerRef, closeOnEscape?, closeOnInteractOutside?})\` — top-of-stack Escape and outside-pointer dismissal.
- \`useHotkeys(bindings, enabled?)\` & \`formatShortcut(shortcut, platform?)\` — platform-aware shortcuts like \`"$mod+k"\` that ignore editable inputs by default.
- \`announce(message, priority?)\` — singleton ARIA live-region screen-reader announcer (\`'polite' | 'assertive'\`).
`

const testingDoc = `# Testing Kit (\`@superslate/ui/testing\`)

Verify accessibility contracts and agent-readiness in Vitest, Jest, or \`bun test\` with happy-dom / jsdom.

## Check WAI-ARIA Patterns

\`\`\`ts
import {checkPattern} from '@superslate/ui/testing'

checkPattern(container, 'tabs')
// Patterns: tabs, dialog, alertdialog, accordion, menu, listbox, combobox,
// command, checkbox, switch, radio-group, slider, disclosure, progress
\`\`\`

## Prove Agent-Readiness

\`\`\`ts
import {createAgent} from '@superslate/ui/agent'
import {assertAgentReady, resetAgentRegistry} from '@superslate/ui/testing'

const agent = createAgent()
// render your screen...
assertAgentReady(agent, {
  requiredLabels: ['Project name', 'Primary region', 'Save settings'],
  forbiddenLabels: ['Internal debug reset'],
  confirmLabels: ['Delete project'],
})
\`\`\`

Always call \`resetAgentRegistry()\` in \`afterEach\` between tests.
`

for (const d of docsDirs) {
  writeFileSync(join(d, 'llms.txt'), llmsTxt)
  writeFileSync(join(d, 'agents.md'), agentsDoc)
  writeFileSync(join(d, 'behaviors.md'), behaviorsDoc)
  writeFileSync(join(d, 'testing.md'), testingDoc)

  for (const record of componentRecords) {
    const tsx = record.files.find(f => f.path.endsWith('.tsx'))?.content ?? ''
    const propBlocks = extractPropInterfaces(tsx)
    const compMd = `# ${record.title} (\`${record.name}\`)

${record.description}

## Install

\`\`\`bash
# Copy source via CLI
npx @superslate/ui add ${record.name}

# Or import from npm
npm install @superslate/ui
\`\`\`

## Metadata

- **Category:** ${record.category}
- **State machine:** ${record.zag ?? 'None (zero external runtime dependencies)'}
- **Exports:** ${record.exports.map(e => `\`${e}\``).join(', ') || 'See source'}
- **Agent actions:** ${record.agentActions.length > 0 ? record.agentActions.map(a => `\`${a}\``).join(', ') : 'Presentation / non-interactive'}
- **Registry JSON:** https://superslate.dev/ui/r/${record.name}.json
${
  propBlocks.length > 0
    ? `\n## Props\n\n\`\`\`ts\n${propBlocks.join('\n\n')}\n\`\`\`\n`
    : ''
}`
    writeFileSync(join(d, 'components', `${record.name}.md`), compMd)
  }
}

writeFileSync(join(rootDir, 'studio/public/llms.txt'), llmsTxt)
writeFileSync(join(rootDir, 'studio/public/index.md'), llmsTxt)

console.log(
  `Built registry and agent docs for ${componentRecords.length} components and ${Object.keys(sharedRecords).length} shared files.`,
)
