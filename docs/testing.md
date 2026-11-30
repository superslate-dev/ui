# Testing Kit (`@superslate/ui/testing`)

Verify accessibility contracts and agent-readiness in Vitest, Jest, or `bun test` with happy-dom / jsdom.

## Check WAI-ARIA Patterns

```ts
import {checkPattern} from '@superslate/ui/testing'

checkPattern(container, 'tabs')
// Patterns: tabs, dialog, alertdialog, accordion, menu, listbox, combobox,
// command, checkbox, switch, radio-group, slider, disclosure, progress
```

## Prove Agent-Readiness

```ts
import {createAgent} from '@superslate/ui/agent'
import {assertAgentReady, resetAgentRegistry} from '@superslate/ui/testing'

const agent = createAgent()
// render your screen...
assertAgentReady(agent, {
  requiredLabels: ['Project name', 'Primary region', 'Save settings'],
  forbiddenLabels: ['Internal debug reset'],
  confirmLabels: ['Delete project'],
})
```

Always call `resetAgentRegistry()` in `afterEach` between tests.
