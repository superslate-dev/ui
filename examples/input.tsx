import * as React from 'react'
import {Field, Input, Textarea} from '@superslate/ui'

export function Example() {
  const [website, setWebsite] = React.useState('')

  return (
    <>
      <Field.Root>
        <Field.Label>Website</Field.Label>
        <Input
          prefix="https://"
          placeholder="acme.dev"
          value={website}
          onChange={event => setWebsite(event.target.value)}
        />
      </Field.Root>
      <Field.Root>
        <Field.Label>Release notes</Field.Label>
        <Textarea rows={4} />
      </Field.Root>
    </>
  )
}
