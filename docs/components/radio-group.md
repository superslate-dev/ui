# Radio Group (`radio-group`)

Single-choice radio group with arrow-key roving selection and option descriptions.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add radio-group

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/radio-group
- **Exports:** `RadioGroup`
- **Agent actions:** `setValue`, `clear`
- **Registry JSON:** https://superslate.dev/ui/r/radio-group.json

## Props

```ts
export interface RadioGroupProps {
  items: RadioGroupOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails) => void
  orientation?: 'vertical' | 'horizontal'
  disabled?: boolean
  readOnly?: boolean
  name?: string
  label?: React.ReactNode
  'aria-label'?: string
  className?: string
}
```
