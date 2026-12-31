# Input (`input`)

Text Input and Textarea controls with prefix/suffix slots, Field integration, and automatic password redaction.

## Example

```tsx
import * as React from 'react'
import {Field, Input, Textarea} from '@superslate/ui'

export function Example() {
  const [website, setWebsite] = React.useState('')

  return (
    <>
      <Field.Root>
        <Field.Label>Website</Field.Label>
        <Input
          prefix="https://"
          placeholder="acme.dev"
          value={website}
          onChange={event => setWebsite(event.target.value)}
        />
      </Field.Root>
      <Field.Root>
        <Field.Label>Release notes</Field.Label>
        <Textarea rows={4} />
      </Field.Root>
    </>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add input`, then import from `<uiDir>/components/input/Input`.

## Reference

- **Exports:** `Input`, `Textarea`
- **Agent actions:** `setValue`, `clear`
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/input.json

## Types

```ts
export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  size?: InputSize
  invalid?: boolean
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  ref?: React.Ref<HTMLTextAreaElement>
}
```
