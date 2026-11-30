# Command (`command`)

Fuzzy-ranked command palette built on @superslate/ui/behaviors with keyboard navigation and screen-reader announcements.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add command

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Command`
- **Agent actions:** `setQuery`, `clear`, `run`
- **Registry JSON:** https://superslate.dev/ui/r/command.json

## Props

```ts
export interface CommandProps {
  items: CommandItem[]
  onSelect?: (item: CommandItem, details: ChangeDetails) => void
  placeholder?: string
  emptyText?: string
  label?: string
  'aria-label'?: string
  className?: string
}
```
