# Kbd (`kbd`)

Monospace keyboard shortcut keycap.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add kbd

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Kbd`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/kbd.json

## Props

```ts
export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  size?: 'sm' | 'md'
}
```
