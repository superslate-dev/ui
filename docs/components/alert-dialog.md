# Alert Dialog (`alert-dialog`)

Blocking confirmation modal with role="alertdialog", focus trapping, and agent confirmation support.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add alert-dialog

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/dialog
- **Exports:** `AlertDialogRoot`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogCancel`, `AlertDialogAction`, `AlertDialog`
- **Agent actions:** `setOpen`, `press`
- **Registry JSON:** https://superslate.dev/ui/r/alert-dialog.json

## Props

```ts
export interface AlertDialogRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
}

export interface AlertDialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export interface AlertDialogActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}
```
