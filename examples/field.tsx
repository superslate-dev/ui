import * as React from 'react'
import {Button, Field, Input} from '@superslate/ui'

export function Example() {
  const [slug, setSlug] = React.useState('')
  const [error, setError] = React.useState('')

  return (
    <form
      onSubmit={event => {
        event.preventDefault()
        setError(slug ? '' : 'Enter a workspace slug.')
      }}
    >
      <Field.Root invalid={Boolean(error)} required>
        <Field.Label>Workspace slug</Field.Label>
        <Input prefix="superslate.dev/" value={slug} onChange={event => setSlug(event.target.value)} />
        {error ? (
          <Field.Error>{error}</Field.Error>
        ) : (
          <Field.Description>Lowercase letters and hyphens.</Field.Description>
        )}
      </Field.Root>
      <Button type="submit">Save</Button>
    </form>
  )
}
