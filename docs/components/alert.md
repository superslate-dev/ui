# Alert (`alert`)

Inline feedback callout with semantic status variants and optional dismiss trigger.

## Example

```tsx
import {Alert} from '@superslate/ui'

export function Example() {
  return (
    <Alert
      variant="destructive"
      title="Card declined"
      description="Update the payment method and try again."
    />
  )
}
```

## Good to know

- Agents always see the text of a mounted alert, and `act` reports alerts that appear during a task.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add alert`, then import from `<uiDir>/components/alert/Alert`.

## Reference

- **Exports:** `Alert`, `AlertDescription`, `AlertTitle`
- **Agent actions:** `dismiss`, `close`
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/alert.json

## Types

```ts
export type AlertVariant = 'info' | 'success' | 'warning' | 'destructive'

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant
  title?: React.ReactNode
  description?: React.ReactNode
  onClose?: () => void
  closeLabel?: string
  icon?: React.ReactNode | false
}
```
