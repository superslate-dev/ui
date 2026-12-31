import {Button, Drawer, Switch} from '@superslate/ui'

export function Example() {
  return (
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <Button variant="outline">Filters</Button>
      </Drawer.Trigger>
      <Drawer.Content side="right" size="md">
        <Drawer.Header>
          <Drawer.Title>Audit log filters</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <Switch label="Only failed events" />
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close asChild>
            <Button>Done</Button>
          </Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
