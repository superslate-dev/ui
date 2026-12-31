import * as React from 'react'
import registryData from './generated/registry.json'
import {
  Accordion,
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Collapsible,
  Combobox,
  Command,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Input,
  Kbd,
  Menu,
  NumberInput,
  Pagination,
  PinInput,
  Popover,
  Progress,
  RadioGroup,
  Select,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tabs,
  TagsInput,
  Textarea,
  Tooltip,
  toaster,
  type CheckedState,
} from '../src/index'

export interface ComponentDemoSpec {
  usage: string
  render: () => React.ReactNode
}

function AccordionDemo() {
  return (
    <div className="studio-demo-stack">
      <Accordion.Root variant="bordered" defaultValue={['tokens']}>
        <Accordion.Item value="tokens">
          <Accordion.Trigger>How are styles authored?</Accordion.Trigger>
          <Accordion.Content>
            Plain CSS Modules paired with OKLCH CSS custom properties. No Tailwind config or runtime
            CSS-in-JS required.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="zag">
          <Accordion.Trigger>Why Zag.js state machines?</Accordion.Trigger>
          <Accordion.Content>
            Keyboard roving focus, ARIA contracts, pointer dismissal, and portal behavior are driven
            by finite state machines rather than ad-hoc effects.
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="dual">
          <Accordion.Trigger>npm package or copy-paste CLI?</Accordion.Trigger>
          <Accordion.Content>
            Both ship from one source tree. Install @superslate/ui from npm or run npx @superslate/ui
            add accordion to own the TSX and CSS directly.
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}

function AlertDemo() {
  const [dismissed, setDismissed] = React.useState(false)
  return (
    <div className="studio-demo-stack">
      {!dismissed ? (
        <Alert
          variant="info"
          title="Trusted Publishing enabled"
          description="Releases on v*.*.* tags publish directly from GitHub Actions with Sigstore provenance."
          onClose={() => setDismissed(true)}
        />
      ) : (
        <Button variant="outline" size="sm" onClick={() => setDismissed(false)}>
          Restore dismissible alert
        </Button>
      )}
      <Alert
        variant="success"
        title="Migration verified"
        description="Up, down, and replay checks passed against disposable Postgres."
      />
      <Alert
        variant="warning"
        title="Approaching seat quota"
        description="4 of 5 staging workers are active on the current tier."
      />
      <Alert
        variant="destructive"
        title="Webhook signature rejected"
        description="Verify POLAR_WEBHOOK_SECRET matches the active endpoint."
      />
    </div>
  )
}

function AlertDialogDemo() {
  const [status, setStatus] = React.useState('Idle')
  return (
    <div className="studio-demo-box">
      <AlertDialog.Root>
        <AlertDialog.Trigger asChild>
          <Button variant="destructive">Revoke API key</Button>
        </AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Revoke production key?</AlertDialog.Title>
            <AlertDialog.Description>
              Any worker using sk_live_94af will receive HTTP 401 immediately. This cannot be undone.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel asChild>
              <Button variant="outline">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild onClick={() => setStatus('Key revoked')}>
              <Button variant="destructive">Revoke key</Button>
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <span className="studio-demo-note">Last action: {status}</span>
    </div>
  )
}

function AvatarDemo() {
  return (
    <div className="studio-demo-row">
      <Avatar name="Ada Lovelace" size="xs" />
      <Avatar name="Grace Hopper" size="sm" status="online" />
      <Avatar name="Ken Thompson" size="md" status="away" />
      <Avatar name="Margaret Hamilton" size="lg" shape="rounded" status="busy" />
      <Avatar name="Soham Sarkar" size="xl" status="online" />
    </div>
  )
}

function BadgeDemo() {
  return (
    <div className="studio-demo-row">
      <Badge variant="default">Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="success" dot>
        Operational
      </Badge>
      <Badge variant="warning" dot>
        Degraded
      </Badge>
      <Badge variant="destructive" dot>
        Failed
      </Badge>
      <Badge variant="info">v0.1.0</Badge>
    </div>
  )
}

function BreadcrumbDemo() {
  return (
    <Breadcrumb.Root>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#breadcrumb" onClick={e => e.preventDefault()}>
            Workspace
          </Breadcrumb.Link>
          <Breadcrumb.Separator />
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#breadcrumb" onClick={e => e.preventDefault()}>
            Settings
          </Breadcrumb.Link>
          <Breadcrumb.Separator />
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Breadcrumb.Page>Billing</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  )
}

function ButtonDemo() {
  const [loading, setLoading] = React.useState(false)
  return (
    <div className="studio-demo-box">
      <div className="studio-demo-row">
        <Button variant="default">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="studio-demo-row">
        <Button size="sm" variant="outline">
          Small
        </Button>
        <Button size="md" variant="outline">
          Medium
        </Button>
        <Button size="lg" variant="outline">
          Large
        </Button>
        <Button
          variant="default"
          isLoading={loading}
          onClick={() => {
            setLoading(true)
            setTimeout(() => setLoading(false), 1100)
          }}
        >
          {loading ? 'Deploying…' : 'Trigger loading'}
        </Button>
      </div>
    </div>
  )
}

function CardDemo() {
  return (
    <div className="studio-demo-stack">
      <Card interactive>
        <CardHeader bordered hasAction>
          <CardTitle>Edge Worker deployment</CardTitle>
          <CardDescription>superslate-ui · production</CardDescription>
          <CardAction>
            <Badge variant="success" dot>
              Live
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p style={{margin: 0, fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)'}}>
            Static assets and registry JSON are served from Cloudflare Workers with zero cold start.
          </p>
        </CardContent>
        <CardFooter bordered style={{justifyContent: 'flex-end'}}>
          <Button variant="outline" size="sm">
            Inspect logs
          </Button>
          <Button size="sm">Redeploy</Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function CheckboxDemo() {
  const [state, setState] = React.useState<CheckedState>('indeterminate')
  return (
    <div className="studio-demo-stack" style={{maxWidth: 340}}>
      <Checkbox
        checked={state}
        onCheckedChange={setState}
        label="Select all workspaces"
        description={`Current state: ${String(state)}`}
      />
      <Checkbox
        defaultChecked
        label="Require OIDC provenance"
        description="Disallow static npm tokens on release tags."
      />
      <Checkbox disabled label="Disabled option" />
    </div>
  )
}

function DialogDemo() {
  const [name, setName] = React.useState('Supercollective')
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>Edit workspace</Button>
      </Dialog.Trigger>
      <Dialog.Content size="md">
        <Dialog.Header>
          <Dialog.Title>Workspace profile</Dialog.Title>
          <Dialog.Description>
            Update the organization display name shown across invoices and invite emails.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <Field.Root required>
            <Field.Label>Organization name</Field.Label>
            <Input value={name} onChange={e => setName(e.target.value)} />
            <Field.Description>Visible to all team members.</Field.Description>
          </Field.Root>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close asChild>
            <Button variant="outline">Cancel</Button>
          </Dialog.Close>
          <Dialog.Close asChild>
            <Button>Save changes</Button>
          </Dialog.Close>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  )
}

function DrawerDemo() {
  return (
    <div className="studio-demo-row">
      {(['right', 'left', 'bottom'] as const).map(side => (
        <Drawer.Root key={side}>
          <Drawer.Trigger asChild>
            <Button variant="outline">Open {side} drawer</Button>
          </Drawer.Trigger>
          <Drawer.Content side={side} size="md">
            <Drawer.Header>
              <Drawer.Title>Audit log filters ({side})</Drawer.Title>
              <Drawer.Description>
                Narrow events by actor, resource type, or environment.
              </Drawer.Description>
            </Drawer.Header>
            <Drawer.Body>
              <Field.Root>
                <Field.Label>Actor email</Field.Label>
                <Input placeholder="ops@superslate.dev" />
              </Field.Root>
              <Checkbox defaultChecked label="Include automated CI actions" />
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.Close asChild>
                <Button variant="outline">Reset</Button>
              </Drawer.Close>
              <Drawer.Close asChild>
                <Button>Apply filters</Button>
              </Drawer.Close>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  )
}

function EmptyStateDemo() {
  return (
    <div className="studio-demo-stack">
      <EmptyState
        title="No webhook endpoints yet"
        description="Register a HTTPS receiver to get signed billing and membership events."
        action={<Button size="sm">Create endpoint</Button>}
      />
    </div>
  )
}

function FieldDemo() {
  const [slug, setSlug] = React.useState('acme-prod')
  const isInvalid = !/^[a-z0-9-]+$/.test(slug)
  return (
    <div className="studio-demo-stack" style={{maxWidth: 360}}>
      <Field.Root invalid={isInvalid} required>
        <Field.Label>Workspace slug</Field.Label>
        <Input
          value={slug}
          onChange={e => setSlug(e.target.value)}
          prefix="superslate.dev/"
          placeholder="my-team"
        />
        {isInvalid ? (
          <Field.Error>Use lowercase letters, numbers, and hyphens only.</Field.Error>
        ) : (
          <Field.Description>Try typing an uppercase letter or space to see ARIA validation.</Field.Description>
        )}
      </Field.Root>
    </div>
  )
}

function InputDemo() {
  return (
    <div className="studio-demo-stack" style={{maxWidth: 380}}>
      <Input size="sm" placeholder="Small input" />
      <Input prefix="https://" suffix=".superslate.dev" placeholder="workspace" />
      <Textarea placeholder="Release notes or migration checklist..." />
    </div>
  )
}

function KbdDemo() {
  return (
    <div className="studio-demo-row">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
      <span className="studio-demo-note">Command palette</span>
      <Separator orientation="vertical" style={{height: 18}} />
      <Kbd>Shift</Kbd>
      <Kbd>Alt</Kbd>
      <Kbd>P</Kbd>
    </div>
  )
}

function MenuDemo() {
  const [selected, setSelected] = React.useState('None')
  return (
    <div className="studio-demo-box">
      <Menu.Root onSelect={setSelected}>
        <Menu.Trigger asChild>
          <Button variant="outline">Workspace actions ▾</Button>
        </Menu.Trigger>
        <Menu.Content>
          <Menu.Group label="Navigation">
            <Menu.Item value="settings" shortcut="⌘,">
              Settings
            </Menu.Item>
            <Menu.Item value="members" shortcut="G M">
              Team members
            </Menu.Item>
            <Menu.Item value="billing" shortcut="G B">
              Billing
            </Menu.Item>
          </Menu.Group>
          <Menu.Separator />
          <Menu.Item value="delete" destructive>
            Delete workspace
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <span className="studio-demo-note">Selected: {selected}</span>
    </div>
  )
}

function PaginationDemo() {
  const [page, setPage] = React.useState(3)
  return (
    <div className="studio-demo-box">
      <Pagination count={140} pageSize={10} page={page} onPageChange={setPage} />
      <span className="studio-demo-note">Page {page} of 14</span>
    </div>
  )
}

function PopoverDemo() {
  return (
    <Popover.Root placement="bottom">
      <Popover.Trigger asChild>
        <Button variant="outline">Configure rate limit</Button>
      </Popover.Trigger>
      <Popover.Content hasArrow>
        <Popover.Header>
          <div>
            <Popover.Title>API rate limit</Popover.Title>
            <Popover.Description>Requests per minute per organization.</Popover.Description>
          </div>
          <Popover.Close />
        </Popover.Header>
        <Input defaultValue="600" suffix="req/m" />
      </Popover.Content>
    </Popover.Root>
  )
}

const REGION_ITEMS = [
  {label: 'US East (Virginia)', value: 'us-east'},
  {label: 'EU Central (Frankfurt)', value: 'eu-central'},
  {label: 'AP South (Mumbai)', value: 'ap-south'},
  {label: 'AP Northeast (Tokyo)', value: 'ap-northeast', disabled: true},
]

function SelectDemo() {
  const [value, setValue] = React.useState<string[]>(['ap-south'])
  return (
    <div className="studio-demo-stack" style={{maxWidth: 320}}>
      <Field.Root>
        <Field.Label>Primary database region</Field.Label>
        <Select.Root items={REGION_ITEMS} value={value} onValueChange={v => setValue(v)}>
          <Select.Trigger placeholder="Select region" />
          <Select.Content />
        </Select.Root>
        <Field.Description>Selected value: {value.join(', ') || 'none'}</Field.Description>
      </Field.Root>
    </div>
  )
}

function SeparatorDemo() {
  return (
    <div className="studio-demo-stack" style={{maxWidth: 360}}>
      <div style={{fontSize: 'var(--text-sm)', fontWeight: 500}}>Horizontal &amp; vertical rules</div>
      <Separator />
      <div className="studio-demo-row" style={{justifyContent: 'flex-start', height: 22}}>
        <span style={{fontSize: 'var(--text-sm)'}}>Docs</span>
        <Separator orientation="vertical" />
        <span style={{fontSize: 'var(--text-sm)'}}>Registry</span>
        <Separator orientation="vertical" />
        <span style={{fontSize: 'var(--text-sm)'}}>Tokens</span>
      </div>
    </div>
  )
}

function SkeletonDemo() {
  return (
    <div className="studio-demo-stack" style={{maxWidth: 340}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
        <Skeleton variant="circle" width={40} height={40} />
        <div style={{flex: 1, display: 'grid', gap: 8}}>
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="90%" />
        </div>
      </div>
      <Skeleton variant="rect" width="100%" height={72} />
    </div>
  )
}

function SpinnerDemo() {
  return (
    <div className="studio-demo-row" style={{gap: 20}}>
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>
  )
}

function SwitchDemo() {
  const [checked, setChecked] = React.useState(true)
  return (
    <div className="studio-demo-stack" style={{maxWidth: 340}}>
      <Switch
        checked={checked}
        onCheckedChange={setChecked}
        label="Strict 2FA publishing"
        description={checked ? 'Bypass tokens are blocked.' : 'Granular bypass tokens allowed.'}
      />
      <div className="studio-demo-row" style={{justifyContent: 'flex-start'}}>
        <Switch size="sm" defaultChecked label="Small" />
        <Switch size="md" defaultChecked label="Medium" />
        <Switch size="lg" defaultChecked label="Large" />
      </div>
    </div>
  )
}

function TabsDemo() {
  return (
    <div className="studio-demo-stack" style={{maxWidth: 440}}>
      <Tabs.Root defaultValue="overview" variant="line">
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="deployments">Deployments</Tabs.Trigger>
          <Tabs.Trigger value="secrets">Secrets</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">
          <p style={{margin: 0, fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)'}}>
            Line tabs follow WAI-ARIA roving tabindex and Home/End keyboard navigation.
          </p>
        </Tabs.Content>
        <Tabs.Content value="deployments">
          <p style={{margin: 0, fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)'}}>
            Last production deploy completed in 29s via Cloudflare Workers Builds.
          </p>
        </Tabs.Content>
        <Tabs.Content value="secrets">
          <p style={{margin: 0, fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)'}}>
            4 runtime bindings configured across production and staging.
          </p>
        </Tabs.Content>
      </Tabs.Root>
      <Tabs.Root defaultValue="cli" variant="pill">
        <Tabs.List>
          <Tabs.Trigger value="cli">Source CLI</Tabs.Trigger>
          <Tabs.Trigger value="npm">npm Package</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="cli">
          <code style={{fontSize: 'var(--text-xs)'}}>npx @superslate/ui add tabs</code>
        </Tabs.Content>
        <Tabs.Content value="npm">
          <code style={{fontSize: 'var(--text-xs)'}}>npm install @superslate/ui</code>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  )
}

function ToastDemo() {
  return (
    <div className="studio-demo-row">
      <Button
        variant="default"
        onClick={() =>
          toaster.success({
            title: 'Deployment promoted',
            description: 'superslate-ui@0.1.0 is now serving traffic on superslate.dev/ui/.',
          })
        }
      >
        Success toast
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toaster.info({
            title: 'Registry synced',
            description: `${registryData.items.length} component schemas written to /ui/r/registry.json.`,
            action: {
              label: 'Undo',
              onClick: () => toaster.dismiss(),
            },
          })
        }
      >
        Info + action
      </Button>
      <Button
        variant="destructive"
        onClick={() =>
          toaster.error({
            title: 'Build failed',
            description: 'TypeScript reported 1 error in src/index.ts.',
          })
        }
      >
        Error toast
      </Button>
    </div>
  )
}

function TooltipDemo() {
  return (
    <div className="studio-demo-row">
      <Tooltip.Root placement="top" openDelay={120}>
        <Tooltip.Trigger asChild>
          <Button variant="outline">Hover or focus (Top)</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>Powered by @zag-js/tooltip</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root placement="bottom" openDelay={120}>
        <Tooltip.Trigger asChild>
          <Button variant="secondary">Bottom tooltip</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>Esc dismisses open tooltips immediately</Tooltip.Content>
      </Tooltip.Root>
    </div>
  )
}

function CollapsibleDemo() {
  return (
    <div className="studio-demo-stack" style={{maxWidth: 380}}>
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>Edge runtime bindings (3)</Collapsible.Trigger>
        <Collapsible.Content>
          <div style={{display: 'grid', gap: 6}}>
            <Badge variant="outline">DB · Postgres 17</Badge>
            <Badge variant="outline">R2 · uploads-prod</Badge>
            <Badge variant="outline">KV · session-cache</Badge>
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}

const RUNTIME_ITEMS = [
  {label: 'Cloudflare Workers', value: 'workers'},
  {label: 'Bun Standalone Binary', value: 'bun'},
  {label: 'Node.js 22 LTS', value: 'node'},
  {label: 'Deno Deploy', value: 'deno'},
  {label: 'AWS Lambda', value: 'lambda'},
]

function ComboboxDemo() {
  const [value, setValue] = React.useState<string[]>(['workers'])
  return (
    <div className="studio-demo-stack" style={{maxWidth: 340}}>
      <Field.Root>
        <Field.Label>Deployment target</Field.Label>
        <Combobox items={RUNTIME_ITEMS} value={value} onValueChange={v => setValue(v)} />
        <Field.Description>Selected: {value.join(', ') || 'none'}</Field.Description>
      </Field.Root>
    </div>
  )
}

function CommandDemo() {
  const [last, setLast] = React.useState('None')
  return (
    <div className="studio-demo-stack" style={{maxWidth: 420}}>
      <Command
        label="Workspace commands"
        items={[
          {value: 'deploy', label: 'Deploy to production', group: 'Actions', keywords: ['ship', 'publish'], shortcut: '⌘⇧D'},
          {value: 'rotate', label: 'Rotate API key', group: 'Actions', keywords: ['secret', 'token']},
          {value: 'tokens', label: 'Open OKLCH token inspector', group: 'Navigation', shortcut: 'G T'},
          {value: 'agent', label: 'Inspect WebMCP agent bridge', group: 'Navigation', keywords: ['ai', 'mcp']},
        ]}
        onSelect={item => setLast(item.label)}
      />
      <span className="studio-demo-note">Last command: {last}</span>
    </div>
  )
}

function NumberInputDemo() {
  const [seats, setSeats] = React.useState('8')
  return (
    <div className="studio-demo-stack" style={{maxWidth: 260}}>
      <Field.Root>
        <Field.Label>Workspace seats</Field.Label>
        <NumberInput value={seats} min={1} max={100} step={1} onValueChange={v => setSeats(v)} />
        <Field.Description>Bounded 1–100 with stepper triggers.</Field.Description>
      </Field.Root>
    </div>
  )
}

function PinInputDemo() {
  const [code, setCode] = React.useState('')
  return (
    <div className="studio-demo-box">
      <PinInput
        label="One-time verification code"
        length={6}
        onValueChange={(_v, str) => setCode(str)}
      />
      <span className="studio-demo-note">
        Entered: {code || 'waiting…'} (auto-redacted in agent snapshots)
      </span>
    </div>
  )
}

function ProgressDemo() {
  const [val, setVal] = React.useState(68)
  return (
    <div className="studio-demo-stack" style={{maxWidth: 380}}>
      <Progress label="Build pipeline" value={val} showValue />
      <Progress label="Storage quota" value={91} variant="warning" showValue size="sm" />
      <Progress label="Syncing edge cache" value={null} variant="success" />
      <div className="studio-demo-row" style={{justifyContent: 'flex-start'}}>
        <Button size="sm" variant="outline" onClick={() => setVal(v => Math.max(0, v - 15))}>
          -15%
        </Button>
        <Button size="sm" variant="outline" onClick={() => setVal(v => Math.min(100, v + 15))}>
          +15%
        </Button>
      </div>
    </div>
  )
}

function RadioGroupDemo() {
  const [tier, setTier] = React.useState('pro')
  return (
    <div className="studio-demo-stack" style={{maxWidth: 360}}>
      <RadioGroup
        label="Billing plan"
        value={tier}
        onValueChange={setTier}
        items={[
          {value: 'starter', label: 'Starter', description: 'Up to 3 team seats and community support.'},
          {value: 'pro', label: 'Pro', description: 'Unlimited seats, audit logs, and priority deploys.'},
          {value: 'enterprise', label: 'Enterprise', description: 'Dedicated VPC, SAML SSO, and custom SLAs.'},
        ]}
      />
    </div>
  )
}

function SliderDemo() {
  const [val, setVal] = React.useState([6])
  return (
    <div className="studio-demo-stack" style={{maxWidth: 360}}>
      <Slider
        label="Worker concurrency"
        min={1}
        max={16}
        step={1}
        value={val}
        onValueChange={setVal}
        formatValue={v => `${v[0]} workers`}
      />
    </div>
  )
}

function TagsInputDemo() {
  const [tags, setTags] = React.useState(['react-19', 'zag-js', 'webmcp'])
  return (
    <div className="studio-demo-stack" style={{maxWidth: 380}}>
      <TagsInput
        label="Release keywords"
        value={tags}
        onValueChange={setTags}
        placeholder="Type and press Enter…"
      />
    </div>
  )
}

export const COMPONENT_DEMOS: Record<string, ComponentDemoSpec> = {
  accordion: {
    render: () => <AccordionDemo />,
    usage: `import {Accordion} from '@superslate/ui'

<Accordion.Root variant="bordered" defaultValue={['tokens']}>
  <Accordion.Item value="tokens">
    <Accordion.Trigger>How are styles authored?</Accordion.Trigger>
    <Accordion.Content>Plain CSS Modules + OKLCH tokens.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>`,
  },
  alert: {
    render: () => <AlertDemo />,
    usage: `import {Alert} from '@superslate/ui'

<Alert
  variant="success"
  title="Migration verified"
  description="Up, down, and replay checks passed."
  onClose={() => {}}
/>`,
  },
  'alert-dialog': {
    render: () => <AlertDialogDemo />,
    usage: `import {AlertDialog, Button} from '@superslate/ui'

<AlertDialog.Root>
  <AlertDialog.Trigger asChild>
    <Button variant="destructive">Revoke API key</Button>
  </AlertDialog.Trigger>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>Revoke production key?</AlertDialog.Title>
      <AlertDialog.Description>This action cannot be undone.</AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel asChild><Button variant="outline">Cancel</Button></AlertDialog.Cancel>
      <AlertDialog.Action asChild><Button variant="destructive">Revoke</Button></AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>`,
  },
  avatar: {
    render: () => <AvatarDemo />,
    usage: `import {Avatar} from '@superslate/ui'

<Avatar name="Ada Lovelace" size="md" status="online" />`,
  },
  badge: {
    render: () => <BadgeDemo />,
    usage: `import {Badge} from '@superslate/ui'

<Badge variant="success" dot>Operational</Badge>`,
  },
  breadcrumb: {
    render: () => <BreadcrumbDemo />,
    usage: `import {Breadcrumb} from '@superslate/ui'

<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.Link href="/">Workspace</Breadcrumb.Link>
      <Breadcrumb.Separator />
    </Breadcrumb.Item>
    <Breadcrumb.Item>
      <Breadcrumb.Page>Billing</Breadcrumb.Page>
    </Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>`,
  },
  button: {
    render: () => <ButtonDemo />,
    usage: `import {Button} from '@superslate/ui'

<Button variant="default" size="md">Deploy</Button>
<Button variant="outline" isLoading>Building…</Button>`,
  },
  card: {
    render: () => <CardDemo />,
    usage: `import {Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Button} from '@superslate/ui'

<Card interactive>
  <CardHeader bordered>
    <CardTitle>Edge Worker</CardTitle>
    <CardDescription>production</CardDescription>
  </CardHeader>
  <CardContent>Zero cold starts.</CardContent>
  <CardFooter bordered><Button size="sm">Redeploy</Button></CardFooter>
</Card>`,
  },
  checkbox: {
    render: () => <CheckboxDemo />,
    usage: `import {Checkbox} from '@superslate/ui'

<Checkbox defaultChecked label="Require OIDC provenance" />`,
  },
  dialog: {
    render: () => <DialogDemo />,
    usage: `import {Dialog, Button} from '@superslate/ui'

<Dialog.Root>
  <Dialog.Trigger asChild><Button>Edit workspace</Button></Dialog.Trigger>
  <Dialog.Content size="md">
    <Dialog.Header>
      <Dialog.Title>Workspace profile</Dialog.Title>
      <Dialog.Description>Update your team settings.</Dialog.Description>
    </Dialog.Header>
    <Dialog.Body>...</Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close>
      <Dialog.Close asChild><Button>Save</Button></Dialog.Close>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>`,
  },
  drawer: {
    render: () => <DrawerDemo />,
    usage: `import {Drawer, Button} from '@superslate/ui'

<Drawer.Root>
  <Drawer.Trigger asChild><Button variant="outline">Filters</Button></Drawer.Trigger>
  <Drawer.Content side="right" size="md">
    <Drawer.Header><Drawer.Title>Audit log filters</Drawer.Title></Drawer.Header>
    <Drawer.Body>...</Drawer.Body>
  </Drawer.Content>
</Drawer.Root>`,
  },
  'empty-state': {
    render: () => <EmptyStateDemo />,
    usage: `import {EmptyState, Button} from '@superslate/ui'

<EmptyState
  title="No webhook endpoints yet"
  description="Register a HTTPS receiver for signed events."
  action={<Button size="sm">Create endpoint</Button>}
/>`,
  },
  field: {
    render: () => <FieldDemo />,
    usage: `import {Field, Input} from '@superslate/ui'

<Field.Root invalid={hasError} required>
  <Field.Label>Workspace slug</Field.Label>
  <Input prefix="superslate.dev/" />
  <Field.Error>Use lowercase letters and hyphens.</Field.Error>
</Field.Root>`,
  },
  input: {
    render: () => <InputDemo />,
    usage: `import {Input, Textarea} from '@superslate/ui'

<Input prefix="https://" suffix=".superslate.dev" placeholder="workspace" />
<Textarea placeholder="Release notes..." />`,
  },
  kbd: {
    render: () => <KbdDemo />,
    usage: `import {Kbd} from '@superslate/ui'

<Kbd>⌘</Kbd><Kbd>K</Kbd>`,
  },
  menu: {
    render: () => <MenuDemo />,
    usage: `import {Menu, Button} from '@superslate/ui'

<Menu.Root onSelect={console.log}>
  <Menu.Trigger asChild><Button variant="outline">Actions</Button></Menu.Trigger>
  <Menu.Content>
    <Menu.Item value="settings" shortcut="⌘,">Settings</Menu.Item>
    <Menu.Separator />
    <Menu.Item value="delete" destructive>Delete</Menu.Item>
  </Menu.Content>
</Menu.Root>`,
  },
  pagination: {
    render: () => <PaginationDemo />,
    usage: `import {Pagination} from '@superslate/ui'

<Pagination count={140} pageSize={10} page={page} onPageChange={setPage} />`,
  },
  popover: {
    render: () => <PopoverDemo />,
    usage: `import {Popover, Button} from '@superslate/ui'

<Popover.Root placement="bottom">
  <Popover.Trigger asChild><Button variant="outline">Rate limit</Button></Popover.Trigger>
  <Popover.Content hasArrow>
    <Popover.Title>API rate limit</Popover.Title>
    <Popover.Description>Requests per minute.</Popover.Description>
  </Popover.Content>
</Popover.Root>`,
  },
  select: {
    render: () => <SelectDemo />,
    usage: `import {Select} from '@superslate/ui'

const items = [{label: 'US East', value: 'us-east'}, {label: 'AP South', value: 'ap-south'}]

<Select.Root items={items} defaultValue={['ap-south']}>
  <Select.Trigger placeholder="Select region" />
  <Select.Content />
</Select.Root>`,
  },
  separator: {
    render: () => <SeparatorDemo />,
    usage: `import {Separator} from '@superslate/ui'

<Separator />
<Separator orientation="vertical" />`,
  },
  skeleton: {
    render: () => <SkeletonDemo />,
    usage: `import {Skeleton} from '@superslate/ui'

<Skeleton variant="circle" width={40} height={40} />
<Skeleton variant="text" width="80%" />`,
  },
  spinner: {
    render: () => <SpinnerDemo />,
    usage: `import {Spinner} from '@superslate/ui'

<Spinner size="md" label="Loading workspace" />`,
  },
  switch: {
    render: () => <SwitchDemo />,
    usage: `import {Switch} from '@superslate/ui'

<Switch defaultChecked label="Strict 2FA publishing" />`,
  },
  tabs: {
    render: () => <TabsDemo />,
    usage: `import {Tabs} from '@superslate/ui'

<Tabs.Root defaultValue="overview">
  <Tabs.List>
    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
    <Tabs.Trigger value="secrets">Secrets</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="overview">Overview panel</Tabs.Content>
  <Tabs.Content value="secrets">Secrets panel</Tabs.Content>
</Tabs.Root>`,
  },
  toast: {
    render: () => <ToastDemo />,
    usage: `import {Toaster, toaster, Button} from '@superslate/ui'

// Render <Toaster /> once near your app root
<Button onClick={() => toaster.success({title: 'Saved'})}>Save</Button>`,
  },
  tooltip: {
    render: () => <TooltipDemo />,
    usage: `import {Tooltip, Button} from '@superslate/ui'

<Tooltip.Root placement="top">
  <Tooltip.Trigger asChild><Button variant="outline">Hover</Button></Tooltip.Trigger>
  <Tooltip.Content>Powered by @zag-js/tooltip</Tooltip.Content>
</Tooltip.Root>`,
  },
  collapsible: {
    render: () => <CollapsibleDemo />,
    usage: `import {Collapsible} from '@superslate/ui'

<Collapsible.Root defaultOpen>
  <Collapsible.Trigger>Edge runtime bindings</Collapsible.Trigger>
  <Collapsible.Content>DB, R2, and KV bindings.</Collapsible.Content>
</Collapsible.Root>`,
  },
  combobox: {
    render: () => <ComboboxDemo />,
    usage: `import {Combobox} from '@superslate/ui'

<Combobox
  items={[{label: 'Cloudflare Workers', value: 'workers'}, {label: 'Bun', value: 'bun'}]}
  defaultValue={['workers']}
/>`,
  },
  command: {
    render: () => <CommandDemo />,
    usage: `import {Command} from '@superslate/ui'

<Command
  label="Workspace commands"
  items={[{value: 'deploy', label: 'Deploy to production', keywords: ['ship']}]}
  onSelect={item => console.log(item.value)}
/>`,
  },
  'number-input': {
    render: () => <NumberInputDemo />,
    usage: `import {NumberInput} from '@superslate/ui'

<NumberInput defaultValue="8" min={1} max={100} />`,
  },
  'pin-input': {
    render: () => <PinInputDemo />,
    usage: `import {PinInput} from '@superslate/ui'

<PinInput label="Verification code" length={6} onValueComplete={(_v, code) => console.log(code)} />`,
  },
  progress: {
    render: () => <ProgressDemo />,
    usage: `import {Progress} from '@superslate/ui'

<Progress label="Build pipeline" value={68} showValue />`,
  },
  'radio-group': {
    render: () => <RadioGroupDemo />,
    usage: `import {RadioGroup} from '@superslate/ui'

<RadioGroup
  label="Billing plan"
  defaultValue="pro"
  items={[{value: 'starter', label: 'Starter'}, {value: 'pro', label: 'Pro'}]}
/>`,
  },
  slider: {
    render: () => <SliderDemo />,
    usage: `import {Slider} from '@superslate/ui'

<Slider label="Worker concurrency" min={1} max={16} defaultValue={[6]} />`,
  },
  'tags-input': {
    render: () => <TagsInputDemo />,
    usage: `import {TagsInput} from '@superslate/ui'

<TagsInput label="Release keywords" defaultValue={['react-19', 'webmcp']} />`,
  },
}
