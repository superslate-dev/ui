import * as React from 'react'
import {Pagination} from '@superslate/ui'

export function Example() {
  const [page, setPage] = React.useState(1)

  return (
    <Pagination count={48} pageSize={10} page={page} onPageChange={next => setPage(next)} />
  )
}
