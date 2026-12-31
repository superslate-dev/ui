import {AlertDialog, Button, toaster} from '@superslate/ui'

export function Example() {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button variant="destructive">Revoke API key</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Revoke production key?</AlertDialog.Title>
          <AlertDialog.Description>Requests using this key stop working at once.</AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel asChild>
            <Button variant="outline">Cancel</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action asChild>
            <Button
              variant="destructive"
              data-agent-confirm="Permanently revokes the production API key"
              onClick={() => toaster.success({title: 'Key revoked'})}
            >
              Revoke key
            </Button>
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}
