# Pin Input (`pin-input`)

Multi-slot OTP / verification code input with paste handling and automatic agent secret redaction.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add pin-input

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/pin-input
- **Exports:** `PinInput`
- **Agent actions:** `setValue`, `clear`
- **Registry JSON:** https://superslate.dev/ui/r/pin-input.json

## Props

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
```
