# Menu (`menu`)

Dropdown action menu with arrow-key navigation, groups, shortcuts, row-scoped agent resolution, and destructive items.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add menu

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/menu
- **Exports:** `MenuRoot`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuSeparator`, `MenuGroup`, `Menu`
- **Agent actions:** `setOpen`, `press`
- **Registry JSON:** https://superslate.dev/ui/r/menu.json

## Props

```ts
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
```
