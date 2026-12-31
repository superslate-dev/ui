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
