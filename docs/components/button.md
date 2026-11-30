# Button (`button`)

Action trigger with six variants, four sizes, icon slots, loading spinner, and agent press integration.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add button

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Button`
- **Agent actions:** `press`
- **Registry JSON:** https://superslate.dev/ui/r/button.json

## Props

```ts
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  ref?: React.Ref<HTMLButtonElement>
}
```
