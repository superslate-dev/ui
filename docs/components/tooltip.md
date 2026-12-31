# Tooltip (`tooltip`)

Hover and focus hint anchored to any trigger with configurable delay and arrow.

## Example

```tsx
import {Button, Tooltip} from '@superslate/ui'

export function Example() {
  return (
    <Tooltip.Root placement="top">
      <Tooltip.Trigger asChild>
        <Button variant="outline">Sync</Button>
      </Tooltip.Trigger>
      <Tooltip.Content>Last synced 2 minutes ago</Tooltip.Content>
    </Tooltip.Root>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add tooltip`, then import from `<uiDir>/components/tooltip`.

## Reference

- **Exports:** `Tooltip`, `TooltipContent`, `TooltipRoot`, `TooltipTrigger`
- **Agent actions:** `close`
- **State machine:** @zag-js/tooltip
- **Registry JSON:** https://superslate.dev/ui/r/tooltip.json

## Types

```ts
export type TooltipPlacement = Placement

export interface TooltipRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  disabled?: boolean
  openDelay?: number
  closeDelay?: number
  placement?: TooltipPlacement
  interactive?: boolean
  offset?: number
}

export interface TooltipTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  hasArrow?: boolean
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
