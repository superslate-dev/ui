# Empty State (`empty-state`)

Zero-data placeholder with optional icon, guidance copy, and primary action.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add empty-state

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `EmptyState`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/empty-state.json

## Props

```ts
export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  compact?: boolean
}
```
