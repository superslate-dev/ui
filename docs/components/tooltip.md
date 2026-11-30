# Tooltip (`tooltip`)

Hover and focus hint anchored to any trigger with configurable delay and arrow.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add tooltip

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/tooltip
- **Exports:** `TooltipRoot`, `TooltipTrigger`, `TooltipContent`, `Tooltip`
- **Agent actions:** `close`
- **Registry JSON:** https://superslate.dev/ui/r/tooltip.json

## Props

```ts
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
```
