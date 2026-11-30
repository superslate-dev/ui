# Input (`input`)

Text Input and Textarea controls with prefix/suffix slots, Field integration, and automatic password redaction.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add input

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Input`, `Textarea`
- **Agent actions:** `setValue`, `clear`
- **Registry JSON:** https://superslate.dev/ui/r/input.json

## Props

```ts
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  size?: InputSize
  invalid?: boolean
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  ref?: React.Ref<HTMLTextAreaElement>
}
```
