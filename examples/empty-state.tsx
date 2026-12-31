import {Button, EmptyState} from '@superslate/ui'

export function Example() {
  return (
    <EmptyState
      title="No webhook endpoints yet"
      description="Add an HTTPS receiver to get signed events."
      action={<Button size="sm">Create endpoint</Button>}
    />
  )
}
