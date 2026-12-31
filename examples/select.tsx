import * as React from 'react'
import {Field, Select} from '@superslate/ui'

const REGIONS = [
  {label: 'US East', value: 'us-east'},
  {label: 'AP South', value: 'ap-south'},
]

export function Example() {
  const [region, setRegion] = React.useState<string[]>([])

  return (
    <Field.Root>
      <Field.Label>Primary region</Field.Label>
      <Select.Root items={REGIONS} value={region} onValueChange={next => setRegion(next)}>
        <Select.Trigger placeholder="Pick a region" />
        <Select.Content />
      </Select.Root>
    </Field.Root>
  )
}
