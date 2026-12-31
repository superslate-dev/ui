import {Button, Tooltip} from '@superslate/ui'

export function Example() {
  return (
    <Tooltip.Root placement="top">
      <Tooltip.Trigger asChild>
        <Button variant="outline">Sync</Button>
      </Tooltip.Trigger>
      <Tooltip.Content>Last synced 2 minutes ago</Tooltip.Content>
    </Tooltip.Root>
  )
}
