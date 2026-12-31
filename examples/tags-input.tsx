import * as React from 'react'
import {Field, TagsInput} from '@superslate/ui'

export function Example() {
  const [tags, setTags] = React.useState(['beta'])

  return (
    <Field.Root>
      <Field.Label>Release tags</Field.Label>
      <TagsInput value={tags} onValueChange={next => setTags(next)} max={5} />
    </Field.Root>
  )
}
