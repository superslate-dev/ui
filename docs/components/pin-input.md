# Pin Input (`pin-input`)

Multi-slot OTP / verification code input with paste handling and automatic agent secret redaction.

## Example

```tsx
import {PinInput, toaster} from '@superslate/ui'

export function Example() {
  return (
    <PinInput
      label="Verification code"
      length={6}
      type="numeric"
      otp
      onValueComplete={() => toaster.success({title: 'Code entered'})}
    />
  )
}
```

## Good to know

- `value` is an array with one character per slot. `onValueComplete` also receives the joined string.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add pin-input`, then import from `<uiDir>/components/pin-input/PinInput`.

## Reference

- **Exports:** `PinInput`
- **Agent actions:** `setValue`, `clear`
- **State machine:** @zag-js/pin-input
- **Registry JSON:** https://superslate.dev/ui/r/pin-input.json

## Types

```ts
export interface PinInputProps {
  length?: number
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], valueAsString: string, details: ChangeDetails) => void
  onValueComplete?: (value: string[], valueAsString: string) => void
  type?: 'alphanumeric' | 'numeric' | 'alphabetic'
  otp?: boolean
  mask?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  placeholder?: string
  name?: string
  label?: React.ReactNode
  'aria-label'?: string
  className?: string
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
