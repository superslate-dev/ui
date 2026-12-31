import * as React from 'react'
import {Combobox, Field} from '@superslate/ui'

const RUNTIMES = [
  {label: 'Cloudflare Workers', value: 'workers'},
  {label: 'Bun', value: 'bun'},
]

export function Example() {
  const [runtime, setRuntime] = React.useState<string[]>([])

  return (
    <Field.Root>
      <Field.Label>Runtime</Field.Label>
      <Combobox items={RUNTIMES} value={runtime} onValueChange={next => setRuntime(next)} clearable />
    </Field.Root>
  )
}
