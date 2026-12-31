# Badge (`badge`)

Compact status and category tag with semantic color tokens.

## Example

```tsx
import {Badge} from '@superslate/ui'

export function Example() {
  return (
    <>
      <Badge variant="success" dot>Active</Badge>
      <Badge variant="outline" size="sm">Invited</Badge>
    </>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add badge`, then import from `<uiDir>/components/badge/Badge`.

## Reference

- **Exports:** `Badge`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/badge.json

## Types

```ts
export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'info'

export type BadgeSize = 'sm' | 'md'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
}
```
