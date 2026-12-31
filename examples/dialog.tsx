import * as React from 'react'
import {Button, Dialog, Field, Input} from '@superslate/ui'

export function Example() {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog.Root open={open} onOpenChange={next => setOpen(next)}>
      <Dialog.Trigger asChild>
        <Button>Edit workspace</Button>
      </Dialog.Trigger>
      <Dialog.Content size="md">
        <Dialog.Header>
          <Dialog.Title>Workspace profile</Dialog.Title>
          <Dialog.Description>Shown to everyone on your team.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <Field.Root>
            <Field.Label>Name</Field.Label>
            <Input defaultValue="Acme" />
          </Field.Root>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="outline">Cancel</Button>
          </Dialog.Close>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  )
}
