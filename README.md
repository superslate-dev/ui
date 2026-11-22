# `@superslate/ui`

Accessible React 19 UI primitives built on **Zag.js** state machines, **plain CSS Modules**, and **OKLCH semantic tokens**. Zero Tailwind required.

Use it as a versioned npm library **or** copy the uncompiled `.tsx` and `.module.css` source directly into your repository via the built-in CLI.

- **Interactive Studio & Playground:** [superslate.dev/ui](https://superslate.dev/ui/)
- **Static Component Registry:** [superslate.dev/ui/r/registry.json](https://superslate.dev/ui/r/registry.json)
- **Built by:** [Superslate](https://superslate.dev/?ref=ui) — source-owned TypeScript SaaS foundation

## Install

### Option A: Copy source into your repo (CLI)

```bash
npx @superslate/ui init
npx @superslate/ui add button dialog select tabs toast
```

Import the generated `styles/index.css` once in your application entry and install only the `@zag-js/*` machines required by the components you added.

### Option B: Install as an npm package

```bash
npm install @superslate/ui
```

```tsx
import '@superslate/ui/styles.css'
import {Button, Dialog} from '@superslate/ui'

export function Example() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Open dialog</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Workspace settings</Dialog.Title>
          <Dialog.Description>Powered by Zag.js and plain CSS Modules.</Dialog.Description>
        </Dialog.Header>
      </Dialog.Content>
    </Dialog.Root>
  )
}
```

## Theme Presets

Neutral light and dark OKLCH tokens ship by default (`.dark` or `[data-ui-mode="dark"]`). For additional presets, import `@superslate/ui/themes.css` and set `data-ui-theme="cobalt"` or `data-ui-theme="stone"` on `<html>`.

## Components (26)

### Zag.js Interactive Primitives (13)

| Component | State Machine | Exports |
| --- | --- | --- |
| `accordion` | `@zag-js/accordion` | `Accordion.Root`, `Item`, `Trigger`, `Content` |
| `alert-dialog` | `@zag-js/dialog` | `AlertDialog.Root`, `Trigger`, `Content`, `Header`, `Title`, `Description`, `Footer`, `Cancel`, `Action` |
| `checkbox` | `@zag-js/checkbox` | `Checkbox` |
| `dialog` | `@zag-js/dialog` | `Dialog.Root`, `Trigger`, `Content`, `Header`, `Title`, `Description`, `Body`, `Footer`, `Close` |
| `drawer` | `@zag-js/dialog` | `Drawer.Root`, `Trigger`, `Content`, `Header`, `Title`, `Description`, `Body`, `Footer`, `Close` |
| `menu` | `@zag-js/menu` | `Menu.Root`, `Trigger`, `Content`, `Item`, `Separator`, `Group` |
| `pagination` | `@zag-js/pagination` | `Pagination` |
| `popover` | `@zag-js/popover` | `Popover.Root`, `Trigger`, `Content`, `Header`, `Title`, `Description`, `Close` |
| `select` | `@zag-js/select` | `Select.Root`, `Trigger`, `Content`, `Item` |
| `switch` | `@zag-js/switch` | `Switch` |
| `tabs` | `@zag-js/tabs` | `Tabs.Root`, `List`, `Trigger`, `Content` |
| `toast` | `@zag-js/toast` | `Toaster`, `toaster`, `createToaster` |
| `tooltip` | `@zag-js/tooltip` | `Tooltip.Root`, `Trigger`, `Content` |

### Core Form & Presentation Primitives (13)

`alert`, `avatar`, `badge`, `breadcrumb`, `button`, `card`, `empty-state`, `field`, `input` (`Input` + `Textarea`), `kbd`, `separator`, `skeleton`, `spinner`.

## Development

```bash
bun install --frozen-lockfile
bun run verify
```

## License

MIT — see [LICENSE](./LICENSE).
