# Popover (`popover`)

Floating surface anchored to a trigger with arrow support and click-outside dismissal.

## Example

```tsx
import {Button, Popover} from '@superslate/ui'

export function Example() {
  return (
    <Popover.Root placement="bottom">
      <Popover.Trigger asChild>
        <Button variant="outline">Rate limit</Button>
      </Popover.Trigger>
      <Popover.Content hasArrow>
        <Popover.Title>API rate limit</Popover.Title>
        <Popover.Description>600 requests per minute.</Popover.Description>
      </Popover.Content>
    </Popover.Root>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add popover`, then import from `<uiDir>/components/popover`.

## Reference

- **Exports:** `Popover`, `PopoverClose`, `PopoverContent`, `PopoverDescription`, `PopoverHeader`, `PopoverRoot`, `PopoverTitle`, `PopoverTrigger`
- **Agent actions:** `setOpen`, `press`
- **State machine:** @zag-js/popover
- **Registry JSON:** https://superslate.dev/ui/r/popover.json

## Types

```ts
export type PopoverPlacement = Placement

export interface PopoverRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  placement?: PopoverPlacement
  offset?: number
  modal?: boolean
  portalled?: boolean
}

export interface PopoverTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  hasArrow?: boolean
}

export interface PopoverCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
