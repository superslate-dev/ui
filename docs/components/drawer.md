# Drawer (`drawer`)

Edge-anchored slide-over panel supporting right, left, and bottom sheets.

## Example

```tsx
import {Button, Drawer, Switch} from '@superslate/ui'

export function Example() {
  return (
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <Button variant="outline">Filters</Button>
      </Drawer.Trigger>
      <Drawer.Content side="right" size="md">
        <Drawer.Header>
          <Drawer.Title>Audit log filters</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <Switch label="Only failed events" />
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button>Done</Button>
          </Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add drawer`, then import from `<uiDir>/components/drawer`.

## Reference

- **Exports:** `Drawer`, `DrawerBody`, `DrawerClose`, `DrawerContent`, `DrawerDescription`, `DrawerFooter`, `DrawerHeader`, `DrawerRoot`, `DrawerTitle`, `DrawerTrigger`
- **Agent actions:** `setOpen`, `press`
- **State machine:** @zag-js/dialog
- **Registry JSON:** https://superslate.dev/ui/r/drawer.json

## Types

```ts
export type DrawerSide = 'left' | 'right' | 'bottom'

export type DrawerSize = 'sm' | 'md' | 'lg'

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
