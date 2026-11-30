# Spinner (`spinner`)

Accessible status spinner with screen-reader label.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add spinner

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Spinner`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/spinner.json

## Props

```ts
export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize
  label?: string
}
```
