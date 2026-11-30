# Pagination (`pagination`)

Page-range navigation bar with automatic ellipsis calculation and keyboard focus.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add pagination

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/pagination
- **Exports:** `Pagination`
- **Agent actions:** `setPage`, `nextPage`, `prevPage`
- **Registry JSON:** https://superslate.dev/ui/r/pagination.json

## Props

```ts
export interface PaginationProps {
  count: number
  pageSize?: number
  page?: number
  defaultPage?: number
  siblingCount?: number
  onPageChange?: (page: number, details: ChangeDetails) => void
  prevLabel?: string
  nextLabel?: string
  'aria-label'?: string
  className?: string
}
```
