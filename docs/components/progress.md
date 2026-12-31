# Progress (`progress`)

Determinate and indeterminate linear progress meter with semantic status variants.

## Example

```tsx
import {Progress} from '@superslate/ui'

export function Example() {
  return (
    <Progress label="Import" value={68} showValue />
  )
}
```

## Good to know

- Pass `value={null}` for an indeterminate bar.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add progress`, then import from `<uiDir>/components/progress/Progress`.

## Reference

- **Exports:** `Progress`
- **Agent actions:** none
- **State machine:** @zag-js/progress
- **Registry JSON:** https://superslate.dev/ui/r/progress.json

## Types

```ts
export type ProgressVariant = 'default' | 'success' | 'warning' | 'destructive'

export interface ProgressProps {
  value: number | null
  min?: number
  max?: number
  label?: React.ReactNode
  showValue?: boolean
  variant?: ProgressVariant
  size?: 'sm' | 'md' | 'lg'
  'aria-label'?: string
  className?: string
}
```
