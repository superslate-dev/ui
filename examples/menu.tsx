import {Button, Menu, toaster} from '@superslate/ui'

export function Example() {
  return (
    <Menu.Root aria-label="Maya Lin actions" onSelect={value => toaster.info({title: value})}>
      <Menu.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="Maya Lin actions">•••</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="resend">Resend invite</Menu.Item>
        <Menu.Separator />
        <Menu.Item value="remove" destructive data-agent-confirm="Removes Maya Lin from the workspace">
          Remove member
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  )
}
