# Checkbox (`checkbox`)

Accessible checkbox supporting controlled, uncontrolled, and indeterminate states.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add checkbox

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/checkbox
- **Exports:** `Checkbox`
- **Agent actions:** `setChecked`
- **Registry JSON:** https://superslate.dev/ui/r/checkbox.json

## Props

```ts
export interface CheckboxProps {
  label?: React.ReactNode
  description?: React.ReactNode
  checked?: CheckedState
  defaultChecked?: CheckedState
  onCheckedChange?: (checked: CheckedState, details: ChangeDetails) => void
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string
  className?: string
  'aria-label'?: string
}
```
