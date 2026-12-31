# Collapsible (`collapsible`)

Single-section disclosure panel with animated indicator and automatic agent reveal.

## Example

```tsx
import {Collapsible, Switch} from '@superslate/ui'

export function Example() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>Advanced options</Collapsible.Trigger>
      <Collapsible.Content>
        <Switch label="Verbose logs" />
      </Collapsible.Content>
    </Collapsible.Root>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add collapsible`, then import from `<uiDir>/components/collapsible`.

## Reference

- **Exports:** `Collapsible`, `CollapsibleContent`, `CollapsibleRoot`, `CollapsibleTrigger`
- **Agent actions:** `setOpen`
- **State machine:** @zag-js/collapsible
- **Registry JSON:** https://superslate.dev/ui/r/collapsible.json

## Types

```ts
export interface CollapsibleRootProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  disabled?: boolean
}

export interface CollapsibleTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  showIndicator?: boolean
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
