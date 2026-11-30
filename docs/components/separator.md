# Separator (`separator`)

Horizontal or vertical hairline divider with optional semantic separator role.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add separator

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Separator`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/separator.json

## Props

```ts
export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}
```
