# Spinner (`spinner`)

Accessible status spinner with screen-reader label.

## Example

```tsx
import {Spinner} from '@superslate/ui'

export function Example() {
  return (
    <Spinner size="md" label="Loading workspace" />
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add spinner`, then import from `<uiDir>/components/spinner/Spinner`.

## Reference

- **Exports:** `Spinner`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/spinner.json

## Types

```ts
export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg'

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize
  label?: string
}
```
