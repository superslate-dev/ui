import * as React from 'react'
import {Button} from '@superslate/ui'

export function Example() {
  const [saving, setSaving] = React.useState(false)

  return (
    <Button
      isLoading={saving}
      onClick={async () => {
        setSaving(true)
        await fetch('/api/workspace', {method: 'POST'}).finally(() => setSaving(false))
      }}
    >
      Save settings
    </Button>
  )
}
