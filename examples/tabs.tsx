import {Tabs} from '@superslate/ui'

export function Example() {
  return (
    <Tabs.Root aria-label="Project" defaultValue="overview">
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="secrets">Secrets</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="overview">Overview panel</Tabs.Content>
      <Tabs.Content value="secrets">Secrets panel</Tabs.Content>
    </Tabs.Root>
  )
}
