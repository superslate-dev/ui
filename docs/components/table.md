# Table (`table`)

Semantic data table with sortable headers, sticky header, row selection styling, and keyboard-scrollable overflow.

## Example

```tsx
import * as React from 'react'
import {Table, type TableSort} from '@superslate/ui'

const MEMBERS = [
  {name: 'Maya Lin', role: 'Admin', seats: 12},
  {name: 'Devon Brooks', role: 'Member', seats: 3},
]

export function Example() {
  const [sort, setSort] = React.useState<TableSort>('none')
  const rows = [...MEMBERS]
  if (sort !== 'none') rows.sort((a, b) => (sort === 'ascending' ? a.seats - b.seats : b.seats - a.seats))

  return (
    <Table.Root aria-label="Members" variant="bordered">
      <Table.Header>
        <Table.Row>
          <Table.Head>Name</Table.Head>
          <Table.Head>Role</Table.Head>
          <Table.Head align="end" sort={sort} onSortChange={next => setSort(next)}>
            Seats
          </Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map(member => (
          <Table.Row key={member.name}>
            <Table.Head scope="row">{member.name}</Table.Head>
            <Table.Cell>{member.role}</Table.Cell>
            <Table.Cell align="end">{member.seats}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  )
}
```

## Good to know

- The table does not sort, filter, or page your data. `onSortChange` tells you the next order, and you sort the rows.
- Pass `onSortChange` to make a `Table.Head` sortable. Give `sort` to the sorted column only.
- Use `Table.Head scope="row"` for the cell that names each row.
- `className` and `maxHeight` go on the scroll container. Other props go on the `<table>`. `stickyHeader` needs a `maxHeight`.
- Agents find a sortable header as "Sort by <column>" and set it to `ascending`, `descending`, or `none`. They reach controls inside a row by the text of that row.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add table`, then import from `<uiDir>/components/table`.

## Reference

- **Exports:** `Table`, `TableBody`, `TableCaption`, `TableCell`, `TableFooter`, `TableHead`, `TableHeader`, `TableRoot`, `TableRow`
- **Agent actions:** `setValue`, `press`
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/table.json

## Types

```ts
export type TableSort = 'ascending' | 'descending' | 'none'

export type TableAlign = 'start' | 'center' | 'end'

export interface TableRootProps extends React.TableHTMLAttributes<HTMLTableElement> {
  variant?: 'default' | 'bordered'
  size?: 'sm' | 'md'
  stickyHeader?: boolean
  maxHeight?: React.CSSProperties['maxHeight']
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean
}

export interface TableHeadProps extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: TableAlign
  sort?: TableSort
  onSortChange?: (sort: TableSort, details: ChangeDetails) => void
}

export interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: TableAlign
}

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}
```
