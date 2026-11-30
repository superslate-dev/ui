# Popover (`popover`)

Floating surface anchored to a trigger with arrow support and click-outside dismissal.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add popover

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/popover
- **Exports:** `PopoverRoot`, `PopoverTrigger`, `PopoverContent`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`, `PopoverClose`, `Popover`
- **Agent actions:** `setOpen`, `press`
- **Registry JSON:** https://superslate.dev/ui/r/popover.json

## Props

```ts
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
```
