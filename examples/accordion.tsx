import {Accordion} from '@superslate/ui'

export function Example() {
  return (
    <Accordion.Root aria-label="Questions" variant="bordered" defaultValue={['refunds']}>
      <Accordion.Item value="refunds">
        <Accordion.Trigger>What is the refund window?</Accordion.Trigger>
        <Accordion.Content>14 days from purchase.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="seats">
        <Accordion.Trigger>Can I add seats later?</Accordion.Trigger>
        <Accordion.Content>Yes, at any time.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}
