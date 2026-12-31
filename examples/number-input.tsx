import * as React from 'react'
import {Field, NumberInput} from '@superslate/ui'

export function Example() {
  const [seats, setSeats] = React.useState('5')

  return (
    <Field.Root>
      <Field.Label>Seats</Field.Label>
      <NumberInput min={1} max={50} value={seats} onValueChange={next => setSeats(next)} />
    </Field.Root>
  )
}
