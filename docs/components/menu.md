# Menu (`menu`)

Dropdown action menu with arrow-key navigation, groups, shortcuts, row-scoped agent resolution, and destructive items.

## Example

```tsx
import {Button, Menu, toaster} from '@superslate/ui'

export function Example() {
  return (
    <Menu.Root aria-label="Maya Lin actions" onSelect={value => toaster.info({title: value})}>
      <Menu.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="Maya Lin actions">•••</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="resend">Resend invite</Menu.Item>
        <Menu.Separator />
        <Menu.Item value="remove" destructive data-agent-confirm="Removes Maya Lin from the workspace">
          Remove member
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  )
}
```

## Good to know

- Give an icon-only trigger its own `aria-label`. `aria-label` on `Menu.Root` names the open menu.
- `onSelect` on `Menu.Root` receives the item `value`. `onSelect` on `Menu.Item` receives nothing.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add menu`, then import from `<uiDir>/components/menu`.

## Reference

- **Exports:** `Menu`, `MenuContent`, `MenuGroup`, `MenuItem`, `MenuRoot`, `MenuSeparator`, `MenuTrigger`
- **Agent actions:** `setOpen`, `press`
- **State machine:** @zag-js/menu
- **Registry JSON:** https://superslate.dev/ui/r/menu.json

## Types

```ts
export type MenuPlacement =
  | 'bottom-start'
  | 'bottom'
  | 'bottom-end'
  | 'top-start'
  | 'top'
  | 'top-end'
  | 'right-start'
  | 'left-start'

export interface MenuRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  onSelect?: (value: string, details: ChangeDetails) => void
  placement?: MenuPlacement
  loopFocus?: boolean
  closeOnSelect?: boolean
  'aria-label'?: string
}

export interface MenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export interface MenuItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  value: string
  disabled?: boolean
  destructive?: boolean
  icon?: React.ReactNode
  shortcut?: React.ReactNode
  onSelect?: () => void
}

export interface MenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
