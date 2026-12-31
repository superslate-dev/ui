import * as React from 'react'
import {RadioGroup} from '@superslate/ui'

export function Example() {
  const [plan, setPlan] = React.useState('pro')

  return (
    <RadioGroup
      label="Billing plan"
      items={[
        {value: 'starter', label: 'Starter'},
        {value: 'pro', label: 'Pro', description: 'Unlimited projects'},
      ]}
      value={plan}
      onValueChange={next => setPlan(next)}
    />
  )
}
