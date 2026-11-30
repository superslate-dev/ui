# Avatar (`avatar`)

User or entity thumbnail with image fallback, deterministic OKLCH initials, and status dot.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add avatar

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Avatar`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/avatar.json

## Props

```ts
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
