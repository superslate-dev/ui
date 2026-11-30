# Build Custom Components with Behaviors + `useAgentControl`

When the product needs a bespoke widget outside the 35 shipped primitives (kanban board, icon picker, timeline scrubber, spatial toolbar, rating), compose tested behaviors from `@superslate/ui/behaviors` and register it with `useAgentControl`.

## Available behaviors (`@superslate/ui/behaviors`)

- **Ranking & search:** `fuzzyScore`, `rankMatches`, `useTypeahead`
- **Focus & 2D navigation:** `useRovingFocus` (single Tab stop + RTL + loop + skip disabled), `spatialMove` (2D grid nearest-neighbor), `useFocusRecovery` (recovers focus when focused item unmounts)
- **Layers & shortcuts:** `useDismissableLayer` (stacked Escape + outside click), `useHotkeys`, `formatShortcut`
- **Screen readers:** `announce(message, 'polite' | 'assertive')`

## Joining the Agent Bridge

```tsx
import * as React from 'react'
import {useAgentControl} from '@superslate/ui/agent'
import {useRovingFocus} from '@superslate/ui/behaviors'

export function StarRating({label, max = 5}: {label: string; max?: number}) {
  const [value, setValue] = React.useState(3)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const roving = useRovingFocus({count: max, activeIndex: value - 1, onActiveIndexChange: i => setValue(i + 1)})

  const agent = useAgentControl({
    component: 'rating',
    elementRef: rootRef,
    getLabel: () => label,
    getState: () => ({value, min: 1, max}),
    actions: {
      setValue: next => {
        const n = Number(next)
        if (!Number.isInteger(n) || n < 1 || n > max) return false
        const prev = value
        setValue(n)
        agent.emit('value', n, prev, 'rating-change')
        return true
      },
    },
  })

  return (
    <div ref={rootRef} role="radiogroup" aria-label={label}>
      {Array.from({length: max}, (_, i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i + 1} onClick={() => setValue(i + 1)} {...roving.getItemProps(i)}>
          {i + 1} ★
        </button>
      ))}
    </div>
  )
}
```
