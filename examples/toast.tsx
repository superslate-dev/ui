import {Button, Toaster, toaster} from '@superslate/ui'

export function Example() {
  return (
    <>
      <Button onClick={() => toaster.success({title: 'Saved', description: 'Workspace updated.'})}>
        Save
      </Button>
      <Toaster />
    </>
  )
}
