# Collapsible (`collapsible`)

Single-section disclosure panel with animated indicator and automatic agent reveal.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add collapsible

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/collapsible
- **Exports:** `CollapsibleRoot`, `CollapsibleTrigger`, `CollapsibleContent`, `Collapsible`
- **Agent actions:** `setOpen`
- **Registry JSON:** https://superslate.dev/ui/r/collapsible.json

## Props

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
```
