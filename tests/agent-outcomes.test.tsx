import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import * as React from 'react'
import {afterAll, afterEach, beforeAll, describe, expect, test} from 'bun:test'
import {
  Accordion,
  Alert,
  AlertDialog,
  AlertTitle,
  Button,
  Combobox,
  Dialog,
  Field,
  Input,
  Menu,
  NumberInput,
  Pagination,
  PinInput,
  Select,
  Slider,
  Switch,
  Table,
  Tabs,
  TagsInput,
  Toaster,
  createToaster,
  type TableSort,
} from '../src/index'
import {createAgent, registerTools, type AgentActResult, type AgentAllowCallback} from '../src/agent'
import {assertAgentReady, resetAgentRegistry} from '../src/testing'
import {createDomTestHarness, type DomTestHarness} from './setup-dom'

let dom!: DomTestHarness

const REGIONS = [
  {label: 'EU Central', value: 'eu'},
  {label: 'AP South', value: 'ap'},
]

async function outsideReactAct<T>(fn: () => Promise<T>): Promise<T> {
  const env = globalThis as {IS_REACT_ACT_ENVIRONMENT?: boolean}
  env.IS_REACT_ACT_ENVIRONMENT = false
  try {
    return await fn()
  } finally {
    env.IS_REACT_ACT_ENVIRONMENT = true
  }
}

type RegisteredTool = {
  name: string
  annotations?: Record<string, boolean>
  execute: (input: Record<string, unknown>) => Promise<unknown>
}

function installModelContext(): Map<string, RegisteredTool> {
  const tools = new Map<string, RegisteredTool>()
  ;(document as Document & {modelContext?: unknown}).modelContext = {
    registerTool: (tool: RegisteredTool) => {
      tools.set(tool.name, tool)
    },
  }
  return tools
}

beforeAll(async () => {
  dom = await createDomTestHarness()
})

afterEach(async () => {
  await dom.cleanup()
  resetAgentRegistry()
  delete (document as Document & {modelContext?: unknown}).modelContext
})

afterAll(() => {
  dom.teardown()
})

describe('approval of data-agent-confirm steps', () => {
  async function pressDelete(bridgeAllow?: AgentAllowCallback, toolAllow?: AgentAllowCallback) {
    let deleted = 0
    await dom.render(
      <Button data-agent-confirm="Deletes the workspace" onClick={() => { deleted += 1 }}>
        Delete workspace
      </Button>,
    )
    const tools = installModelContext()
    registerTools(createAgent({allow: bridgeAllow}), toolAllow ? {allow: toolAllow} : undefined)
    const result = (await outsideReactAct(() =>
      tools.get('act')!.execute({steps: [{ref: 'Delete workspace', action: 'press'}]}),
    )) as AgentActResult
    return {result, deleted}
  }

  test('registerTools cannot approve a step the bridge has no approver for', async () => {
    const {result, deleted} = await pressDelete(undefined, () => true)
    expect(result.ok).toBe(false)
    expect(result.error?.message).toBe('Needs a person: Deletes the workspace')
    expect(deleted).toBe(0)
  })

  test('the bridge approver is asked once and approves', async () => {
    let asked = 0
    const {result, deleted} = await pressDelete(() => {
      asked += 1
      return true
    })
    expect(result.ok, result.error?.message).toBe(true)
    expect(asked).toBe(1)
    expect(deleted).toBe(1)
  })

  test('registerTools can refuse without asking the bridge approver', async () => {
    let asked = 0
    const {result, deleted} = await pressDelete(
      () => {
        asked += 1
        return true
      },
      step => !step.confirm,
    )
    expect(result.ok).toBe(false)
    expect(asked).toBe(0)
    expect(deleted).toBe(0)
  })
})

describe('searching closed areas', () => {
  function LazyAreas({events}: {events: string[]}) {
    const [tab, setTab] = React.useState('general')
    return (
      <div>
        <Tabs.Root aria-label="Settings" value={tab} onValueChange={next => { events.push(`tab:${next}`); setTab(next) }}>
          <Tabs.List>
            <Tabs.Trigger value="general">General</Tabs.Trigger>
            <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="general">General panel</Tabs.Content>
          <Tabs.Content value="billing">{tab === 'billing' && <Switch label="Auto renew" />}</Tabs.Content>
        </Tabs.Root>
        <Accordion.Root aria-label="Questions">
          <Accordion.Item value="refunds">
            <Accordion.Trigger>Refunds</Accordion.Trigger>
            <Accordion.Content>Within 14 days</Accordion.Content>
          </Accordion.Item>
        </Accordion.Root>
        <Menu.Root aria-label="Row actions" onOpenChange={open => events.push(`menu:${open}`)}>
          <Menu.Trigger>Actions</Menu.Trigger>
          <Menu.Content><Menu.Item value="archive">Archive</Menu.Item></Menu.Content>
        </Menu.Root>
        <AlertDialog.Root onOpenChange={open => events.push(`confirm-dialog:${open}`)}>
          <AlertDialog.Trigger asChild>
            <Button data-agent-confirm="Opens deletion">Delete workspace</Button>
          </AlertDialog.Trigger>
          <AlertDialog.Content><AlertDialog.Title>Delete workspace?</AlertDialog.Title></AlertDialog.Content>
        </AlertDialog.Root>
        <Dialog.Root onOpenChange={open => events.push(`dialog:${open}`)}>
          <Dialog.Trigger asChild><Button>Edit profile</Button></Dialog.Trigger>
          <Dialog.Content><Dialog.Title>Profile</Dialog.Title></Dialog.Content>
        </Dialog.Root>
      </div>
    )
  }

  const openState = (agent: ReturnType<typeof createAgent>) =>
    agent
      .snapshot()
      .filter(c => !c.offPage && c.component !== 'button' && c.component !== 'closed')
      .map(c => [c.component, c.value ?? c.open])

  test('a target that does not exist leaves every area as it was', async () => {
    const events: string[] = []
    await dom.render(<LazyAreas events={events} />)
    const agent = createAgent()
    const before = openState(agent)

    const result = await outsideReactAct(() =>
      agent.act({steps: [{ref: 'Projet nmae', action: 'setValue', args: ['Atlas']}]}),
    )
    expect(result.ok).toBe(false)
    expect(result.error?.message).toContain('not found')
    expect(openState(agent)).toEqual(before)
    expect(events.some(e => e.startsWith('menu:'))).toBe(false)
    expect(events.some(e => e.startsWith('confirm-dialog:'))).toBe(false)
  })

  test('a target inside a closed tab is still reached and its tab stays open', async () => {
    await dom.render(<LazyAreas events={[]} />)
    const agent = createAgent()
    const result = await outsideReactAct(() =>
      agent.act({steps: [{ref: 'Auto renew', action: 'setChecked', args: [true]}]}),
    )
    expect(result.ok, result.error?.message).toBe(true)
    expect(agent.snapshot().find(c => c.component === 'tabs')?.value).toBe('billing')
  })

  test('query with closed: true restores tabs and accordions and is not marked read-only', async () => {
    await dom.render(<LazyAreas events={[]} />)
    const agent = createAgent()
    const before = openState(agent)
    const found = await outsideReactAct(() => agent.query({closed: true, text: 'Auto renew'}))
    expect(Array.isArray(found) && found.map(c => c.label)).toEqual(['Auto renew'])
    expect(openState(agent)).toEqual(before)

    const tools = installModelContext()
    registerTools(agent)
    expect(tools.get('query')!.annotations?.readOnlyHint).toBe(false)
    expect(tools.get('snapshot')!.annotations?.readOnlyHint).toBe(true)
  })
})

describe('what act reports back', () => {
  function CheckoutForm({submit = false}: {submit?: boolean}) {
    const [failed, setFailed] = React.useState(false)
    return (
      <form onSubmit={event => { event.preventDefault(); setFailed(true) }}>
        <Field.Root invalid={failed}>
          <Field.Label>Email</Field.Label>
          <Input />
          {failed && <Field.Error>Email is required</Field.Error>}
        </Field.Root>
        <Field.Root invalid={failed}>
          <Field.Label>Region</Field.Label>
          <Select.Root items={REGIONS}><Select.Trigger /><Select.Content /></Select.Root>
          {failed && <Field.Error>Pick a region</Field.Error>}
        </Field.Root>
        <Field.Root invalid={failed}>
          <Field.Label>Seats</Field.Label>
          <NumberInput min={1} max={50} />
          {failed && <Field.Error>Add at least 1 seat</Field.Error>}
        </Field.Root>
        <Button type={submit ? 'submit' : 'button'} onClick={submit ? undefined : () => setFailed(true)}>
          Save
        </Button>
        <Button>Preview</Button>
      </form>
    )
  }

  const invalidFields = [
    ['Email', 'Email is required'],
    ['Region', 'Pick a region'],
    ['Seats', 'Add at least 1 seat'],
  ]

  test('a press that produces field errors fails and names every field', async () => {
    await dom.render(<CheckoutForm />)
    const agent = createAgent()
    const result = await outsideReactAct(() => agent.act({steps: [{ref: 'Save', action: 'press'}]}))
    expect(result.ok).toBe(false)
    expect(result.error?.message).toContain('Region: Pick a region')
    expect(result.invalid?.map(f => [f.label, f.message])).toEqual(invalidFields)
    expect(
      agent.snapshot().filter(c => c.error).map(c => [c.label, c.error]),
    ).toEqual(invalidFields)

    const unrelated = await outsideReactAct(() =>
      agent.act({steps: [{ref: 'Preview', action: 'press'}]}),
    )
    expect(unrelated.ok, unrelated.error?.message).toBe(true)
    expect(unrelated.invalid?.length).toBe(3)
  })

  test('submitting a form again with the same errors still fails', async () => {
    await dom.render(<CheckoutForm submit />)
    const agent = createAgent()
    for (const attempt of [1, 2]) {
      const result = await outsideReactAct(() => agent.act({steps: [{ref: 'Save', action: 'press'}]}))
      expect(result.ok, `attempt ${attempt}`).toBe(false)
    }
  })

  function SlowSave({ms, fails = false}: {ms: number; fails?: boolean}) {
    const [busy, setBusy] = React.useState(false)
    const [declined, setDeclined] = React.useState(false)
    const [store] = React.useState(() => createToaster())
    return (
      <div>
        <Button
          isLoading={busy}
          onClick={() => {
            setBusy(true)
            setDeclined(false)
            setTimeout(() => {
              setBusy(false)
              if (fails) setDeclined(true)
              else store.success({title: 'Saved', description: 'Workspace updated'})
            }, ms)
          }}
        >
          Pay
        </Button>
        {declined && <Alert variant="destructive"><AlertTitle>Card declined</AlertTitle>Try another card</Alert>}
        <Toaster store={store} />
      </div>
    )
  }

  test.each([false, true])('act waits for a loading button and reports its toast (scoped to root: %p)', async scoped => {
    const container = await dom.render(<SlowSave ms={120} />)
    const result = await outsideReactAct(() =>
      createAgent(scoped ? {root: container} : {}).act({steps: [{ref: 'Pay', action: 'press'}]}),
    )
    expect(result.ok, result.error?.message).toBe(true)
    expect(result.pending).toBeUndefined()
    expect(result.messages).toEqual([
      {component: 'toast', tone: 'success', text: 'Saved: Workspace updated'},
    ])
  })

  test('an alert is reported each time it appears and is listed in the snapshot', async () => {
    await dom.render(<SlowSave ms={120} fails />)
    const agent = createAgent()
    const declined = {component: 'alert', tone: 'destructive', text: 'Card declined: Try another card'}
    for (const attempt of [1, 2]) {
      const result = await outsideReactAct(() => agent.act({steps: [{ref: 'Pay', action: 'press'}]}))
      expect(result.messages, `attempt ${attempt}`).toEqual([declined])
    }
    expect(agent.snapshot().find(c => c.component === 'alert')?.text).toEqual([
      'Card declined',
      'Try another card',
    ])
  })

  test('a save that outlasts settleTimeout is reported as pending, and waitFor picks it up', async () => {
    await dom.render(<SlowSave ms={300} />)
    const agent = createAgent({settleTimeout: 60, waitTimeout: 2000})
    const early = await outsideReactAct(() => agent.act({steps: [{ref: 'Pay', action: 'press'}]}))
    expect(early.ok).toBe(true)
    expect(early.pending).toEqual(['Pay'])

    const later = await outsideReactAct(() =>
      agent.act({steps: [{ref: 'toast', action: 'waitFor', args: ['Saved']}]}),
    )
    expect(later.ok, later.error?.message).toBe(true)
  })

  test('waitFor times out without opening anything', async () => {
    const opened: boolean[] = []
    await dom.render(
      <Dialog.Root onOpenChange={open => opened.push(open)}>
        <Dialog.Trigger asChild><Button>Edit</Button></Dialog.Trigger>
        <Dialog.Content><Dialog.Title>Profile</Dialog.Title></Dialog.Content>
      </Dialog.Root>,
    )
    const result = await outsideReactAct(() =>
      createAgent({waitTimeout: 80}).act({steps: [{ref: 'Invoice sent', action: 'waitFor'}]}),
    )
    expect(result.ok).toBe(false)
    expect(result.error?.message).toContain('Timed out after 80ms')
    expect(opened).toEqual([])
  })

  test('alert text respects hidden and secret marks', async () => {
    await dom.render(
      <Alert>
        <p>API key created</p>
        <p><code data-agent-secret>sk_live_123</code></p>
        <p data-agent-hidden>trace 9f2</p>
      </Alert>,
    )
    const text = JSON.stringify(createAgent().snapshot())
    expect(text).toContain('API key created')
    expect(text).not.toContain('sk_live_123')
    expect(text).not.toContain('trace 9f2')
  })
})

describe('why a value was refused', () => {
  test.each([
    ['Seats', 'setValue', 99, '"Seats" needs a number from 1 to 50, got 99.'],
    ['Seats', 'setValue', 'many', '"Seats" needs a number from 1 to 50, got "many".'],
    ['Budget', 'setValue', -5, '"Budget" needs a number of 0 or more, got -5.'],
    ['Volume', 'setValue', [20, 140], '"Volume" needs a number from 0 to 100, got 140.'],
    ['Members pages', 'setPage', 9, '"Members pages" needs a whole page number from 1 to 5, got 9.'],
    ['Members pages', 'prevPage', undefined, '"Members pages" has no previous page. It is on page 1 of 5.'],
    ['Region', 'setValue', 'Mars', '"Mars" is not an option in "Region". Available: EU Central, AP South.'],
    ['Region', 'setValue', 'Tokyo', '"Tokyo" is disabled in "Region". Available: EU Central, AP South.'],
    ['Auto renew', 'setChecked', 'yes', '"Auto renew" needs true or false for setChecked, got "yes".'],
  ])('%s %s %p', async (ref, action, value, message) => {
    await dom.render(
      <div>
        <NumberInput aria-label="Seats" min={1} max={50} defaultValue="4" />
        <NumberInput aria-label="Budget" min={0} defaultValue="10" />
        <Slider aria-label="Volume" defaultValue={[10, 40]} />
        <Pagination aria-label="Members pages" count={48} />
        <Select.Root
          aria-label="Region"
          items={[...REGIONS, {label: 'Tokyo', value: 'tokyo', disabled: true}]}
        >
          <Select.Trigger />
          <Select.Content />
        </Select.Root>
        <Switch label="Auto renew" />
      </div>,
    )
    const args = value === undefined ? [] : [value]
    const result = await outsideReactAct(() => createAgent().act({steps: [{ref, action, args}]}))
    expect(result.ok).toBe(false)
    expect(result.error?.message).toBe(message)
    expect(result.changes).toEqual([])
  })
})

describe('Table', () => {
  function Members({locked = false}: {locked?: boolean}) {
    const [sort, setSort] = React.useState<TableSort>('none')
    return (
      <div>
        <Input aria-label="Name" />
        <Table.Root aria-label="Members">
          <Table.Header>
            <Table.Row>
              <Table.Head
                sort={sort}
                onSortChange={(next, details) => (locked ? details.cancel() : setSort(next))}
              >
                Name
              </Table.Head>
              <Table.Head>Role</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row selected>
              <Table.Head scope="row">Maya Lin</Table.Head>
              <Table.Cell><Button>Remove</Button></Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table.Root>
      </div>
    )
  }

  test('a sortable header toggles by click and reports aria-sort', async () => {
    const container = await dom.render(<Members />)
    const [name, role] = Array.from(container.querySelectorAll('thead th'))
    expect(name!.hasAttribute('aria-sort')).toBe(false)
    expect(role!.querySelector('button')).toBeNull()
    for (const expected of ['ascending', 'descending', 'ascending']) {
      await React.act(async () => name!.querySelector('button')!.click())
      expect(name!.getAttribute('aria-sort')).toBe(expected)
    }
  })

  test('agents sort by column name, reach a row button by row text, and keep "Name" for the input', async () => {
    const container = await dom.render(<Members />)
    const agent = createAgent()
    const result = await outsideReactAct(() =>
      agent.act({
        steps: [
          {ref: 'Name', action: 'setValue', args: ['Atlas']},
          {ref: 'Sort by Name', action: 'setValue', args: ['descending']},
          {ref: 'Maya Lin', action: 'press'},
        ],
      }),
    )
    expect(result.ok, result.error?.message).toBe(true)
    expect(container.querySelector('input')!.value).toBe('Atlas')
    expect(container.querySelector('thead th')!.getAttribute('aria-sort')).toBe('descending')
    expect(agent.snapshot().find(c => c.component === 'table-sort')?.section).toBe('Members')
  })

  test('the app can refuse a sort', async () => {
    const container = await dom.render(<Members locked />)
    const result = await outsideReactAct(() =>
      createAgent().act({steps: [{ref: 'Sort by Name', action: 'setValue', args: ['ascending']}]}),
    )
    expect(result.ok).toBe(false)
    expect(container.querySelector('thead th')!.hasAttribute('aria-sort')).toBe(false)
  })
})

describe('option checkmarks', () => {
  test.each(['select', 'combobox'])('%s shows one only on the chosen option', async name => {
    const props = {items: REGIONS, defaultValue: ['ap'], 'aria-label': 'Region'}
    const container = await dom.render(
      name === 'select' ? (
        <Select.Root {...props}><Select.Trigger /><Select.Content /></Select.Root>
      ) : (
        <Combobox {...props} />
      ),
    )
    const css = readFileSync(join(import.meta.dir, `../src/components/${name}/${name}.module.css`), 'utf8')
    const style = document.createElement('style')
    style.textContent = css.replaceAll('.indicator', '[data-part="item-indicator"]')
    document.body.appendChild(style)
    await React.act(async () => {
      container.querySelector<HTMLElement>('[data-part="trigger"]')!.click()
      await new Promise(resolve => setTimeout(resolve, 20))
    })
    const shown = Array.from(document.querySelectorAll('[data-part="item"]'))
      .filter(item => getComputedStyle(item.querySelector('[data-part="item-indicator"]')!).display !== 'none')
      .map(item => item.textContent)
    expect(document.querySelectorAll('[data-part="item"]').length).toBe(2)
    expect(shown).toEqual(['AP South'])
  })
})

describe('documentation examples', () => {
  const names = readdirSync(join(import.meta.dir, '../examples'))
    .filter(file => file.endsWith('.tsx'))
    .map(file => file.replace('.tsx', ''))

  test.each(names)('%s renders and names every control', async name => {
    const {Example} = (await import(`../examples/${name}.tsx`)) as {Example: React.ComponentType}
    const container = await dom.render(<Example />)
    expect(container.childNodes.length).toBeGreaterThan(0)
    assertAgentReady(createAgent())
  })
})

describe('accessible names on composite controls', () => {
  function nameOf(el: Element): string {
    const ids = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean)
    const labelled = ids.map(id => document.getElementById(id)?.textContent?.trim()).filter(Boolean)
    if (labelled.length > 0) return labelled.join(' ')
    const own = el.getAttribute('aria-label')
    if (own) return own
    return el.id ? (document.querySelector(`label[for="${el.id}"]`)?.textContent?.trim() ?? '') : ''
  }

  const controls: Array<[string, string, (label?: string) => React.ReactNode]> = [
    ['Select', '[role="combobox"]', label => (
      <Select.Root items={REGIONS} aria-label={label}><Select.Trigger /><Select.Content /></Select.Root>
    )],
    ['Combobox', '[role="combobox"]', label => <Combobox items={REGIONS} aria-label={label} />],
    ['NumberInput', 'input', label => <NumberInput aria-label={label} />],
    ['TagsInput', 'input:not([hidden])', label => <TagsInput aria-label={label} />],
  ]

  test.each(controls)('%s takes its name from aria-label or Field.Label', async (_name, selector, render) => {
    const alone = await dom.render(render('Region'))
    expect(nameOf(alone.querySelector(selector)!)).toBe('Region')
    expect(alone.querySelector('div[aria-label]')).toBeNull()
    await dom.cleanup()

    const inField = await dom.render(
      <Field.Root invalid>
        <Field.Label>Region</Field.Label>
        {render()}
        <Field.Error>Pick one</Field.Error>
      </Field.Root>,
    )
    const control = inField.querySelector(selector)!
    expect(nameOf(control)).toBe('Region')
    expect(document.getElementById(control.getAttribute('aria-describedby')!)?.textContent).toBe('Pick one')
  })

  test('the open Select listbox is named and PinInput labels a group', async () => {
    await dom.render(
      <div>
        <Select.Root items={REGIONS} aria-label="Region"><Select.Trigger /><Select.Content /></Select.Root>
        <PinInput aria-label="Verification code" length={4} />
      </div>,
    )
    await outsideReactAct(() =>
      createAgent().act({steps: [{ref: 'Region', action: 'setOpen', args: [true]}]}),
    )
    expect(nameOf(document.querySelector('[role="listbox"]')!)).toBe('Region')
    expect(document.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Verification code')
  })
})
