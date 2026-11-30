# Progress (`progress`)

Determinate and indeterminate linear progress meter with semantic status variants.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add progress

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/progress
- **Exports:** `Progress`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/progress.json

## Props

```ts
export interface ProgressProps {
  value: number | null
  min?: number
  max?: number
  label?: React.ReactNode
  showValue?: boolean
  variant?: ProgressVariant
  size?: 'sm' | 'md' | 'lg'
  'aria-label'?: string
  className?: string
}
```
