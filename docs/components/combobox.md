# Combobox (`combobox`)

Searchable autocomplete selector with single/multi-select, clear trigger, and Field wiring.

## Example

```tsx
import * as React from 'react'
import {Combobox, Field} from '@superslate/ui'

const RUNTIMES = [
  {label: 'Cloudflare Workers', value: 'workers'},
  {label: 'Bun', value: 'bun'},
]

export function Example() {
  const [runtime, setRuntime] = React.useState<string[]>([])

  return (
    <Field.Root>
      <Field.Label>Runtime</Field.Label>
      <Combobox items={RUNTIMES} value={runtime} onValueChange={next => setRuntime(next)} clearable />
    </Field.Root>
  )
}
```

## Good to know

- `value` is an array of option values, even for a single choice. Use `[]` for no selection.
- Name it with `Field.Label`, or with `aria-label` when there is no `Field`.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add combobox`, then import from `<uiDir>/components/combobox/Combobox`.

## Reference

- **Exports:** `Combobox`
- **Agent actions:** `setValue`, `setInputValue`, `clear`, `setOpen`
- **State machine:** @zag-js/combobox
- **Registry JSON:** https://superslate.dev/ui/r/combobox.json

## Types

```ts
export interface ComboboxOption {
  label: string
  value: string
  disabled?: boolean
}

export interface ComboboxProps<T extends ComboboxOption = ComboboxOption> {
  items: T[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], items: T[], details: ChangeDetails) => void
  inputValue?: string
  onInputValueChange?: (inputValue: string) => void
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  placeholder?: string
  emptyText?: string
  multiple?: boolean
  clearable?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  required?: boolean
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
