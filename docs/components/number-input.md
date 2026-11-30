# Number Input (`number-input`)

Bounded numeric input with increment/decrement steppers, min/max clamping, and Field wiring.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add number-input

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/number-input
- **Exports:** `NumberInput`
- **Agent actions:** `setValue`, `increment`, `decrement`, `clear`
- **Registry JSON:** https://superslate.dev/ui/r/number-input.json

## Props

```ts
export interface NumberInputProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valueAsNumber: number, details: ChangeDetails) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  required?: boolean
  placeholder?: string
  name?: string
  'aria-label'?: string
  className?: string
}
```
