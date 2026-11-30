# Field (`field`)

Form field wrapper that automatically wires label, description, and error ARIA ids.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add field

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `FieldRoot`, `FieldLabel`, `FieldDescription`, `FieldError`, `Field`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/field.json

## Props

```ts
export interface FieldRootProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
}

export interface FieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
}
```
