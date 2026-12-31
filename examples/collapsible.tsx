import {Collapsible, Switch} from '@superslate/ui'

export function Example() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>Advanced options</Collapsible.Trigger>
      <Collapsible.Content>
        <Switch label="Verbose logs" />
      </Collapsible.Content>
    </Collapsible.Root>
  )
}
