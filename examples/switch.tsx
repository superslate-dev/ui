import * as React from 'react'
import {Switch} from '@superslate/ui'

export function Example() {
  const [digest, setDigest] = React.useState(true)

  return (
    <Switch label="Weekly digest" checked={digest} onCheckedChange={next => setDigest(next)} />
  )
}
