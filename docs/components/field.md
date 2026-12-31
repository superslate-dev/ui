# Field (`field`)

Form field wrapper that automatically wires label, description, and error ARIA ids.

## Example

```tsx
import * as React from 'react'
import {Button, Field, Input} from '@superslate/ui'

export function Example() {
  const [slug, setSlug] = React.useState('')
  const [error, setError] = React.useState('')

  return (
    <form
      onSubmit={event => {
        event.preventDefault()
        setError(slug ? '' : 'Enter a workspace slug.')
      }}
    >
      <Field.Root invalid={Boolean(error)} required>
        <Field.Label>Workspace slug</Field.Label>
        <Input prefix="superslate.dev/" value={slug} onChange={event => setSlug(event.target.value)} />
        {error ? (
          <Field.Error>{error}</Field.Error>
        ) : (
          <Field.Description>Lowercase letters and hyphens.</Field.Description>
        )}
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  )
}
```

## Good to know

- `Field.Error` always shows its children, so render it only when there is an error, and set `invalid` on `Field.Root`.
- Labels, errors, and descriptions are wired to `Input`, `Textarea`, `Select`, `Combobox`, `NumberInput`, and `TagsInput`.
- `Checkbox`, `Switch`, `RadioGroup`, `Slider`, and `PinInput` take their own `label` prop instead.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add field`, then import from `<uiDir>/components/field`.

## Reference

- **Exports:** `Field`, `FieldDescription`, `FieldError`, `FieldLabel`, `FieldRoot`, `useFieldContext`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/field.json

## Types

```ts
export interface FieldContextValue {
  id: string
  labelId: string
  descriptionId: string
  errorId: string
  invalid: boolean
  disabled: boolean
  required: boolean
}

export interface FieldControlOptions {
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  'aria-describedby'?: string
}

export interface FieldControlState {
  field: FieldContextValue | null
  isInvalid: boolean
  isDisabled: boolean
  isRequired: boolean
  describedBy: string | undefined
}

export interface FieldRootProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
}

export interface FieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
}
```
