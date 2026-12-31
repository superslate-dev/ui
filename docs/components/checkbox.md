# Checkbox (`checkbox`)

Accessible checkbox supporting controlled, uncontrolled, and indeterminate states.

## Example

```tsx
import * as React from 'react'
import {Checkbox} from '@superslate/ui'

export function Example() {
  const [accepted, setAccepted] = React.useState(false)

  return (
    <Checkbox
      label="Accept the terms"
      checked={accepted}
      onCheckedChange={next => setAccepted(next === true)}
    />
  )
}
```

## Good to know

- `onCheckedChange` can receive `'indeterminate'`, so compare with `=== true` before storing a boolean.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add checkbox`, then import from `<uiDir>/components/checkbox/Checkbox`.

## Reference

- **Exports:** `Checkbox`
- **Agent actions:** `setChecked`
- **State machine:** @zag-js/checkbox
- **Registry JSON:** https://superslate.dev/ui/r/checkbox.json

## Types

```ts
export type CheckedState = boolean | 'indeterminate'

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
