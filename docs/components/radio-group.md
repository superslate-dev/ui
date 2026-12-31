# Radio Group (`radio-group`)

Single-choice radio group with arrow-key roving selection and option descriptions.

## Example

```tsx
import * as React from 'react'
import {RadioGroup} from '@superslate/ui'

export function Example() {
  const [plan, setPlan] = React.useState('pro')

  return (
    <RadioGroup
      label="Billing plan"
      items={[
        {value: 'starter', label: 'Starter'},
        {value: 'pro', label: 'Pro', description: 'Unlimited projects'},
      ]}
      value={plan}
      onValueChange={next => setPlan(next)}
    />
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add radio-group`, then import from `<uiDir>/components/radio-group/RadioGroup`.

## Reference

- **Exports:** `RadioGroup`
- **Agent actions:** `setValue`, `clear`
- **State machine:** @zag-js/radio-group
- **Registry JSON:** https://superslate.dev/ui/r/radio-group.json

## Types

```ts
export interface RadioGroupOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface RadioGroupProps {
  items: RadioGroupOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails) => void
  orientation?: 'vertical' | 'horizontal'
  disabled?: boolean
  readOnly?: boolean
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
