import * as React from 'react'
import {afterAll, afterEach, beforeAll, describe, expect, test} from 'bun:test'
import {
  Accordion,
  AlertDialog,
  Button,
  Checkbox,
  Collapsible,
  Combobox,
  Command,
  Dialog,
  Field,
  Input,
  Menu,
  NumberInput,
  Pagination,
  PinInput,
  RadioGroup,
  Select,
  Slider,
  Switch,
  Tabs,
  TagsInput,
  useAgentControl,
} from '../src/index'
import {
  agentTools,
  createAgent,
  createHistory,
  observe,
  registerTools,
  type AgentAction,
  type ObservedChange,
} from '../src/agent'
import {assertAgentReady, resetAgentRegistry} from '../src/testing'
import {createDomTestHarness, type DomTestHarness} from './setup-dom'

let dom!: DomTestHarness

async function renderDom(element: React.ReactNode): Promise<HTMLElement> {
  return dom.render(element)
}

async function runInAct<T>(fn: () => Promise<T>): Promise<T> {
  let out!: T
  await React.act(async () => {
    out = await fn()
  })
  return out
}

beforeAll(async () => {
  dom = await createDomTestHarness()
})

afterEach(async () => {
  await dom.cleanup()
  resetAgentRegistry()
})

afterAll(() => {
  dom.teardown()
})

const REGIONS = [
  {label: 'US East (Virginia)', value: 'us-east'},
  {label: 'EU Central (Frankfurt)', value: 'eu-central'},
  {label: 'AP South (Mumbai)', value: 'ap-south'},
]

const FRAMEWORKS = [
  {label: 'React 19', value: 'react'},
  {label: 'TanStack Start', value: 'start'},
  {label: 'Astro', value: 'astro'},
]

function SettingsApp({
  onSave,
  onDelete,
  cancelSwitch = false,
}: {
  onSave?: (payload: Record<string, unknown>) => void
  onDelete?: () => void
  cancelSwitch?: boolean
}) {
  const [name, setName] = React.useState('Apollo')
  const [region, setRegion] = React.useState<string[]>(['us-east'])
  const [framework, setFramework] = React.useState<string[]>(['react'])
  const [digest, setDigest] = React.useState(false)
  const [strict2fa, setStrict2fa] = React.useState(false)
  const [tier, setTier] = React.useState('pro')
  const [concurrency, setConcurrency] = React.useState([4])
  const [seats, setSeats] = React.useState('5')
  const [tags, setTags] = React.useState(['edge', 'saas'])
  const [webhookUrl, setWebhookUrl] = React.useState('https://api.acme.dev/hook')
  const [billingEmail, setBillingEmail] = React.useState('billing@acme.dev')
  const [apiToken, setApiToken] = React.useState('sk_live_secret_999')
  const [page, setPage] = React.useState(1)
  const [memberAction, setMemberAction] = React.useState('')

  return (
    <div>
      <section aria-label="General">
        <Field.Root required>
          <Field.Label>Project name</Field.Label>
          <Input value={name} onChange={e => setName(e.target.value)} />
        </Field.Root>

        <Field.Root>
          <Field.Label>Primary region</Field.Label>
          <Select.Root items={REGIONS} value={region} onValueChange={v => setRegion(v)}>
            <Select.Trigger placeholder="Select region" />
            <Select.Content />
          </Select.Root>
        </Field.Root>

        <Field.Root>
          <Field.Label>Framework</Field.Label>
          <Combobox items={FRAMEWORKS} value={framework} onValueChange={v => setFramework(v)} />
        </Field.Root>

        <Switch
          label="Weekly digest"
          checked={digest}
          onCheckedChange={(next, details) => {
            if (cancelSwitch && details.source === 'agent') {
              details.cancel()
              return
            }
            setDigest(next)
          }}
        />

        <Checkbox
          label="Strict 2FA"
          checked={strict2fa}
          onCheckedChange={next => setStrict2fa(next === true)}
        />

        <RadioGroup
          label="Billing tier"
          value={tier}
          onValueChange={setTier}
          items={[
            {value: 'starter', label: 'Starter'},
            {value: 'pro', label: 'Pro'},
            {value: 'enterprise', label: 'Enterprise'},
          ]}
        />

        <Slider
          label="Worker concurrency"
          min={1}
          max={16}
          step={1}
          value={concurrency}
          onValueChange={setConcurrency}
        />

        <Field.Root>
          <Field.Label>Team seats</Field.Label>
          <NumberInput value={seats} min={1} max={50} onValueChange={v => setSeats(v)} />
        </Field.Root>

        <TagsInput label="Release tags" value={tags} onValueChange={setTags} />

        <Pagination count={50} pageSize={10} page={page} onPageChange={setPage} />
      </section>

      <Tabs.Root defaultValue="overview" aria-label="Workspace tabs">
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">
          <Accordion.Root aria-label="Advanced settings">
            <Accordion.Item value="webhooks">
              <Accordion.Trigger>Webhooks</Accordion.Trigger>
              <Accordion.Content>
                <Field.Root>
                  <Field.Label>Webhook endpoint</Field.Label>
                  <Input value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} />
                </Field.Root>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </Tabs.Content>
        <Tabs.Content value="billing">
          <Field.Root>
            <Field.Label>Invoice email</Field.Label>
            <Input value={billingEmail} onChange={e => setBillingEmail(e.target.value)} />
          </Field.Root>
        </Tabs.Content>
      </Tabs.Root>

      <div data-agent-row>
        <span>Maya Lin</span>
        <span>{memberAction}</span>
        <Menu.Root onSelect={setMemberAction}>
          <Menu.Trigger asChild>
            <Button variant="ghost" size="sm">
              •••
            </Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item value="promote">Promote to Admin</Menu.Item>
            <Menu.Item value="remove" destructive data-agent-confirm="Removes Maya Lin from the workspace">
              Remove member
            </Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </div>

      <section aria-label="Security">
        <Field.Root>
          <Field.Label>API signing secret</Field.Label>
          <Input
            data-agent-secret=""
            value={apiToken}
            onChange={e => setApiToken(e.target.value)}
          />
        </Field.Root>
        <PinInput label="Verification code" length={4} defaultValue={['1', '2', '3', '4']} />
      </section>

      <div data-agent-hidden="">
        <Button>Internal debug reset</Button>
      </div>

      <AlertDialog.Root>
        <AlertDialog.Trigger asChild>
          <Button variant="destructive">Delete project</Button>
        </AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Delete project permanently?</AlertDialog.Title>
            <AlertDialog.Description>All resources will be purged.</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel asChild>
              <Button variant="outline">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action
              asChild
              onClick={() => onDelete?.()}
            >
              <Button variant="destructive" data-agent-confirm="Permanently deletes the project and all data">
                Delete forever
              </Button>
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>

      <Button
        onClick={() =>
          onSave?.({
            name,
            region,
            framework,
            digest,
            strict2fa,
            tier,
            concurrency,
            seats,
            tags,
            webhookUrl,
            billingEmail,
            page,
            memberAction,
          })
        }
      >
        Save settings
      </Button>
    </div>
  )
}

describe('@superslate/ui/agent runtime bridge', () => {
  test('snapshot, assertAgentReady, redaction, and data-agent-hidden work end-to-end', async () => {
    const agent = createAgent()
    await renderDom(<SettingsApp />)

    const live = assertAgentReady(agent, {
      requiredLabels: [
        'Project name',
        'Primary region',
        'Framework',
        'Weekly digest',
        'Strict 2FA',
        'Billing tier',
        'Worker concurrency',
        'Team seats',
        'Release tags',
        'API signing secret',
        'Verification code',
        'Delete project',
        'Save settings',
      ],
      forbiddenLabels: ['Internal debug reset'],
    })

    const secretInput = live.find(c => c.label === 'API signing secret')
    expect(secretInput?.value).toBe('[redacted]')
    const otpInput = live.find(c => c.label === 'Verification code')
    expect(otpInput?.value).toBe('[redacted]')

    const region = live.find(c => c.label === 'Primary region')
    expect(region?.items?.length).toBe(3)
    expect(region?.value).toEqual(['us-east'])
  })

  test('multi-step act drives all primitives, auto-reveals closed tabs/accordions, guards with expect, and saves', async () => {
    let saved: Record<string, unknown> | null = null
    const agent = createAgent()
    await renderDom(<SettingsApp onSave={data => { saved = data }} />)

    const res = await runInAct(() =>
      agent.act({
        steps: [
          {ref: 'Project name', action: 'setValue', args: ['Atlas']},
          {ref: 'Primary region', action: 'setValue', args: ['EU Central (Frankfurt)']},
          {ref: 'Framework', action: 'setValue', args: ['TanStack Start']},
          {ref: 'Weekly digest', action: 'setChecked', args: [true]},
          {ref: 'Strict 2FA', action: 'setChecked', args: [true]},
          {ref: 'Billing tier', action: 'setValue', args: ['Enterprise']},
          {ref: 'Worker concurrency', action: 'setValue', args: [12]},
          {ref: 'Team seats', action: 'setValue', args: [10]},
          {ref: 'Release tags', action: 'add', args: ['agent-ready']},
          {ref: 'Pagination', action: 'setPage', args: [3]},
          {ref: 'Maya Lin', action: 'press', args: ['Promote to Admin']},
          {ref: 'Webhook endpoint', action: 'setValue', args: ['https://hooks.atlas.dev/v2']},
          {ref: 'Invoice email', action: 'setValue', args: ['finance@atlas.dev']},
          {ref: 'Project name', action: 'expect', args: ['Atlas']},
          {ref: 'Weekly digest', action: 'expect', args: [true]},
          {ref: 'Save settings', action: 'press'},
        ],
      }),
    )

    expect(res.ok, res.error?.message).toBe(true)
    expect(saved).toMatchObject({
      name: 'Atlas',
      region: ['eu-central'],
      framework: ['start'],
      digest: true,
      strict2fa: true,
      tier: 'enterprise',
      concurrency: [12],
      seats: '10',
      tags: ['edge', 'saas', 'agent-ready'],
      webhookUrl: 'https://hooks.atlas.dev/v2',
      billingEmail: 'finance@atlas.dev',
      page: 3,
      memberAction: 'promote',
    })
  })

  test('data-agent-confirm refuses unapproved destructive actions and closes temporary dialog', async () => {
    let deleted = false
    let approved = false
    const asked: AgentAction[] = []
    const agent = createAgent({
      allow: step => {
        asked.push(step)
        return !step.confirm || approved
      },
    })
    await renderDom(<SettingsApp onDelete={() => { deleted = true }} />)

    const denied = await runInAct(() =>
      agent.act({
        steps: [{ref: 'Delete project', action: 'press', args: ['Delete forever']}],
      }),
    )
    expect(denied.ok).toBe(false)
    expect(denied.error?.message).toContain('Needs a person')
    expect(denied.error?.message).toContain('Permanently deletes the project')
    expect(deleted).toBe(false)
    expect(asked[0]?.confirm).toContain('Permanently deletes')

    const dlgAfterRefusal = agent.snapshot().find(c => c.component === 'alert-dialog')
    expect(dlgAfterRefusal?.open).toBe(false)

    approved = true
    const allowed = await runInAct(() =>
      agent.act({
        steps: [{ref: 'Delete project', action: 'press', args: ['Delete forever']}],
      }),
    )
    expect(allowed.ok, allowed.error?.message).toBe(true)
    expect(deleted).toBe(true)
  })

  test('callback details.cancel() refuses agent mutation with source="agent"', async () => {
    const agent = createAgent()
    await renderDom(<SettingsApp cancelSwitch />)

    const res = await runInAct(() =>
      agent.act({
        steps: [{ref: 'Weekly digest', action: 'setChecked', args: [true]}],
      }),
    )
    expect(res.ok).toBe(false)
    expect(res.error?.message).toContain('canceled')
    const sw = agent.snapshot().find(c => c.label === 'Weekly digest')
    expect(sw?.checked).toBe(false)
  })

  test('query paginates long lists with within/from and inspects closed tabs', async () => {
    const countries = Array.from({length: 65}, (_, i) => ({
      value: `c-${i + 1}`,
      label: `Country ${i + 1}`,
    }))
    const agent = createAgent()
    await renderDom(
      <div>
        <Field.Root>
          <Field.Label>Country</Field.Label>
          <Select.Root items={countries}>
            <Select.Trigger placeholder="Select country" />
            <Select.Content />
          </Select.Root>
        </Field.Root>
        <Tabs.Root defaultValue="first" aria-label="Details">
          <Tabs.List>
            <Tabs.Trigger value="first">First</Tabs.Trigger>
            <Tabs.Trigger value="second">Second</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="first">
            <Switch label="Alpha toggle" />
          </Tabs.Content>
          <Tabs.Content value="second">
            <Switch label="Beta toggle" />
          </Tabs.Content>
        </Tabs.Root>
      </div>,
    )

    const snap = agent.snapshot()
    const countrySnap = snap.find(c => c.label === 'Country')
    expect(countrySnap?.items).toBeUndefined()
    expect(countrySnap?.more).toBe(65)

    const page1 = await agent.query({within: 'Country', from: 0})
    expect('items' in page1 && page1.items.length).toBe(50)
    expect('more' in page1 && page1.more).toBe(15)

    const page2 = await agent.query({within: 'Country', from: 50})
    expect('items' in page2 && page2.items.length).toBe(15)
    expect('more' in page2 && page2.more).toBe(0)

    const allWithClosed = await runInAct(() => agent.query({closed: true, kind: 'switch'}))
    expect(Array.isArray(allWithClosed)).toBe(true)
    if (Array.isArray(allWithClosed)) {
      expect(allWithClosed.map(c => c.label)).toContain('Alpha toggle')
      expect(allWithClosed.map(c => c.label)).toContain('Beta toggle')
    }
  })

  test('observe and createHistory record provenance and undoSource("agent") reverts only agent edits', async () => {
    const agent = createAgent()
    const history = createHistory(agent, {coalesce: false})
    const seen: ObservedChange[] = []
    const unsub = observe(change => seen.push(change))

    await renderDom(<SettingsApp />)

    await runInAct(() =>
      agent.act({
        steps: [
          {ref: 'Project name', action: 'setValue', args: ['Nova']},
          {ref: 'Weekly digest', action: 'setChecked', args: [true]},
          {ref: 'API signing secret', action: 'setValue', args: ['sk_live_new_secret']},
        ],
      }),
    )

    expect(seen.some(c => c.label === 'Project name' && c.source === 'agent' && c.value === 'Nova')).toBe(true)
    const secretEvent = seen.find(c => c.label === 'API signing secret')
    expect(secretEvent?.value).toBe('[redacted]')
    expect(secretEvent?.redacted).toBe(true)

    const entries = history.entries()
    expect(entries.length).toBeGreaterThanOrEqual(3)
    expect(history.describe(entries[0]!)).toContain('Agent set Project name to Nova')

    const {reverted, skipped} = await runInAct(() => history.undoSource('agent'))
    expect(reverted.length).toBeGreaterThanOrEqual(2)
    expect(skipped.some(e => e.label === 'API signing secret' && e.redacted)).toBe(true)

    const after = agent.snapshot()
    expect(after.find(c => c.label === 'Project name')?.value).toBe('Apollo')
    expect(after.find(c => c.label === 'Weekly digest')?.checked).toBe(false)

    unsub()
    history.destroy()
  })

  test('registerTools wires WebMCP modelContext with annotations, allow gate, and abort cleanup', async () => {
    const registered: Array<{
      tool: {
        name: string
        annotations?: Record<string, boolean>
        execute: (input: Record<string, unknown>) => Promise<unknown>
      }
      signal?: AbortSignal
    }> = []

    ;(document as Document & {modelContext?: unknown}).modelContext = {
      registerTool: (tool: never, opts?: {signal?: AbortSignal}) => {
        registered.push({tool, signal: opts?.signal})
      },
    }

    const agent = createAgent()
    await renderDom(<SettingsApp />)

    const unregister = registerTools(agent, {
      allow: step => !step.confirm,
    })

    expect(registered.map(r => r.tool.name)).toEqual(['act', 'query', 'snapshot'])
    expect(agentTools.map(t => t.name)).toEqual(['act', 'query', 'snapshot'])
    expect(registered[0]!.tool.annotations?.consequentialHint).toBe(true)
    expect(registered[2]!.tool.annotations?.readOnlyHint).toBe(true)

    const snap = (await registered[2]!.tool.execute({})) as Array<{label?: string}>
    expect(snap.some(c => c.label === 'Project name')).toBe(true)

    const actRes = (await runInAct(() =>
      registered[0]!.tool.execute({
        steps: [{ref: 'Project name', action: 'setValue', args: ['WebMCP']}],
      }),
    )) as {ok: boolean}
    expect(actRes.ok).toBe(true)

    const refused = (await runInAct(() =>
      registered[0]!.tool.execute({
        steps: [{ref: 'Delete project', action: 'press', args: ['Delete forever']}],
      }),
    )) as {ok: boolean; error?: {message: string}}
    expect(refused.ok).toBe(false)
    expect(refused.error?.message).toContain('Needs a person')

    unregister()
    expect(registered.every(r => r.signal?.aborted)).toBe(true)
    delete (document as Document & {modelContext?: unknown}).modelContext
  })

  test('custom primitives using useAgentControl plus Command, Collapsible, and Dialog join the bridge seamlessly', async () => {
    function CustomRating() {
      const [stars, setStars] = React.useState(3)
      const ref = React.useRef<HTMLDivElement | null>(null)
      useAgentControl({
        component: 'rating',
        elementRef: ref,
        getLabel: () => 'Product rating',
        getState: () => ({value: stars, min: 1, max: 5}),
        actions: {
          setValue: (next: unknown) => {
            const n = Number(next)
            if (n < 1 || n > 5) return false
            setStars(n)
            return true
          },
        },
      })
      return (
        <div ref={ref} aria-label="Product rating">
          {stars} stars
        </div>
      )
    }

    let ranCmd = ''
    const agent = createAgent()
    await renderDom(
      <div>
        <CustomRating />
        <Collapsible.Root>
          <Collapsible.Trigger>Advanced options</Collapsible.Trigger>
          <Collapsible.Content>
            <Switch label="Experimental cache" />
          </Collapsible.Content>
        </Collapsible.Root>
        <Command
          label="Quick actions"
          items={[
            {value: 'deploy', label: 'Deploy production', keywords: ['ship']},
            {value: 'logs', label: 'Inspect logs'},
          ]}
          onSelect={item => {
            ranCmd = item.value
          }}
        />
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button>Open profile</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>Profile modal</Dialog.Title>
            <Dialog.Close asChild>
              <Button>Done</Button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Root>
      </div>,
    )

    const res = await runInAct(() =>
      agent.act({
        steps: [
          {ref: 'Product rating', action: 'setValue', args: [5]},
          {ref: 'Experimental cache', action: 'setChecked', args: [true]},
          {ref: 'Quick actions', action: 'run', args: ['Deploy production']},
          {ref: 'Open profile', action: 'press', args: ['Done']},
        ],
      }),
    )

    expect(res.ok, res.error?.message).toBe(true)
    expect(ranCmd).toBe('deploy')
    expect(agent.snapshot().find(c => c.label === 'Product rating')?.value).toBe(5)
    expect(agent.snapshot().find(c => c.label === 'Experimental cache')?.checked).toBe(true)
  })
})
