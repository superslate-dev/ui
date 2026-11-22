import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const rootDir = join(here, '..')
const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'))

const ZAG_VERSION = pkg.dependencies['@zag-js/react'] ?? '1.48.0'

const ITEMS = [
  {
    name: 'accordion',
    title: 'Accordion',
    category: 'interactive',
    zag: '@zag-js/accordion',
    description: 'Vertically stacked disclosure sections powered by Zag.js.',
    dependencies: [`@zag-js/accordion@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: ['src/components/accordion/Accordion.tsx', 'src/components/accordion/accordion.module.css'],
  },
  {
    name: 'alert',
    title: 'Alert',
    category: 'core',
    zag: null,
    description: 'Inline feedback callout with semantic status variants and optional dismiss trigger.',
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: ['src/components/alert/Alert.tsx', 'src/components/alert/alert.module.css'],
  },
  {
    name: 'alert-dialog',
    title: 'Alert Dialog',
    category: 'interactive',
    zag: '@zag-js/dialog',
    description: 'Blocking confirmation modal with role="alertdialog" and focus trapping.',
    dependencies: [`@zag-js/dialog@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/slot'],
    files: ['src/components/alert-dialog/AlertDialog.tsx', 'src/components/alert-dialog/alert-dialog.module.css'],
  },
  {
    name: 'avatar',
    title: 'Avatar',
    category: 'core',
    zag: null,
    description: 'User or entity thumbnail with image fallback, deterministic OKLCH initials, and status dot.',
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
    dependencies: [],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: ['src/components/breadcrumb/Breadcrumb.tsx', 'src/components/breadcrumb/breadcrumb.module.css'],
  },
  {
    name: 'button',
    title: 'Button',
    category: 'core',
    zag: null,
    description: 'Action trigger with six variants, four sizes, icon slots, and loading spinner.',
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/button/Button.tsx', 'src/components/button/button.module.css'],
  },
  {
    name: 'card',
    title: 'Card',
    category: 'core',
    zag: null,
    description: 'Structured surface container with header, action, content, and footer slots.',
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
    dependencies: [`@zag-js/checkbox@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: ['src/components/checkbox/Checkbox.tsx', 'src/components/checkbox/checkbox.module.css'],
  },
  {
    name: 'dialog',
    title: 'Dialog',
    category: 'interactive',
    zag: '@zag-js/dialog',
    description: 'Accessible modal dialog with portal rendering, backdrop, focus trap, and Escape dismissal.',
    dependencies: [`@zag-js/dialog@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot'],
    files: ['src/components/dialog/Dialog.tsx', 'src/components/dialog/dialog.module.css'],
  },
  {
    name: 'drawer',
    title: 'Drawer',
    category: 'interactive',
    zag: '@zag-js/dialog',
    description: 'Edge-anchored slide-over panel supporting right, left, and bottom sheets.',
    dependencies: [`@zag-js/dialog@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot'],
    files: ['src/components/drawer/Drawer.tsx', 'src/components/drawer/drawer.module.css'],
  },
  {
    name: 'empty-state',
    title: 'Empty State',
    category: 'core',
    zag: null,
    description: 'Zero-data placeholder with optional icon, guidance copy, and primary action.',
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
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/field/Field.tsx', 'src/components/field/field.module.css'],
  },
  {
    name: 'input',
    title: 'Input',
    category: 'core',
    zag: null,
    description: 'Text Input and Textarea controls with prefix/suffix slots and Field context integration.',
    dependencies: [],
    registryDependencies: ['utils/cn', 'field'],
    files: ['src/components/input/Input.tsx', 'src/components/input/input.module.css'],
  },
  {
    name: 'kbd',
    title: 'Kbd',
    category: 'core',
    zag: null,
    description: 'Monospace keyboard shortcut keycap.',
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/kbd/Kbd.tsx', 'src/components/kbd/kbd.module.css'],
  },
  {
    name: 'menu',
    title: 'Menu',
    category: 'interactive',
    zag: '@zag-js/menu',
    description: 'Dropdown action menu with arrow-key navigation, groups, shortcuts, and destructive items.',
    dependencies: [`@zag-js/menu@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/slot'],
    files: ['src/components/menu/Menu.tsx', 'src/components/menu/menu.module.css'],
  },
  {
    name: 'pagination',
    title: 'Pagination',
    category: 'interactive',
    zag: '@zag-js/pagination',
    description: 'Page-range navigation bar with automatic ellipsis calculation and keyboard focus.',
    dependencies: [`@zag-js/pagination@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: ['src/components/pagination/Pagination.tsx', 'src/components/pagination/pagination.module.css'],
  },
  {
    name: 'popover',
    title: 'Popover',
    category: 'interactive',
    zag: '@zag-js/popover',
    description: 'Floating surface anchored to a trigger with arrow support and click-outside dismissal.',
    dependencies: [`@zag-js/popover@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'utils/slot'],
    files: ['src/components/popover/Popover.tsx', 'src/components/popover/popover.module.css'],
  },
  {
    name: 'select',
    title: 'Select',
    category: 'interactive',
    zag: '@zag-js/select',
    description: 'Custom listbox selector with single and multi-select, typeahead search, and Field wiring.',
    dependencies: [`@zag-js/select@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons', 'field'],
    files: ['src/components/select/Select.tsx', 'src/components/select/select.module.css'],
  },
  {
    name: 'separator',
    title: 'Separator',
    category: 'core',
    zag: null,
    description: 'Horizontal or vertical hairline divider with optional semantic separator role.',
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
    dependencies: [],
    registryDependencies: ['utils/cn'],
    files: ['src/components/skeleton/Skeleton.tsx', 'src/components/skeleton/skeleton.module.css'],
  },
  {
    name: 'spinner',
    title: 'Spinner',
    category: 'core',
    zag: null,
    description: 'Accessible status spinner with screen-reader label.',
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
    dependencies: [`@zag-js/switch@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn'],
    files: ['src/components/switch/Switch.tsx', 'src/components/switch/switch.module.css'],
  },
  {
    name: 'tabs',
    title: 'Tabs',
    category: 'interactive',
    zag: '@zag-js/tabs',
    description: 'Horizontal or vertical tabbed panels in line and pill styles with roving focus.',
    dependencies: [`@zag-js/tabs@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn'],
    files: ['src/components/tabs/Tabs.tsx', 'src/components/tabs/tabs.module.css'],
  },
  {
    name: 'toast',
    title: 'Toast',
    category: 'interactive',
    zag: '@zag-js/toast',
    description: 'Stacking notification toasts powered by Zag.js with pause-on-hover and action buttons.',
    dependencies: [`@zag-js/toast@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/icons'],
    files: ['src/components/toast/Toast.tsx', 'src/components/toast/toast.module.css'],
  },
  {
    name: 'tooltip',
    title: 'Tooltip',
    category: 'interactive',
    zag: '@zag-js/tooltip',
    description: 'Hover and focus hint anchored to any trigger with configurable delay and arrow.',
    dependencies: [`@zag-js/tooltip@${ZAG_VERSION}`, `@zag-js/react@${ZAG_VERSION}`],
    registryDependencies: ['utils/cn', 'utils/slot'],
    files: ['src/components/tooltip/Tooltip.tsx', 'src/components/tooltip/tooltip.module.css'],
  },
]

const SHARED_FILES = {
  'utils/cn': 'src/utils/cn.ts',
  'utils/icons': 'src/utils/icons.tsx',
  'utils/slot': 'src/utils/slot.tsx',
  'styles/tokens': 'src/styles/tokens.css',
  'styles/themes': 'src/styles/themes.css',
  'styles/base': 'src/styles/base.css',
  'styles/index': 'src/styles/index.css',
}

function readSource(relPath) {
  return readFileSync(join(rootDir, relPath), 'utf8')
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
  return {
    $schema: 'https://superslate.dev/ui/r/schema.json',
    name: item.name,
    title: item.title,
    category: item.category,
    zag: item.zag,
    description: item.description,
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    files,
  }
})

const indexPayload = {
  name: pkg.name,
  version: pkg.version,
  homepage: pkg.homepage,
  items: componentRecords.map(({name, title, category, zag, description, dependencies, registryDependencies}) => ({
    name,
    title,
    category,
    zag,
    description,
    dependencies,
    registryDependencies,
    url: `https://superslate.dev/ui/r/${name}.json`,
  })),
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

console.log(`Built registry for ${componentRecords.length} components and ${Object.keys(sharedRecords).length} shared files.`)
