import * as React from 'react'
import registryData from './generated/registry.json'
import {
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Kbd,
  Menu,
  Pagination,
  Popover,
  Select,
  Separator,
  Switch,
  Tabs,
  toaster,
} from '../src/index'

const MEMBERS = [
  {name: 'Soham Sarkar', email: 'soham@superslate.dev', role: 'owner', status: 'Active'},
  {name: 'Maya Lin', email: 'maya@superslate.dev', role: 'admin', status: 'Active'},
  {name: 'Devon Brooks', email: 'devon@superslate.dev', role: 'member', status: 'Active'},
  {name: 'Priya Nair', email: 'priya@superslate.dev', role: 'member', status: 'Invited'},
  {name: 'Lucas Weber', email: 'lucas@superslate.dev', role: 'admin', status: 'Active'},
  {name: 'Elena Costa', email: 'elena@superslate.dev', role: 'member', status: 'Invited'},
]

const ROLE_FILTER = [
  {label: 'All roles', value: 'all'},
  {label: 'Owner', value: 'owner'},
  {label: 'Admin', value: 'admin'},
  {label: 'Member', value: 'member'},
]

function DataTableBlock() {
  const [query, setQuery] = React.useState('')
  const [role, setRole] = React.useState<string[]>(['all'])
  const [page, setPage] = React.useState(1)

  const filtered = MEMBERS.filter(member => {
    const matchesQuery =
      !query.trim() ||
      member.name.toLowerCase().includes(query.toLowerCase()) ||
      member.email.toLowerCase().includes(query.toLowerCase())
    const activeRole = role[0] ?? 'all'
    const matchesRole = activeRole === 'all' || member.role === activeRole
    return matchesQuery && matchesRole
  })

  const pageSize = 4
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Card>
      <CardHeader bordered>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap'}}>
          <div>
            <CardTitle>Organization members</CardTitle>
            <CardDescription>Scoped to active tenant with role-based permissions.</CardDescription>
          </div>
          <Button
            size="sm"
            onClick={() =>
              toaster.success({title: 'Invite sent', description: 'Invitation link expires in 48 hours.'})
            }
          >
            Invite member
          </Button>
        </div>
      </CardHeader>
      <CardContent style={{display: 'grid', gap: 14}}>
        <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
          <div style={{flex: '1 1 220px'}}>
            <Input
              value={query}
              onChange={e => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Filter by name or email…"
              suffix={<Kbd size="sm">/</Kbd>}
            />
          </div>
          <div style={{width: 164}}>
            <Select.Root
              items={ROLE_FILTER}
              value={role}
              onValueChange={v => {
                setRole(v)
                setPage(1)
              }}
            >
              <Select.Trigger />
              <Select.Content />
            </Select.Root>
          </div>
        </div>

        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
          }}
        >
          {rows.map((member, index) => (
            <div
              key={member.email}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '10px 14px',
                borderTop: index === 0 ? 'none' : '1px solid var(--border)',
                flexWrap: 'wrap',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 10, minWidth: 200}}>
                <Avatar name={member.name} size="sm" status={member.status === 'Active' ? 'online' : 'away'} />
                <div>
                  <div style={{fontSize: 'var(--text-sm)', fontWeight: 500}}>{member.name}</div>
                  <div style={{fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)'}}>
                    {member.email}
                  </div>
                </div>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <Badge variant="outline">{member.role}</Badge>
                <Badge variant={member.status === 'Active' ? 'success' : 'warning'} dot>
                  {member.status}
                </Badge>
                <Menu.Root
                  placement="bottom-end"
                  onSelect={action =>
                    toaster.info({title: `${action}: ${member.name}`})
                  }
                >
                  <Menu.Trigger asChild>
                    <Button variant="ghost" size="sm">
                      •••
                    </Button>
                  </Menu.Trigger>
                  <Menu.Content>
                    <Menu.Item value="Change role">Change role</Menu.Item>
                    <Menu.Item value="Copy email">Copy email</Menu.Item>
                    <Menu.Separator />
                    <Menu.Item value="Remove member" destructive>
                      Remove member
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Root>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter bordered style={{justifyContent: 'space-between', flexWrap: 'wrap'}}>
        <span style={{fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)'}}>
          Showing {rows.length} of {filtered.length} members
        </span>
        <Pagination count={filtered.length} pageSize={pageSize} page={page} onPageChange={setPage} />
      </CardFooter>
    </Card>
  )
}

function NotificationMatrixBlock() {
  const [prefs, setPrefs] = React.useState({
    securityEmail: true,
    securityInApp: true,
    billingEmail: true,
    billingInApp: false,
    releaseEmail: false,
    releaseInApp: true,
  })

  const rows = [
    {
      title: 'Security alerts',
      desc: 'New sessions, API key rotations, and failed sign-ins.',
      emailKey: 'securityEmail' as const,
      inAppKey: 'securityInApp' as const,
    },
    {
      title: 'Billing updates',
      desc: 'Invoices, subscription renewals, and webhook anomalies.',
      emailKey: 'billingEmail' as const,
      inAppKey: 'billingInApp' as const,
    },
    {
      title: 'Product releases',
      desc: 'Weekly foundation changelog and migration notices.',
      emailKey: 'releaseEmail' as const,
      inAppKey: 'releaseInApp' as const,
    },
  ]

  return (
    <Card>
      <CardHeader bordered>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
          <div>
            <CardTitle>Notification preferences</CardTitle>
            <CardDescription>Type-by-channel delivery matrix persisted per user.</CardDescription>
          </div>
          <Popover.Root placement="bottom-end">
            <Popover.Trigger asChild>
              <Button variant="outline" size="sm">
                Inbox (2)
              </Button>
            </Popover.Trigger>
            <Popover.Content hasArrow>
              <Popover.Header>
                <Popover.Title>Recent alerts</Popover.Title>
                <Popover.Close />
              </Popover.Header>
              <div style={{display: 'grid', gap: 8, fontSize: 'var(--text-xs)'}}>
                <div>New release v0.1.0 published with provenance.</div>
                <Separator />
                <div>Polar webhook endpoint verified in production.</div>
              </div>
            </Popover.Content>
          </Popover.Root>
        </div>
      </CardHeader>
      <CardContent style={{display: 'grid', gap: 14}}>
        {rows.map((row, index) => (
          <React.Fragment key={row.title}>
            {index > 0 && <Separator />}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{fontSize: 'var(--text-sm)', fontWeight: 500}}>{row.title}</div>
                <div style={{fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)'}}>
                  {row.desc}
                </div>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                <Switch
                  size="sm"
                  label="Email"
                  checked={prefs[row.emailKey]}
                  onCheckedChange={checked => setPrefs(prev => ({...prev, [row.emailKey]: checked}))}
                />
                <Switch
                  size="sm"
                  label="In-app"
                  checked={prefs[row.inAppKey]}
                  onCheckedChange={checked => setPrefs(prev => ({...prev, [row.inAppKey]: checked}))}
                />
              </div>
            </div>
          </React.Fragment>
        ))}
      </CardContent>
    </Card>
  )
}

function AuthAndDangerBlock() {
  const [email, setEmail] = React.useState('founder@company.dev')
  return (
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18}}>
      <Card>
        <CardHeader>
          <CardTitle>Sign in to workspace</CardTitle>
          <CardDescription>Better Auth email, password, or magic link flow.</CardDescription>
        </CardHeader>
        <CardContent style={{display: 'grid', gap: 12}}>
          <Tabs.Root defaultValue="password" variant="pill">
            <Tabs.List>
              <Tabs.Trigger value="password">Password</Tabs.Trigger>
              <Tabs.Trigger value="magic">Magic link</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="password">
              <div style={{display: 'grid', gap: 10}}>
                <Field.Root required>
                  <Field.Label>Email</Field.Label>
                  <Input value={email} onChange={e => setEmail(e.target.value)} type="email" />
                </Field.Root>
                <Field.Root required>
                  <Field.Label>Password</Field.Label>
                  <Input type="password" defaultValue="••••••••••••" />
                </Field.Root>
                <Button
                  onClick={() =>
                    toaster.success({title: 'Signed in', description: `Session started for ${email}`})
                  }
                >
                  Continue
                </Button>
              </div>
            </Tabs.Content>
            <Tabs.Content value="magic">
              <div style={{display: 'grid', gap: 10}}>
                <Field.Root required>
                  <Field.Label>Email</Field.Label>
                  <Input value={email} onChange={e => setEmail(e.target.value)} type="email" />
                </Field.Root>
                <Button
                  onClick={() =>
                    toaster.info({title: 'Magic link sent', description: 'Check your inbox to continue.'})
                  }
                >
                  Send sign-in link
                </Button>
              </div>
            </Tabs.Content>
          </Tabs.Root>
        </CardContent>
      </Card>

      <Card>
        <CardHeader bordered>
          <CardTitle>Workspace lifecycle</CardTitle>
          <CardDescription>Ownership transfer and irreversible tenant deletion.</CardDescription>
        </CardHeader>
        <CardContent style={{display: 'grid', gap: 14}}>
          <Alert
            variant="warning"
            title="Single-owner invariant"
            description="Transfer ownership before leaving a team organization."
          />
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12}}>
            <div>
              <div style={{fontSize: 'var(--text-sm)', fontWeight: 500}}>Delete organization</div>
              <div style={{fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)'}}>
                Removes members, uploads, and audit trails.
              </div>
            </div>
            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <Button variant="destructive" size="sm">
                  Delete
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Content>
                <AlertDialog.Header>
                  <AlertDialog.Title>Delete organization permanently?</AlertDialog.Title>
                  <AlertDialog.Description>
                    All team-owned records will be purged immediately. Your personal workspace stays
                    intact.
                  </AlertDialog.Description>
                </AlertDialog.Header>
                <AlertDialog.Footer>
                  <AlertDialog.Cancel asChild>
                    <Button variant="outline">Cancel</Button>
                  </AlertDialog.Cancel>
                  <AlertDialog.Action
                    asChild
                    onClick={() => toaster.error({title: 'Demo only: deletion prevented'})}
                  >
                    <Button variant="destructive">Delete organization</Button>
                  </AlertDialog.Action>
                </AlertDialog.Footer>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function BlocksShowcase() {
  return (
    <div className="studio-blocks-grid">
      <div className="studio-cta-band">
        <div style={{display: 'grid', gap: 6, maxWidth: '62ch'}}>
          <span className="studio-spec">SAAS COMPOSITIONS · BUILT FROM THESE PRIMITIVES</span>
          <h2 className="studio-comp-title" style={{margin: 0}}>
            Production SaaS blocks wired to real auth, billing, and tenancy.
          </h2>
          <p className="studio-comp-desc" style={{margin: 0}}>
            All {registryData.items.length} primitives in @superslate/ui are MIT open source. The complete application screens
            below ship in Superslate with code you own, backed by Better Auth, multi-tenant SQL
            scoping, Polar/Stripe/Dodo billing, and typed Hono RPC.
          </p>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap'}}>
          <a
            className="studio-cta-primary"
            href="https://superslate.dev/?ref=ui"
            target="_blank"
            rel="noopener"
          >
            Explore Superslate →
          </a>
          <a
            className="studio-cta-secondary"
            href="https://app.superslate.dev/?utm_source=ui&utm_medium=oss"
            target="_blank"
            rel="noopener"
          >
            Live read-only demo
          </a>
        </div>
      </div>

      <section className="studio-panel">
        <div className="studio-panel-head">
          <span>01 · MULTI-TENANT MEMBER DIRECTORY &amp; FILTER BAR</span>
          <span>INPUT + SELECT + MENU + AVATAR + BADGE + PAGINATION</span>
        </div>
        <div className="studio-block-stage">
          <DataTableBlock />
        </div>
      </section>

      <section className="studio-panel">
        <div className="studio-panel-head">
          <span>02 · NOTIFICATION INBOX POPOVER &amp; CHANNEL MATRIX</span>
          <span>POPOVER + SWITCH + SEPARATOR + CARD</span>
        </div>
        <div className="studio-block-stage">
          <NotificationMatrixBlock />
        </div>
      </section>

      <section className="studio-panel">
        <div className="studio-panel-head">
          <span>03 · AUTHENTICATION &amp; DANGER-ZONE WORKFLOWS</span>
          <span>TABS + FIELD + ALERT + ALERT DIALOG</span>
        </div>
        <div className="studio-block-stage">
          <AuthAndDangerBlock />
        </div>
      </section>
    </div>
  )
}
