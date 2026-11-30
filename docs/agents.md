# Agents & WebMCP (`@superslate/ui/agent`)

Every interactive and form primitive in `@superslate/ui` automatically registers with a zero-overhead live registry on mount. Create a bridge to let an AI agent inspect and drive the UI through component APIs instead of screenshots or brittle click loops.

## Create the Bridge

```ts
import {createAgent, agentTools, registerTools, createHistory} from '@superslate/ui/agent'

const agent = createAgent({
  allow: action => !action.confirm || window.confirm(action.confirm),
})
```

- `agent.snapshot()`: returns mounted components in document order with `ref`, `component`, `label`, `row`, `section`, state, inline `items` (up to 10; larger lists report `more`), `buttons`, `confirm`, and `actions`.
- `agent.query({text?, within?, kind?, closed?, from?})`: searches by word match, paginates long option lists in chunks of 50 with `within`/`from`, and reads inactive tabs/accordions when `closed: true`.
- `agent.act({steps})`: executes multi-step tasks in one call. Targets components by ref id, accessible label, `"Section > Label"`, row text, or component kind. Auto-reveals controls inside closed tabs, accordions, collapsibles, menus, and dialogs. Supports `expect` assertions before saving.

## Connect Your Model or Browser (WebMCP)

```ts
// Pass agentTools (JSON Schema for act, query, snapshot) to your LLM SDK, OR
// expose them to WebMCP-capable browsers via document.modelContext:
const unregister = registerTools(agent, {
  allow: step => !step.confirm || window.confirm(step.confirm),
})
```

## Three Safety Marks

- `data-agent-confirm="<warning>"`: requires `allow(action)` approval; without it, `act` refuses with `"Needs a person"` and closes any temporarily opened dialog or menu.
- `data-agent-hidden`: hides the element and its subtree from `snapshot`, `query`, and `act`.
- `data-agent-secret`: redacts `value` as `"[redacted]"` in snapshots, `observe()`, and `createHistory()`. Password inputs and OTP `PinInput` fields redact automatically.

## Provenance, Cancellation, and Undo

Change callbacks receive `details: {source: 'user' | 'agent' | 'programmatic', cancel: () => void}` as a trailing argument:

```tsx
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
```

Record and revert agent-only changes with `createHistory(agent)`:

```ts
const history = createHistory(agent)
await history.undoSource('agent')
```

## Register Custom Components

Any custom widget built with `@superslate/ui/behaviors` joins the same bridge via `useAgentControl`:

```tsx
import {useAgentControl} from '@superslate/ui/agent'

useAgentControl({
  component: 'rating',
  elementRef: rootRef,
  getLabel: () => 'Product rating',
  getState: () => ({value: stars, min: 1, max: 5}),
  actions: {setValue: next => { setStars(Number(next)); return true }},
})
```
