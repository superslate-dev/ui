# Skeleton (`skeleton`)

Pulsing loading placeholder in rect, text, and circle variants.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add skeleton

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Skeleton`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/skeleton.json

## Props

```ts
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rect' | 'text' | 'circle'
  width?: number | string
  height?: number | string
}
```
