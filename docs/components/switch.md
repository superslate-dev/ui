# Switch (`switch`)

Binary toggle switch with sm, md, and lg sizes plus label and description.

## Example

```tsx
import * as React from 'react'
import {Switch} from '@superslate/ui'

export function Example() {
  const [digest, setDigest] = React.useState(true)

  return (
    <Switch label="Weekly digest" checked={digest} onCheckedChange={next => setDigest(next)} />
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add switch`, then import from `<uiDir>/components/switch/Switch`.

## Reference

- **Exports:** `Switch`
- **Agent actions:** `setChecked`
- **State machine:** @zag-js/switch
- **Registry JSON:** https://superslate.dev/ui/r/switch.json

## Types

```ts
export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean, details: ChangeDetails) => void
  size?: 'sm' | 'md' | 'lg'
  label?: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string | number
  className?: string
  'aria-label'?: string
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
