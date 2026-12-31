# Verify Accessibility & Agent-Readiness

Every screen built with `@superslate/ui` should ship with an agent-readiness test, and every custom component should pass WAI-ARIA pattern verification.

## Agent-readiness test

```tsx
import {createAgent} from '@superslate/ui/agent'
import {assertAgentReady, resetAgentRegistry} from '@superslate/ui/testing'

afterEach(() => {
  resetAgentRegistry()
})

test('agent can read and update settings safely', async () => {
  const agent = createAgent({allow: step => !step.confirm})
  // mount <SettingsScreen /> in happy-dom / jsdom...

  assertAgentReady(agent, {
    requiredLabels: ['Project name', 'Primary region', 'Save settings'],
    forbiddenLabels: ['Internal debug reset'],
  })

  const res = await agent.act({
    steps: [
      {ref: 'Project name', action: 'setValue', args: ['Atlas']},
      {ref: 'Primary region', action: 'setValue', args: ['EU Central (Frankfurt)']},
      {ref: 'Project name', action: 'expect', args: ['Atlas']},
      {ref: 'Save settings', action: 'press'},
    ],
  })
  expect(res.ok, res.error?.message).toBe(true)
})
```

## WAI-ARIA pattern check

```ts
import {checkPattern} from '@superslate/ui/testing'

checkPattern(container, 'tabs')
checkPattern(container, 'command')
```

Always confirm that `data-agent-confirm` controls fail when unapproved and succeed when `createAgent({allow})` returns `true`.

Do not wrap `agent.act` in React's `act` when the UI updates from a timer or a request. React holds those updates until its `act` ends, so the bridge would wait for `settleTimeout`.
