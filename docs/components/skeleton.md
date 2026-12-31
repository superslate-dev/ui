# Skeleton (`skeleton`)

Pulsing loading placeholder in rect, text, and circle variants.

## Example

```tsx
import {Skeleton} from '@superslate/ui'

export function Example() {
  return (
    <>
      <Skeleton variant="circle" width={40} height={40} />
      <Skeleton variant="text" width="80%" />
    </>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add skeleton`, then import from `<uiDir>/components/skeleton/Skeleton`.

## Reference

- **Exports:** `Skeleton`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/skeleton.json

## Types

```ts
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rect' | 'text' | 'circle'
  width?: number | string
  height?: number | string
}
```
