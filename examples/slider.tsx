import * as React from 'react'
import {Slider} from '@superslate/ui'

export function Example() {
  const [concurrency, setConcurrency] = React.useState([6])

  return (
    <Slider
      label="Worker concurrency"
      min={1}
      max={16}
      value={concurrency}
      onValueChange={next => setConcurrency(next)}
      showValue
    />
  )
}
