# Drawer (`drawer`)

Edge-anchored slide-over panel supporting right, left, and bottom sheets.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add drawer

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/dialog
- **Exports:** `DrawerRoot`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerBody`, `DrawerFooter`, `DrawerClose`, `Drawer`
- **Agent actions:** `setOpen`, `press`
- **Registry JSON:** https://superslate.dev/ui/r/drawer.json

## Props

```ts
export interface DrawerRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  closeOnInteractOutside?: boolean
  closeOnEscape?: boolean
  preventScroll?: boolean
}

export interface DrawerTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export interface DrawerContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: DrawerSide
  size?: DrawerSize
  showClose?: boolean
  closeLabel?: string
}

export interface DrawerCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}
```
