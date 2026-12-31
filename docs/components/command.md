# Command (`command`)

Fuzzy-ranked command palette built on @superslate/ui/behaviors with keyboard navigation and screen-reader announcements.

## Example

```tsx
import {Command, toaster} from '@superslate/ui'

const COMMANDS = [
  {value: 'deploy', label: 'Deploy to production', group: 'Release', keywords: ['ship']},
  {value: 'logs', label: 'Open logs', group: 'Debug', shortcut: '⌘L'},
]

export function Example() {
  return (
    <Command
      label="Workspace commands"
      items={COMMANDS}
      onSelect={item => toaster.info({title: `Running ${item.label}`})}
    />
  )
}
```

## Good to know

- `shortcut` is display text only. Bind the keys with `useHotkeys` from `@superslate/ui/behaviors`.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add command`, then import from `<uiDir>/components/command/Command`.

## Reference

- **Exports:** `Command`
- **Agent actions:** `setQuery`, `clear`, `run`
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/command.json

## Types

```ts
export interface CommandItem {
  value: string
  label: string
  group?: string
  keywords?: string[]
  shortcut?: string
  disabled?: boolean
  onSelect?: () => void
}

export interface CommandProps {
  items: CommandItem[]
  onSelect?: (item: CommandItem, details: ChangeDetails) => void
  placeholder?: string
  emptyText?: string
  label?: string
  'aria-label'?: string
  className?: string
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
