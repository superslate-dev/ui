---
name: superslate-ui
description: Builds accessible, agent-ready React 19 interfaces with @superslate/ui (Zag.js state machines, plain CSS Modules, OKLCH tokens, zero Tailwind). Covers choosing and composing the 35 primitives, building custom widgets with @superslate/ui/behaviors and useAgentControl, exposing interfaces to AI agents and WebMCP via @superslate/ui/agent (createAgent, agentTools, registerTools, data-agent-confirm/hidden/secret, createHistory), and verifying WAI-ARIA and agent-readiness with @superslate/ui/testing. Use whenever a project has @superslate/ui installed or copied via CLI, or when the user mentions Superslate UI.
---

# Build with `@superslate/ui`

`@superslate/ui` ships 35 styled React 19 primitives backed by Zag.js state machines, plain CSS Modules, and OKLCH semantic tokens, plus composable headless behaviors (`@superslate/ui/behaviors`), a runtime Agent Bridge & WebMCP adapter (`@superslate/ui/agent`), and an accessibility/agent testing kit (`@superslate/ui/testing`).

## Read installed docs first

Version-pinned Markdown documentation ships inside the package:

- `node_modules/@superslate/ui/docs/llms.txt` is the index. Read it first.
- Read the page of each component you use before writing it. Every page has a complete example and the behavior that is easy to get wrong. Open only the pages you need (`docs/components/<name>.md`, `docs/agents.md`, `docs/behaviors.md`, `docs/testing.md`).
- If components were copied via CLI (`superslate-ui.json`), inspect the copied source in the configured `uiDir` or run `npx @superslate/ui list --json` and `npx @superslate/ui info <name> --json`.
- Online mirror: https://superslate.dev/ui/llms.txt

## Pick your path

1. **Compose a screen from shipped primitives** (forms, settings, dialogs, command palettes): read [references/build-interface.md](references/build-interface.md).
2. **Build a bespoke widget not in the 35 primitives** (kanban, emoji picker, spatial grid, custom toolbar): read [references/custom-behaviors.md](references/custom-behaviors.md).

Every path finishes with:

3. **Make the UI agent-ready & WebMCP-safe**: read [references/agent-ready.md](references/agent-ready.md).
4. **Verify ARIA & agent contracts with tests**: read [references/testing.md](references/testing.md).

## Core rules

- **Do not hand-roll shipped patterns.** Never write a raw `<div role="dialog">`, `role="listbox"`, `role="tablist"`, `role="menu"`, `role="switch"`, `role="slider"`, or `role="radiogroup"` when `@superslate/ui` ships it.
- **No Tailwind required.** Author styles in CSS Modules using the semantic OKLCH tokens (`--background`, `--foreground`, `--primary`, `--muted-foreground`, `--border`, `--ring`, `--radius-*`, `--duration-*`, `--ease-out`).
- **Name every control.** Use `Field.Label`, the component's `label` prop, `Dialog.Title`, or `aria-label`. Both screen readers and `createAgent()` locate controls by accessible name.
- **Approve in one place.** Only `createAgent({allow})` can approve a step marked `data-agent-confirm`. Never write `allow: () => true` there.
- **Mark dangerous, private, and hidden areas explicitly.** Put `data-agent-confirm="<plain explanation>"` on destructive buttons (like `AlertDialog.Action`), `data-agent-secret` on sensitive values, and `data-agent-hidden` on regions agents must not inspect.
- **Keep callbacks as the single source of truth.** Update React state inside `onValueChange` / `onCheckedChange` / `onOpenChange` / `onChange`, not inside DOM `onKeyDown` handlers. Use the trailing `details` object (`details.source === 'agent'`, `details.cancel()`) when you need to audit or refuse agent changes.
