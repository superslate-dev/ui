# Dialog (`dialog`)

Accessible modal dialog with portal rendering, backdrop, focus trap, and Escape dismissal.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add dialog

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/dialog
- **Exports:** `DialogRoot`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`, `Dialog`
- **Agent actions:** `setOpen`, `press`
- **Registry JSON:** https://superslate.dev/ui/r/dialog.json

## Props

```ts
export interface DialogRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  role?: 'dialog' | 'alertdialog'
  closeOnInteractOutside?: boolean
  closeOnEscape?: boolean
  preventScroll?: boolean
}

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: DialogSize
  showClose?: boolean
  closeLabel?: string
}

export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}
```
