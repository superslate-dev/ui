import * as React from 'react'
import {Checkbox} from '@superslate/ui'

export function Example() {
  const [accepted, setAccepted] = React.useState(false)

  return (
    <Checkbox
      label="Accept the terms"
      checked={accepted}
      onCheckedChange={next => setAccepted(next === true)}
    />
  )
}
