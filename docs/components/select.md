# Select (`select`)

Custom listbox selector with single and multi-select, typeahead search, and Field wiring.

## Example

```tsx
import * as React from 'react'
import {Field, Select} from '@superslate/ui'

const REGIONS = [
  {label: 'US East', value: 'us-east'},
  {label: 'AP South', value: 'ap-south'},
]

export function Example() {
  const [region, setRegion] = React.useState<string[]>([])

  return (
    <Field.Root>
      <Field.Label>Primary region</Field.Label>
      <Select.Root items={REGIONS} value={region} onValueChange={next => setRegion(next)}>
        <Select.Trigger placeholder="Pick a region" />
        <Select.Content />
      </Select.Root>
    </Field.Root>
  )
}
```

## Good to know

- `value` is an array of option values, even for a single choice. Use `[]` for no selection.
- `Select.Trigger` shows the selected label by itself, and `Select.Content` lists `items` by itself.
- Name it with `Field.Label`, or with `aria-label` on `Select.Root` when there is no `Field`.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add select`, then import from `<uiDir>/components/select`.

## Reference

- **Exports:** `Select`, `SelectContent`, `SelectItem`, `SelectRoot`, `SelectTrigger`
- **Agent actions:** `setValue`, `clear`, `setOpen`
- **State machine:** @zag-js/select
- **Registry JSON:** https://superslate.dev/ui/r/select.json

## Types

```ts
export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export interface SelectRootProps<T extends SelectOption = SelectOption> {
  items: T[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], items: T[], details: ChangeDetails) => void
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  multiple?: boolean
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  name?: string
  'aria-label'?: string
  className?: string
  children: React.ReactNode
}

export interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  placeholder?: string
}

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  item: SelectOption
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
