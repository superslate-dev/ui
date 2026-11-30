# Switch (`switch`)

Binary toggle switch with sm, md, and lg sizes plus label and description.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add switch

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/switch
- **Exports:** `Switch`
- **Agent actions:** `setChecked`
- **Registry JSON:** https://superslate.dev/ui/r/switch.json

## Props

```ts
export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean, details: ChangeDetails) => void
  size?: 'sm' | 'md' | 'lg'
  label?: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string | number
  className?: string
  'aria-label'?: string
}
```
