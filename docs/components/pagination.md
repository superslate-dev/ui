# Pagination (`pagination`)

Page-range navigation bar with automatic ellipsis calculation and keyboard focus.

## Example

```tsx
import * as React from 'react'
import {Pagination} from '@superslate/ui'

export function Example() {
  const [page, setPage] = React.useState(1)

  return (
    <Pagination count={48} pageSize={10} page={page} onPageChange={next => setPage(next)} />
  )
}
```

## Good to know

- `count` is the total number of items, not pages.
- Nothing renders when all items fit on one page (`pageSize` defaults to 10).

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add pagination`, then import from `<uiDir>/components/pagination/Pagination`.

## Reference

- **Exports:** `Pagination`
- **Agent actions:** `setPage`, `nextPage`, `prevPage`
- **State machine:** @zag-js/pagination
- **Registry JSON:** https://superslate.dev/ui/r/pagination.json

## Types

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

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
