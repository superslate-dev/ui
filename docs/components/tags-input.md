# Tags Input (`tags-input`)

Multi-value chip input with inline editing, keyboard deletion, and max tag bounds.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add tags-input

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/tags-input
- **Exports:** `TagsInput`
- **Agent actions:** `setValue`, `add`, `remove`, `clear`
- **Registry JSON:** https://superslate.dev/ui/r/tags-input.json

## Props

```ts
export interface TagsInputProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], details: ChangeDetails) => void
  placeholder?: string
  max?: number
  allowOverflow?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  name?: string
  label?: React.ReactNode
  'aria-label'?: string
  className?: string
}
```
