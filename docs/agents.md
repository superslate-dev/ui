# Agents & WebMCP (`@superslate/ui/agent`)

Every interactive and form primitive in `@superslate/ui` automatically registers with a zero-overhead live registry on mount. Create a bridge to let an AI agent inspect and drive the UI through component APIs instead of screenshots or brittle click loops.

## Create the Bridge

```ts
import {createAgent} from '@superslate/ui/agent'

const agent = createAgent({
  allow: step => !step.confirm || window.confirm(step.confirm),
})
```

- `agent.snapshot()`: returns mounted components in document order with `ref`, `component`, `label`, `row`, `section`, state, inline `items` (up to 10; larger lists report `more`), `error`, alert and toast `text`, `buttons`, `confirm`, and `actions`.
- `agent.query({text?, within?, kind?, closed?, from?})`: searches by word match, paginates long option lists in chunks of 50 with `within`/`from`, and with `closed: true` opens each inactive tab and accordion section briefly to read it, then restores it.
- `agent.act({steps})`: executes multi-step tasks in one call. Targets components by ref id, accessible label, `"Section > Label"`, row text, or component kind. Opens closed tabs, accordions, collapsibles, and dialogs to reach a target, and puts them back if nothing matches.
- `createAgent({root})` limits the agent to controls inside one element. Toasts are still reported, because they belong to the whole page.
- `agent.destroy()`: call it when the owner of the bridge unmounts.

## Read the Result of `act`

`act` stops at the first step that fails and returns:

- `ok`: `true` when every step ran and no press produced a field error. Pressing Save on an invalid form returns `false`.
- `error`: which step failed and why. A rejected value names the accepted range or the available options.
- `invalid`: every field showing an error, as `{ref, component, label, message}`. Errors come from `Field.Error` or `aria-invalid`, so custom controls are covered too.
- `messages`: alerts and toasts that appeared during the task, as `{component, tone, text}`. A failed payment can leave `ok` as `true`, so read these.
- `pending`: controls that are still loading.
- `changes` and `values`: what changed, and the current value of each control.

After a press, `act` waits while a `Button` has `isLoading`, for up to `settleTimeout` (3000 ms). For anything slower, add a `waitFor` step:

```ts
await agent.act({
  steps: [
    {ref: 'Save settings', action: 'press'},
    {ref: 'toast', action: 'waitFor', args: ['Saved']},
  ],
})
```

- `expect` checks the state right now and fails at once.
- `waitFor` keeps checking for up to `waitTimeout` (10000 ms). Without `args` it waits for a component, alert, or toast matching `ref`.
- Set both limits in `createAgent({settleTimeout, waitTimeout})`.
- In tests, do not wrap `agent.act` in React's `act` when the UI updates from a timer or a request. React holds those updates until its `act` ends.

## Connect Your Model or Browser (WebMCP)

Mount this once inside your app:

```tsx
import * as React from 'react'
import {createAgent, registerTools} from '@superslate/ui/agent'

export function AgentBridge() {
  React.useEffect(() => {
    const agent = createAgent({
      allow: step => !step.confirm || window.confirm(step.confirm),
    })
    const unregister = registerTools(agent)
    return () => {
      unregister()
      agent.destroy()
    }
  }, [])

  return null
}
```

- `registerTools(agent, {allow?})` registers `act`, `query`, and `snapshot` on `document.modelContext` and returns a function that removes them. It does nothing in browsers without WebMCP.
- To use your own model instead, pass `agentTools` (JSON Schema) to your LLM SDK and route the calls to `agent.act`, `agent.query`, and `agent.snapshot`.

## Approval

- `createAgent({allow})` is the only place that can approve a step marked `data-agent-confirm`. Ask a person there. Without `allow`, marked steps are refused with `"Needs a person"`.
- `allow` runs for every step, and `step.confirm` holds the warning on marked ones.
- `registerTools(agent, {allow})` can only refuse more. It runs first and never approves a marked step, so do not repeat the prompt there.

## Three Safety Marks

- `data-agent-confirm="<warning>"`: needs approval, as above. A refused step closes any dialog or menu it opened.
- `data-agent-hidden`: hides the element and its subtree from `snapshot`, `query`, and `act`.
- `data-agent-secret`: redacts `value` as `"[redacted]"` in snapshots, `observe()`, and `createHistory()`, and redacts marked text inside alerts. Password inputs and OTP `PinInput` fields redact automatically.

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
import {createHistory} from '@superslate/ui/agent'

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

- Return `false` from an action to reject it. Return `min` and `max` from `getState`, or options from `getItems`, and the error names them. Throw an `Error` to use your own message.
- Return `{pending: true}` from `getState` while loading, so `act` waits.
- Return `getMessages: () => [{id, text, tone}]` from controls that announce results, so `act` reports them.
