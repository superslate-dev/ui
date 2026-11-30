# Select (`select`)

Custom listbox selector with single and multi-select, typeahead search, and Field wiring.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add select

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/select
- **Exports:** `SelectRoot`, `SelectTrigger`, `SelectContent`, `SelectItem`, `Select`
- **Agent actions:** `setValue`, `clear`, `setOpen`
- **Registry JSON:** https://superslate.dev/ui/r/select.json

## Props

```ts
export interface SelectRootProps<T extends SelectOption = SelectOption> {
  items: T[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], items: T[], details: ChangeDetails) => void
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  multiple?: boolean
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  name?: string
  'aria-label'?: string
  className?: string
  children: React.ReactNode
}

export interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  placeholder?: string
}

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  item: SelectOption
}
```
