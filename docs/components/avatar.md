# Avatar (`avatar`)

User or entity thumbnail with image fallback, deterministic OKLCH initials, and status dot.

## Example

```tsx
import {Avatar} from '@superslate/ui'

export function Example() {
  return (
    <Avatar name="Ada Lovelace" size="md" status="online" />
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add avatar`, then import from `<uiDir>/components/avatar/Avatar`.

## Reference

- **Exports:** `Avatar`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/avatar.json

## Types

```ts
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export type AvatarShape = 'circle' | 'rounded'

export type AvatarStatus = 'online' | 'busy' | 'away' | 'offline'

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string | null
  alt?: string
  name?: string
  fallback?: React.ReactNode
  size?: AvatarSize
  shape?: AvatarShape
  status?: AvatarStatus
}
```
