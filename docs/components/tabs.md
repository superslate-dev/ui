# Tabs (`tabs`)

Horizontal or vertical tabbed panels in line and pill styles with roving focus and automatic agent reveal.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add tabs

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/tabs
- **Exports:** `TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`, `Tabs`
- **Agent actions:** `setValue`
- **Registry JSON:** https://superslate.dev/ui/r/tabs.json

## Props

```ts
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
```
