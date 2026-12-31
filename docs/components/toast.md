# Toast (`toast`)

Stacking notification toasts powered by Zag.js with pause-on-hover and action buttons.

## Example

```tsx
import {Button, Toaster, toaster} from '@superslate/ui'

export function Example() {
  return (
    <>
      <Button onClick={() => toaster.success({title: 'Saved', description: 'Workspace updated.'})}>
        Save
      </Button>
      <Toaster />
    </>
  )
}
```

## Good to know

- Render one `<Toaster />` near the app root, then call `toaster` from anywhere, including outside React.
- Methods: `toaster.success`, `error`, `warning`, `info`, `loading`, `promise`, `update(id, options)`, and `dismiss(id?)`.
- Options include `title`, `description`, `duration`, and `action: {label, onClick}`. Agents read only string titles and descriptions.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add toast`, then import from `<uiDir>/components/toast/Toast` and `<uiDir>/components/toast/toaster`.

## Reference

- **Exports:** `Toaster`, `createToaster`, `toaster`
- **Agent actions:** `dismiss`
- **State machine:** @zag-js/toast
- **Registry JSON:** https://superslate.dev/ui/r/toast.json

## Types

```ts
export type ToastPlacement = zagToast.Placement

export type ToastType = zagToast.Type

export type ToastOptions = zagToast.Options<React.ReactNode>

export interface ToasterProps {
  store?: ToastStore
  label?: string
  className?: string
}

export type ToastStore = zagToast.Store<React.ReactNode>

export type ToasterOptions = zagToast.StoreProps
```
