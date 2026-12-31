import {Button, Popover} from '@superslate/ui'

export function Example() {
  return (
    <Popover.Root placement="bottom">
      <Popover.Trigger asChild>
        <Button variant="outline">Rate limit</Button>
      </Popover.Trigger>
      <Popover.Content hasArrow>
        <Popover.Title>API rate limit</Popover.Title>
        <Popover.Description>600 requests per minute.</Popover.Description>
      </Popover.Content>
    </Popover.Root>
  )
}
