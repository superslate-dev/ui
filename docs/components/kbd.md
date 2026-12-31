# Kbd (`kbd`)

Monospace keyboard shortcut keycap.

## Example

```tsx
import {Kbd} from '@superslate/ui'

export function Example() {
  return (
    <span>
      <Kbd>⌘</Kbd> <Kbd>K</Kbd>
    </span>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add kbd`, then import from `<uiDir>/components/kbd/Kbd`.

## Reference

- **Exports:** `Kbd`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/kbd.json

## Types

```ts
export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  size?: 'sm' | 'md'
}
```
