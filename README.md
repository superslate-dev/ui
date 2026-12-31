# `@superslate/ui`

Agent-ready React 19 UI primitives, composable headless behaviors, and a built-in WebMCP Agent Bridge powered by **Zag.js** state machines, **plain CSS Modules**, and **OKLCH semantic tokens**. Zero Tailwind required.

Use it as a versioned npm library **or** copy uncompiled `.tsx` and `.module.css` files directly into your repository via the built-in CLI.

- **Interactive Studio & Live Agent Bridge Playground:** [superslate.dev/ui](https://superslate.dev/ui/)
- **Agent Docs (`llms.txt`):** [superslate.dev/ui/llms.txt](https://superslate.dev/ui/llms.txt)
- **Static Component Registry:** [superslate.dev/ui/r/registry.json](https://superslate.dev/ui/r/registry.json)
- **Built by:** [Superslate](https://superslate.dev/?ref=ui), the TypeScript SaaS foundation with code you own

## Install

### Option A: Copy the code into your repo (CLI)

```bash
npx @superslate/ui init --with-agent --with-behaviors
npx @superslate/ui add button dialog select combobox command tabs toast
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

### Give your coding agent the skill

```bash
npx skills add superslate-dev/ui --skill superslate-ui
```

Version-pinned Markdown docs, with a complete example for every component, also ship inside the package at `node_modules/@superslate/ui/docs/llms.txt`.

## Runtime Agent Bridge & WebMCP (`@superslate/ui/agent`)

Every interactive and form primitive automatically joins a zero-overhead live registry so an AI agent or WebMCP browser can read component state (`snapshot`, `query`) and run multi-step workflows (`act`) through component APIs instead of screenshots or brittle click loops.

```ts
import {createAgent, registerTools, createHistory} from '@superslate/ui/agent'

const agent = createAgent({
  allow: step => !step.confirm || window.confirm(step.confirm),
})

// Drive multiple controls in one call (auto-opens closed tabs, accordions, menus, and dialogs):
const result = await agent.act({
  steps: [
    {ref: 'Project name', action: 'setValue', args: ['Atlas']},
    {ref: 'Primary region', action: 'setValue', args: ['EU Central (Frankfurt)']},
    {ref: 'Weekly digest', action: 'setChecked', args: [true]},
    {ref: 'Save settings', action: 'press'},
  ],
})

// result.ok, result.invalid (field errors), result.messages (alerts and toasts), result.pending

// Register act / query / snapshot tools with WebMCP-capable browsers:
const unregister = registerTools(agent)

// Undo only changes made by the agent:
const history = createHistory(agent)
await history.undoSource('agent')
```

`act` waits for loading buttons, fails when a press produces field errors, and reports the alerts and toasts it caused. Use `waitFor` steps for slower work.

Safety marks work on any element or ancestor:
- `data-agent-confirm="<warning>"`: blocks a step until `createAgent({allow})` approves it. Without `allow`, or when it says no, `act` returns `"Needs a person"`.
- `data-agent-hidden`: hides a region from `snapshot`, `query`, and `act`.
- `data-agent-secret`: redacts sensitive values as `"[redacted]"` (automatic on password inputs and OTP `PinInput`).

## Composable Headless Behaviors (`@superslate/ui/behaviors`)

Zero-dependency interaction building blocks for bespoke components (`useRovingFocus`, `spatialMove`, `useFocusRecovery`, `fuzzyScore`, `rankMatches`, `useTypeahead`, `useDismissableLayer`, `useHotkeys`, `formatShortcut`, `announce`), plus `useAgentControl` so any custom widget joins the same Agent Bridge and WebMCP layer.

## Testing Kit (`@superslate/ui/testing`)

Verify WAI-ARIA contracts (`checkPattern`) and agent-readiness (`assertAgentReady`) in Vitest, Jest, or `bun test`.

## Components (36)

### Interactive Primitives (22)

- **Zag.js 1.49 (21):** `accordion`, `alert-dialog`, `checkbox`, `collapsible`, `combobox`, `dialog`, `drawer`, `menu`, `number-input`, `pagination`, `pin-input`, `popover`, `progress`, `radio-group`, `select`, `slider`, `switch`, `tabs`, `tags-input`, `toast`, `tooltip`
- **Behavior-composed (1):** `command`

### Core Form & Presentation Primitives (14)

`alert`, `avatar`, `badge`, `breadcrumb`, `button`, `card`, `empty-state`, `field`, `input` (`Input` + `Textarea`), `kbd`, `separator`, `skeleton`, `spinner`, `table`.

## Theme Presets

Neutral light and dark OKLCH tokens ship by default (`.dark` or `[data-ui-mode="dark"]`). Import `@superslate/ui/themes.css` and set `data-ui-theme="cobalt"` or `data-ui-theme="stone"` on `<html>`.

## Development

```bash
bun install --frozen-lockfile
bun run verify
```

## License

MIT. See [LICENSE](./LICENSE).
