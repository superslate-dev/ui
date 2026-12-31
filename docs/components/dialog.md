# Dialog (`dialog`)

Accessible modal dialog with portal rendering, backdrop, focus trap, and Escape dismissal.

## Example

```tsx
import * as React from 'react'
import {Button, Dialog, Field, Input} from '@superslate/ui'

export function Example() {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog.Root open={open} onOpenChange={next => setOpen(next)}>
      <Dialog.Trigger asChild>
        <Button>Edit workspace</Button>
      </Dialog.Trigger>
      <Dialog.Content size="md">
        <Dialog.Header>
          <Dialog.Title>Workspace profile</Dialog.Title>
          <Dialog.Description>Shown to everyone on your team.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <Field.Root>
            <Field.Label>Name</Field.Label>
            <Input defaultValue="Acme" />
          </Field.Root>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="outline">Cancel</Button>
          </Dialog.Close>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  )
}
```

## Good to know

- Only `Dialog.Close` closes the dialog by itself. For a save button, control `open` and close it when the save succeeds.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add dialog`, then import from `<uiDir>/components/dialog`.

## Reference

- **Exports:** `Dialog`, `DialogBody`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogFooter`, `DialogHeader`, `DialogRoot`, `DialogTitle`, `DialogTrigger`
- **Agent actions:** `setOpen`, `press`
- **State machine:** @zag-js/dialog
- **Registry JSON:** https://superslate.dev/ui/r/dialog.json

## Types

```ts
export type DialogSize = 'sm' | 'md' | 'lg'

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
