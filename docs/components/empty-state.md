# Empty State (`empty-state`)

Zero-data placeholder with optional icon, guidance copy, and primary action.

## Example

```tsx
import {Button, EmptyState} from '@superslate/ui'

export function Example() {
  return (
    <EmptyState
      title="No webhook endpoints yet"
      description="Add an HTTPS receiver to get signed events."
      action={<Button size="sm">Create endpoint</Button>}
    />
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add empty-state`, then import from `<uiDir>/components/empty-state/EmptyState`.

## Reference

- **Exports:** `EmptyState`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/empty-state.json

## Types

```ts
export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  compact?: boolean
}
```
