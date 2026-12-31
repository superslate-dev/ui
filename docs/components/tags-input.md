# Tags Input (`tags-input`)

Multi-value chip input with inline editing, keyboard deletion, and max tag bounds.

## Example

```tsx
import * as React from 'react'
import {Field, TagsInput} from '@superslate/ui'

export function Example() {
  const [tags, setTags] = React.useState(['beta'])

  return (
    <Field.Root>
      <Field.Label>Release tags</Field.Label>
      <TagsInput value={tags} onValueChange={next => setTags(next)} max={5} />
    </Field.Root>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add tags-input`, then import from `<uiDir>/components/tags-input/TagsInput`.

## Reference

- **Exports:** `TagsInput`
- **Agent actions:** `setValue`, `add`, `remove`, `clear`
- **State machine:** @zag-js/tags-input
- **Registry JSON:** https://superslate.dev/ui/r/tags-input.json

## Types

```ts
export interface TagsInputProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], details: ChangeDetails) => void
  placeholder?: string
  max?: number
  allowOverflow?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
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
