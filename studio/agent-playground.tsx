import * as React from 'react'
import {
  Alert,
  AlertDialog,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Combobox,
  Field,
  Input,
  NumberInput,
  Select,
  Slider,
  Switch,
  Tabs,
  TagsInput,
  toaster,
} from '../src/index'
import {
  agentTools,
  createAgent,
  createHistory,
  registerTools,
  type AgentAction,
  type AgentComponent,
  type HistoryEntry,
} from '../src/agent'

const REGION_ITEMS = [
  {label: 'US East (Virginia)', value: 'us-east'},
  {label: 'EU Central (Frankfurt)', value: 'eu-central'},
  {label: 'AP South (Mumbai)', value: 'ap-south'},
]

const STACK_ITEMS = [
  {label: 'React 19 + Vite', value: 'react-vite'},
  {label: 'TanStack Start', value: 'tanstack-start'},
  {label: 'Next.js App Router', value: 'nextjs'},
  {label: 'Astro Islands', value: 'astro'},
]

type ConsoleTab = 'snapshot' | 'history' | 'tools'

interface PendingConfirm {
  action: AgentAction
  resolve: (ok: boolean) => void
}

interface AgentConsoleState {
  snapshot: AgentComponent[]
  historyEntries: HistoryEntry[]
  lastResult: string
  pendingConfirm: PendingConfirm | null
  settleConfirm: (ok: boolean) => void
  refreshInspectors: () => void
  describeEntry: (entry: HistoryEntry) => string | undefined
  runMultiStepPlaybook: () => Promise<void>
  runDestructivePlaybook: () => Promise<void>
  undoAgentEdits: () => Promise<void>
}

function createCoalescedTask(task: () => void): {schedule: () => void; cancel: () => void} {
  let timer: ReturnType<typeof setTimeout> | null = null
  const cancel = () => {
    if (timer) clearTimeout(timer)
    timer = null
  }
  return {
    schedule: () => {
      cancel()
      timer = setTimeout(task, 0)
    },
    cancel,
  }
}

function useAgentConsole(scopeRef: React.RefObject<HTMLDivElement | null>): AgentConsoleState {
  const [snapshot, setSnapshot] = React.useState<AgentComponent[]>([])
  const [historyEntries, setHistoryEntries] = React.useState<HistoryEntry[]>([])
  const [lastResult, setLastResult] = React.useState<string>('Ready: run an agent playbook or edit any control.')
  const [pendingConfirm, setPendingConfirm] = React.useState<PendingConfirm | null>(null)

  const agentRef = React.useRef<ReturnType<typeof createAgent> | null>(null)
  const historyRef = React.useRef<ReturnType<typeof createHistory> | null>(null)

  const refreshInspectors = React.useCallback(() => {
    if (agentRef.current) {
      setSnapshot(agentRef.current.snapshot())
    }
    if (historyRef.current) {
      setHistoryEntries(historyRef.current.entries())
    }
  }, [])

  React.useEffect(() => {
    const agent = createAgent({
      root: () => scopeRef.current,
      allow: action => {
        if (!action.confirm) return true
        return new Promise<boolean>(resolve => {
          setPendingConfirm({action, resolve})
        })
      },
    })
    agentRef.current = agent
    const history = createHistory(agent, {within: () => scopeRef.current, coalesce: false})
    historyRef.current = history
    const scheduledRefresh = createCoalescedTask(refreshInspectors)
    const unsub = agent.subscribe(scheduledRefresh.schedule)
    const unregisterWebMcp = registerTools(agent, {allow: () => true})
    ;(window as Window & {__superslateAgent?: typeof agent}).__superslateAgent = agent

    const timer = setTimeout(refreshInspectors, 20)
    return () => {
      clearTimeout(timer)
      scheduledRefresh.cancel()
      unregisterWebMcp()
      unsub()
      history.destroy()
      agent.destroy()
    }
  }, [scopeRef, refreshInspectors])

  const settleConfirm = (ok: boolean) => {
    const pending = pendingConfirm
    if (!pending) return
    setPendingConfirm(null)
    pending.resolve(ok)
  }

  const runMultiStepPlaybook = async () => {
    const agent = agentRef.current
    if (!agent) return
    const res = await agent.act({
      steps: [
        {ref: 'Project name', action: 'setValue', args: ['Atlas']},
        {ref: 'Primary region', action: 'setValue', args: ['EU Central (Frankfurt)']},
        {ref: 'Frontend stack', action: 'setValue', args: ['TanStack Start']},
        {ref: 'Weekly digest', action: 'setChecked', args: [true]},
        {ref: 'Worker concurrency', action: 'setValue', args: [12]},
        {ref: 'Team seats', action: 'setValue', args: [10]},
        {ref: 'Release tags', action: 'add', args: ['webmcp']},
        {ref: 'Invoice email', action: 'setValue', args: ['finance@atlas.dev']},
        {ref: 'Project name', action: 'expect', args: ['Atlas']},
        {ref: 'Save settings', action: 'press'},
      ],
    })
    setLastResult(
      res.ok
        ? `act() completed 10 steps in 1 call (${res.changes.length} state changes, closed Billing tab auto-revealed).`
        : `act() stopped at step ${res.error?.step}: ${res.error?.message}`,
    )
    refreshInspectors()
  }

  const runDestructivePlaybook = async () => {
    const agent = agentRef.current
    if (!agent) return
    setLastResult('Waiting for human approval on data-agent-confirm…')
    const res = await agent.act({
      steps: [{ref: 'Delete project', action: 'press', args: ['Delete forever']}],
    })
    setLastResult(
      res.ok
        ? 'Human approved data-agent-confirm step: destructive action executed.'
        : `Blocked: ${res.error?.message}`,
    )
    refreshInspectors()
  }

  const undoAgentEdits = async () => {
    const history = historyRef.current
    if (!history) return
    const {reverted, skipped} = await history.undoSource('agent')
    setLastResult(
      `undoSource('agent') reverted ${reverted.length} change(s)${skipped.length ? ` (${skipped.length} redacted secret skipped)` : ''}.`,
    )
    refreshInspectors()
  }

  return {
    snapshot,
    historyEntries,
    lastResult,
    pendingConfirm,
    settleConfirm,
    refreshInspectors,
    describeEntry: entry => historyRef.current?.describe(entry),
    runMultiStepPlaybook,
    runDestructivePlaybook,
    undoAgentEdits,
  }
}

function PlaygroundIntro() {
  const webMcpAvailable =
    typeof document !== 'undefined' &&
    Boolean((document as Document & {modelContext?: unknown}).modelContext)

  return (
    <div className="studio-cta-band">
      <div style={{display: 'grid', gap: 6, maxWidth: '64ch'}}>
        <span className="studio-spec">
          @SUPERSLATE/UI/AGENT · RUNTIME BRIDGE + WEBMCP · ZERO SCREENSHOTS
        </span>
        <h2 className="studio-comp-title" style={{margin: 0}}>
          Let AI agents read state and run multi-step workflows through your components.
        </h2>
        <p className="studio-comp-desc" style={{margin: 0}}>
          Every interactive primitive registers with a live bridge on mount. Run the playbooks
          below to see multi-step <code>act()</code>, closed-tab auto-reveal,{' '}
          <code>data-agent-confirm</code> human gates, <code>data-agent-secret</code> redaction,
          and agent-only undo live in your browser.
        </p>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
        <Badge variant={webMcpAvailable ? 'success' : 'secondary'} dot>
          {webMcpAvailable ? 'WebMCP active' : 'WebMCP ready (no browser host)'}
        </Badge>
        <a className="studio-chip" href="/ui/docs/agents.md" target="_blank" rel="noopener">
          /docs/agents.md ↗
        </a>
      </div>
    </div>
  )
}

interface AgentConfirmGateProps {
  pending: PendingConfirm
  onSettle: (ok: boolean) => void
}

function AgentConfirmGate({pending, onSettle}: AgentConfirmGateProps) {
  return (
    <AlertDialog.Root
      open
      onOpenChange={open => {
        if (!open) onSettle(false)
      }}
    >
      <AlertDialog.Content data-agent-hidden="">
        <AlertDialog.Header>
          <AlertDialog.Title>Human confirmation required</AlertDialog.Title>
          <AlertDialog.Description>
            Agent wants to run <code>{pending.action.action}</code> on{' '}
            <strong>{pending.action.label ?? pending.action.ref}</strong>: {pending.action.confirm}
          </AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel asChild>
            <Button variant="outline">Deny</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action asChild onClick={() => onSettle(true)}>
            <Button variant="destructive">Approve step</Button>
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}

interface WorkspaceSettingsPanelProps {
  scopeRef: React.RefObject<HTMLDivElement | null>
  onEdited: () => void
}

function WorkspaceSettingsPanel({scopeRef, onEdited}: WorkspaceSettingsPanelProps) {
  const [name, setName] = React.useState('Apollo')
  const [region, setRegion] = React.useState<string[]>(['us-east'])
  const [stack, setStack] = React.useState<string[]>(['react-vite'])
  const [digest, setDigest] = React.useState(false)
  const [concurrency, setConcurrency] = React.useState([4])
  const [seats, setSeats] = React.useState('5')
  const [tags, setTags] = React.useState(['edge', 'oklch'])
  const [invoiceEmail, setInvoiceEmail] = React.useState('billing@apollo.dev')
  const [apiSecret, setApiSecret] = React.useState('sk_live_94af_super_secret')

  React.useEffect(() => {
    const id = setTimeout(onEdited, 10)
    return () => clearTimeout(id)
  }, [name, region, stack, digest, concurrency, seats, tags, invoiceEmail, apiSecret, onEdited])

  return (
    <section className="studio-panel">
      <div className="studio-panel-head">
        <span>LIVE TARGET UI (MOUNTED @SUPERSLATE/UI PRIMITIVES)</span>
        <span>window.__superslateAgent</span>
      </div>
      <div ref={scopeRef} className="studio-block-stage" style={{display: 'grid', gap: 16}}>
        <Card>
          <CardHeader bordered>
            <CardTitle>Workspace settings</CardTitle>
            <CardDescription>
              Edit manually or let the agent drive every control in one call.
            </CardDescription>
          </CardHeader>
          <CardContent style={{display: 'grid', gap: 14}}>
            <Tabs.Root defaultValue="general" aria-label="Settings sections">
              <Tabs.List>
                <Tabs.Trigger value="general">General</Tabs.Trigger>
                <Tabs.Trigger value="billing">Billing (closed initially)</Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="general">
                <div style={{display: 'grid', gap: 12}}>
                  <Field.Root required>
                    <Field.Label>Project name</Field.Label>
                    <Input value={name} onChange={e => setName(e.target.value)} />
                  </Field.Root>

                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
                    <Field.Root>
                      <Field.Label>Primary region</Field.Label>
                      <Select.Root items={REGION_ITEMS} value={region} onValueChange={v => setRegion(v)}>
                        <Select.Trigger placeholder="Select region" />
                        <Select.Content />
                      </Select.Root>
                    </Field.Root>

                    <Field.Root>
                      <Field.Label>Frontend stack</Field.Label>
                      <Combobox items={STACK_ITEMS} value={stack} onValueChange={v => setStack(v)} />
                    </Field.Root>
                  </div>

                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'end'}}>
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
                  </div>

                  <TagsInput label="Release tags" value={tags} onValueChange={setTags} />

                  <Switch
                    label="Weekly digest"
                    description="Email summary of deployments and quota usage."
                    checked={digest}
                    onCheckedChange={setDigest}
                  />

                  <Field.Root>
                    <Field.Label>API signing secret</Field.Label>
                    <Input
                      data-agent-secret=""
                      value={apiSecret}
                      onChange={e => setApiSecret(e.target.value)}
                    />
                    <Field.Description>
                      Marked with <code>data-agent-secret</code>, so it reads as <code>"[redacted]"</code> in snapshots.
                    </Field.Description>
                  </Field.Root>
                </div>
              </Tabs.Content>

              <Tabs.Content value="billing">
                <div style={{display: 'grid', gap: 12}}>
                  <Field.Root>
                    <Field.Label>Invoice email</Field.Label>
                    <Input
                      type="email"
                      value={invoiceEmail}
                      onChange={e => setInvoiceEmail(e.target.value)}
                    />
                    <Field.Description>
                      Hidden while the General tab is active. <code>act()</code> switches here automatically.
                    </Field.Description>
                  </Field.Root>
                </div>
              </Tabs.Content>
            </Tabs.Root>

            <div data-agent-hidden="">
              <Alert
                variant="info"
                title="Hidden from agents (data-agent-hidden)"
                description="Controls inside this container never appear in snapshot() or query()."
              />
            </div>
          </CardContent>
          <CardFooter bordered style={{justifyContent: 'space-between', flexWrap: 'wrap'}}>
            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <Button variant="destructive" size="sm">
                  Delete project
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Content>
                <AlertDialog.Header>
                  <AlertDialog.Title>Delete project permanently?</AlertDialog.Title>
                  <AlertDialog.Description>
                    All environments, secrets, and logs will be removed immediately.
                  </AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                  <AlertDialog.Cancel asChild>
                    <Button variant="outline">Cancel</Button>
                  </AlertDialog.Cancel>
                  <AlertDialog.Action
                    asChild
                    onClick={() =>
                      toaster.error({
                        title: 'Demo deletion confirmed',
                        description: 'Approved through data-agent-confirm gate.',
                      })
                    }
                  >
                    <Button
                      variant="destructive"
                      data-agent-confirm="Permanently deletes the project and all deployments"
                    >
                      Delete forever
                    </Button>
                  </AlertDialog.Action>
                </AlertDialog.Footer>
              </AlertDialog.Content>
            </AlertDialog.Root>

            <Button
              size="sm"
              onClick={() =>
                toaster.success({
                  title: 'Workspace saved',
                  description: `${name} · ${region[0]} · ${stack[0]} · ${seats} seats`,
                })
              }
            >
              Save settings
            </Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  )
}

function AgentConsolePanel({
  snapshot,
  historyEntries,
  lastResult,
  refreshInspectors,
  describeEntry,
  runMultiStepPlaybook,
  runDestructivePlaybook,
  undoAgentEdits,
}: Omit<AgentConsoleState, 'pendingConfirm' | 'settleConfirm'>) {
  const [consoleTab, setConsoleTab] = React.useState<ConsoleTab>('snapshot')

  return (
    <section className="studio-panel">
      <div className="studio-panel-head">
        <span>AGENT CONSOLE &amp; LIVE SNAPSHOT</span>
        <span>{snapshot.filter(c => c.component !== 'closed' && c.component !== 'more' && !c.offPage).length} controls</span>
      </div>

      <div className="studio-agent-actions">
        <Button size="sm" onClick={runMultiStepPlaybook}>
          Run 10-step act()
        </Button>
        <Button size="sm" variant="destructive" onClick={runDestructivePlaybook}>
          Test data-agent-confirm
        </Button>
        <Button size="sm" variant="outline" onClick={undoAgentEdits}>
          Undo agent edits
        </Button>
      </div>

      <div className="studio-agent-status">{lastResult}</div>

      <div className="studio-panel-head" style={{borderTop: '1px solid var(--ss-hairline)'}}>
        <div className="studio-code-tabs" role="tablist" aria-label="Agent console inspector">
          {([
            {id: 'snapshot', label: 'snapshot()'},
            {id: 'history', label: `History (${historyEntries.length})`},
            {id: 'tools', label: 'agentTools / WebMCP'},
          ] as const).map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={consoleTab === tab.id}
              className={`studio-code-tab ${consoleTab === tab.id ? 'active' : ''}`}
              onClick={() => setConsoleTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button type="button" className="studio-copy-btn" onClick={refreshInspectors}>
          Refresh
        </button>
      </div>

      <div className="studio-code-body" style={{maxHeight: 520}}>
        {consoleTab === 'snapshot' && (
          <pre>
            <code>{JSON.stringify(snapshot, null, 2)}</code>
          </pre>
        )}
        {consoleTab === 'history' && (
          <div style={{display: 'grid', gap: 8}}>
            {historyEntries.length === 0 ? (
              <span style={{fontSize: '0.8rem', color: 'var(--ss-muted)'}}>
                No recorded mutations yet. Run a playbook or edit a control on the left.
              </span>
            ) : (
              [...historyEntries].reverse().map(entry => (
                <div key={entry.id} className="studio-history-row">
                  <Badge variant={entry.source === 'agent' ? 'info' : 'secondary'} size="sm">
                    {entry.source}
                  </Badge>
                  <span style={{fontSize: '0.78rem', fontFamily: 'var(--ss-font-mono)', flex: 1}}>
                    {describeEntry(entry)}
                    {entry.reverted ? ' (reverted)' : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
        {consoleTab === 'tools' && (
          <pre>
            <code>{JSON.stringify(agentTools, null, 2)}</code>
          </pre>
        )}
      </div>
    </section>
  )
}

export function AgentPlayground() {
  const scopeRef = React.useRef<HTMLDivElement | null>(null)
  const {pendingConfirm, settleConfirm, ...consoleState} = useAgentConsole(scopeRef)

  return (
    <div className="studio-agent-grid">
      <PlaygroundIntro />

      {pendingConfirm && <AgentConfirmGate pending={pendingConfirm} onSettle={settleConfirm} />}

      <div className="studio-agent-split">
        <WorkspaceSettingsPanel scopeRef={scopeRef} onEdited={consoleState.refreshInspectors} />
        <AgentConsolePanel {...consoleState} />
      </div>
    </div>
  )
}
