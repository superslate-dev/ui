# Button (`button`)

Action trigger with six variants, four sizes, icon slots, loading spinner, and agent press integration.

## Example

```tsx
import * as React from 'react'
import {Button} from '@superslate/ui'

export function Example() {
  const [saving, setSaving] = React.useState(false)

  return (
    <Button
      isLoading={saving}
      onClick={async () => {
        setSaving(true)
        await fetch('/api/workspace', {method: 'POST'}).finally(() => setSaving(false))
      }}
    >
      Save settings
    </Button>
  )
}
```

## Good to know

- `type` defaults to `button`. Set `type="submit"` inside a form.
- `isLoading` disables the button and marks it as pending, so `act` waits for it before reporting back.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add button`, then import from `<uiDir>/components/button/Button` and `<uiDir>/components/button/button-class-name`.

## Reference

- **Exports:** `Button`, `buttonClassName`
- **Agent actions:** `press`
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/button.json

## Types

```ts
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  ref?: React.Ref<HTMLButtonElement>
}

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'
```
