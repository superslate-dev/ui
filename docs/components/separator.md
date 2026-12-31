# Separator (`separator`)

Horizontal or vertical hairline divider with optional semantic separator role.

## Example

```tsx
import {Separator} from '@superslate/ui'

export function Example() {
  return (
    <Separator />
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add separator`, then import from `<uiDir>/components/separator/Separator`.

## Reference

- **Exports:** `Separator`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/separator.json

## Types

```ts
export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}
```
