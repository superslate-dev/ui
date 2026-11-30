# Combobox (`combobox`)

Searchable autocomplete selector with single/multi-select, clear trigger, and Field wiring.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add combobox

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/combobox
- **Exports:** `Combobox`
- **Agent actions:** `setValue`, `setInputValue`, `clear`, `setOpen`
- **Registry JSON:** https://superslate.dev/ui/r/combobox.json

## Props

```ts
export interface ComboboxProps<T extends ComboboxOption = ComboboxOption> {
  items: T[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], items: T[], details: ChangeDetails) => void
  inputValue?: string
  onInputValueChange?: (inputValue: string) => void
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  placeholder?: string
  emptyText?: string
  multiple?: boolean
  clearable?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  required?: boolean
  name?: string
  'aria-label'?: string
  className?: string
}
```
