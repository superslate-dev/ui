# Accordion (`accordion`)

Vertically stacked disclosure sections powered by Zag.js.

## Example

```tsx
import {Accordion} from '@superslate/ui'

export function Example() {
  return (
    <Accordion.Root aria-label="Questions" variant="bordered" defaultValue={['refunds']}>
      <Accordion.Item value="refunds">
        <Accordion.Trigger>What is the refund window?</Accordion.Trigger>
        <Accordion.Content>14 days from purchase.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="seats">
        <Accordion.Trigger>Can I add seats later?</Accordion.Trigger>
        <Accordion.Content>Yes, at any time.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}
```

## Good to know

- `value` is an array of open item values, even when only one can be open.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add accordion`, then import from `<uiDir>/components/accordion`.

## Reference

- **Exports:** `Accordion`, `AccordionContent`, `AccordionItem`, `AccordionRoot`, `AccordionTrigger`
- **Agent actions:** `setValue`, `expand`, `collapse`
- **State machine:** @zag-js/accordion
- **Registry JSON:** https://superslate.dev/ui/r/accordion.json

## Types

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
