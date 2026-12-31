# Alert Dialog (`alert-dialog`)

Blocking confirmation modal with role="alertdialog", focus trapping, and agent confirmation support.

## Example

```tsx
import {AlertDialog, Button, toaster} from '@superslate/ui'

export function Example() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button variant="destructive">Revoke API key</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Revoke production key?</AlertDialog.Title>
          <AlertDialog.Description>Requests using this key stop working at once.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel asChild>
            <Button variant="outline">Cancel</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action asChild>
            <Button
              variant="destructive"
              data-agent-confirm="Permanently revokes the production API key"
              onClick={() => toaster.success({title: 'Key revoked'})}
            >
              Revoke key
            </Button>
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}
```

## Good to know

- `AlertDialog.Action` and `AlertDialog.Cancel` run your `onClick`, then close the dialog. Call `event.preventDefault()` in `onClick` to keep it open.
- Put `data-agent-confirm` on the button that does the damage, not on the trigger.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add alert-dialog`, then import from `<uiDir>/components/alert-dialog`.

## Reference

- **Exports:** `AlertDialog`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogHeader`, `AlertDialogRoot`, `AlertDialogTitle`, `AlertDialogTrigger`
- **Agent actions:** `setOpen`, `press`
- **State machine:** @zag-js/dialog
- **Registry JSON:** https://superslate.dev/ui/r/alert-dialog.json

## Types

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
