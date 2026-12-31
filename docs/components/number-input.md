# Number Input (`number-input`)

Bounded numeric input with increment/decrement steppers, min/max clamping, and Field wiring.

## Example

```tsx
import * as React from 'react'
import {Field, NumberInput} from '@superslate/ui'

export function Example() {
  const [seats, setSeats] = React.useState('5')

  return (
    <Field.Root>
      <Field.Label>Seats</Field.Label>
      <NumberInput min={1} max={50} value={seats} onValueChange={next => setSeats(next)} />
    </Field.Root>
  )
}
```

## Good to know

- `value` is a string. `onValueChange` receives the string first, then the number.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add number-input`, then import from `<uiDir>/components/number-input/NumberInput`.

## Reference

- **Exports:** `NumberInput`
- **Agent actions:** `setValue`, `increment`, `decrement`, `clear`
- **State machine:** @zag-js/number-input
- **Registry JSON:** https://superslate.dev/ui/r/number-input.json

## Types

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
