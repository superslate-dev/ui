# Alert (`alert`)

Inline feedback callout with semantic status variants and optional dismiss trigger.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add alert

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Alert`, `AlertTitle`, `AlertDescription`
- **Agent actions:** `dismiss`, `close`
- **Registry JSON:** https://superslate.dev/ui/r/alert.json

## Props

```ts
export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant
  title?: React.ReactNode
  description?: React.ReactNode
  onClose?: () => void
  closeLabel?: string
  icon?: React.ReactNode | false
}
```
