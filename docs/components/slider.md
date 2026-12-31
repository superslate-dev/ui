# Slider (`slider`)

Single or range value slider with keyboard stepping, min/max bounds, and formatted readout.

## Example

```tsx
import * as React from 'react'
import {Slider} from '@superslate/ui'

export function Example() {
  const [concurrency, setConcurrency] = React.useState([6])

  return (
    <Slider
      label="Worker concurrency"
      min={1}
      max={16}
      value={concurrency}
      onValueChange={next => setConcurrency(next)}
      showValue
    />
  )
}
```

## Good to know

- `value` is an array: one number for a single thumb, two for a range.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add slider`, then import from `<uiDir>/components/slider/Slider`.

## Reference

- **Exports:** `Slider`
- **Agent actions:** `setValue`, `increment`, `decrement`
- **State machine:** @zag-js/slider
- **Registry JSON:** https://superslate.dev/ui/r/slider.json

## Types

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
