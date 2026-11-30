# Accordion (`accordion`)

Vertically stacked disclosure sections powered by Zag.js.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add accordion

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/accordion
- **Exports:** `AccordionRoot`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`, `Accordion`
- **Agent actions:** `setValue`, `expand`, `collapse`
- **Registry JSON:** https://superslate.dev/ui/r/accordion.json

## Props

```ts
export interface AccordionRootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], details: ChangeDetails) => void
  multiple?: boolean
  collapsible?: boolean
  disabled?: boolean
  variant?: 'default' | 'bordered'
}

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  disabled?: boolean
}
```
