# Slider (`slider`)

Single or range value slider with keyboard stepping, min/max bounds, and formatted readout.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add slider

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/slider
- **Exports:** `Slider`
- **Agent actions:** `setValue`, `increment`, `decrement`
- **Registry JSON:** https://superslate.dev/ui/r/slider.json

## Props

```ts
export interface SliderProps {
  value?: number[]
  defaultValue?: number[]
  onValueChange?: (value: number[], details: ChangeDetails) => void
  onValueChangeEnd?: (value: number[]) => void
  min?: number
  max?: number
  step?: number
  label?: React.ReactNode
  showValue?: boolean
  formatValue?: (value: number[]) => string
  disabled?: boolean
  readOnly?: boolean
  name?: string
  'aria-label'?: string
  className?: string
}
```
