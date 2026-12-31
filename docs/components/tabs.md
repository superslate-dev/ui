# Tabs (`tabs`)

Horizontal or vertical tabbed panels in line and pill styles with roving focus and automatic agent reveal.

## Example

```tsx
import {Tabs} from '@superslate/ui'

export function Example() {
  return (
    <Tabs.Root aria-label="Project" defaultValue="overview">
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="secrets">Secrets</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="overview">Overview panel</Tabs.Content>
      <Tabs.Content value="secrets">Secrets panel</Tabs.Content>
    </Tabs.Root>
  )
}
```

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add tabs`, then import from `<uiDir>/components/tabs`.

## Reference

- **Exports:** `Tabs`, `TabsContent`, `TabsList`, `TabsRoot`, `TabsTrigger`
- **Agent actions:** `setValue`
- **State machine:** @zag-js/tabs
- **Registry JSON:** https://superslate.dev/ui/r/tabs.json

## Types

```ts
export type TabsVariant = 'line' | 'pill'

export interface TabsRootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails) => void
  orientation?: 'horizontal' | 'vertical'
  activationMode?: 'automatic' | 'manual'
  loopFocus?: boolean
  variant?: TabsVariant
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  disabled?: boolean
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
