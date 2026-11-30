import {describe, expect, test} from 'bun:test'
import {renderToStaticMarkup} from 'react-dom/server'
import {
  Accordion,
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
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
  Toaster,
  Tooltip,
  createToaster,
} from '../src/index'

describe('@superslate/ui SSR and ARIA contracts', () => {
  test('Button renders variants, loading state, and disables button while loading', () => {
    const html = renderToStaticMarkup(
      <Button variant="destructive" size="lg" isLoading>
        Delete workspace
      </Button>,
    )
    expect(html).toContain('data-ss-ui="button"')
    expect(html).toContain('data-variant="destructive"')
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('disabled=""')
    expect(html).toContain('Delete workspace')
  })

  test('Badge renders dot indicator and semantic variant', () => {
    const html = renderToStaticMarkup(
      <Badge variant="success" dot>
        Operational
      </Badge>,
    )
    expect(html).toContain('data-variant="success"')
    expect(html).toContain('Operational')
  })

  test('Alert renders role="alert" with title, description, and close control', () => {
    const html = renderToStaticMarkup(
      <Alert variant="warning" title="Quota near limit" description="90% used" onClose={() => {}} />,
    )
    expect(html).toContain('role="alert"')
    expect(html).toContain('Quota near limit')
    expect(html).toContain('90% used')
    expect(html).toContain('aria-label="Dismiss alert"')
  })

  test('Avatar derives deterministic initials and renders status dot', () => {
    const html = renderToStaticMarkup(<Avatar name="Ada Lovelace" status="online" />)
    expect(html).toContain('role="img"')
    expect(html).toContain('AL')
    expect(html).toContain('aria-label="online"')
  })

  test('Breadcrumb renders navigation landmark and aria-current page', () => {
    const html = renderToStaticMarkup(
      <Breadcrumb.Root>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
            <Breadcrumb.Separator />
          </Breadcrumb.Item>
          <Breadcrumb.Item>
            <Breadcrumb.Page>Settings</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>,
    )
    expect(html).toContain('aria-label="Breadcrumb"')
    expect(html).toContain('aria-current="page"')
    expect(html).toContain('Settings')
  })

  test('Card renders structured header, content, and footer', () => {
    const html = renderToStaticMarkup(
      <Card interactive>
        <CardHeader bordered>
          <CardTitle>API keys</CardTitle>
          <CardDescription>Rotate keys regularly.</CardDescription>
        </CardHeader>
        <CardContent>Key table</CardContent>
        <CardFooter bordered>Footer</CardFooter>
      </Card>,
    )
    expect(html).toContain('API keys')
    expect(html).toContain('Rotate keys regularly.')
    expect(html).toContain('Footer')
  })

  test('Field wires id, aria-invalid, and aria-describedby to Input and Textarea', () => {
    const html = renderToStaticMarkup(
      <Field.Root id="email-field" invalid required>
        <Field.Label>Email</Field.Label>
        <Input type="email" placeholder="you@company.com" />
        <Field.Error>Enter a valid email.</Field.Error>
      </Field.Root>,
    )
    expect(html).toContain('for="email-field"')
    expect(html).toContain('id="email-field"')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('aria-describedby="email-field-error"')
    expect(html).toContain('id="email-field-error"')

    const textareaHtml = renderToStaticMarkup(
      <Field.Root id="bio-field">
        <Field.Label>Bio</Field.Label>
        <Textarea placeholder="Tell us about your team" />
        <Field.Description>Max 280 chars</Field.Description>
      </Field.Root>,
    )
    expect(textareaHtml).toContain('id="bio-field"')
    expect(textareaHtml).toContain('aria-describedby="bio-field-description"')
  })

  test('Input supports prefix and suffix slots', () => {
    const html = renderToStaticMarkup(<Input prefix="https://" suffix=".superslate.dev" />)
    expect(html).toContain('https://')
    expect(html).toContain('.superslate.dev')
    expect(html).toContain('data-ss-ui="input-group"')
  })

  test('EmptyState, Kbd, Separator, Skeleton, and Spinner render accessible markup', () => {
    const html = renderToStaticMarkup(
      <div>
        <EmptyState title="No deployments" description="Push a commit to deploy." />
        <Kbd>⌘K</Kbd>
        <Separator decorative={false} orientation="vertical" />
        <Skeleton variant="circle" width={32} height={32} />
        <Spinner label="Fetching metrics" />
      </div>,
    )
    expect(html).toContain('No deployments')
    expect(html).toContain('<kbd')
    expect(html).toContain('role="separator"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('role="status"')
    expect(html).toContain('Fetching metrics')
  })

  test('Accordion renders Zag.js triggers and expanded default item', () => {
    const html = renderToStaticMarkup(
      <Accordion.Root defaultValue={['pricing']}>
        <Accordion.Item value="pricing">
          <Accordion.Trigger>How is it licensed?</Accordion.Trigger>
          <Accordion.Content>MIT open source.</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>,
    )
    expect(html).toContain('data-scope="accordion"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('MIT open source.')
  })

  test('Checkbox supports checked and indeterminate states', () => {
    const checkedHtml = renderToStaticMarkup(
      <Checkbox label="Accept terms" defaultChecked={true} />,
    )
    expect(checkedHtml).toContain('data-scope="checkbox"')
    expect(checkedHtml).toContain('data-state="checked"')

    const indHtml = renderToStaticMarkup(
      <Checkbox label="Select all" checked="indeterminate" onCheckedChange={() => {}} />,
    )
    expect(indHtml).toContain('data-state="indeterminate"')
  })

  test('Switch renders Zag.js switch semantics', () => {
    const html = renderToStaticMarkup(
      <Switch label="Email alerts" description="Send security digests" defaultChecked />,
    )
    expect(html).toContain('data-scope="switch"')
    expect(html).toContain('data-state="checked"')
    expect(html).toContain('Email alerts')
  })

  test('Tabs renders tablist, selected tab, and active panel', () => {
    const html = renderToStaticMarkup(
      <Tabs.Root defaultValue="cli" variant="pill">
        <Tabs.List>
          <Tabs.Trigger value="cli">CLI</Tabs.Trigger>
          <Tabs.Trigger value="npm">npm</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="cli">npx @superslate/ui add tabs</Tabs.Content>
        <Tabs.Content value="npm">npm i @superslate/ui</Tabs.Content>
      </Tabs.Root>,
    )
    expect(html).toContain('role="tablist"')
    expect(html).toContain('role="tab"')
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('npx @superslate/ui add tabs')
  })

  test('Dialog, AlertDialog, Drawer, Popover, Menu, and Tooltip render clean triggers in SSR', () => {
    const html = renderToStaticMarkup(
      <div>
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button>Open dialog</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>Profile</Dialog.Title>
          </Dialog.Content>
        </Dialog.Root>
        <AlertDialog.Root>
          <AlertDialog.Trigger asChild>
            <Button variant="destructive">Delete</Button>
          </AlertDialog.Trigger>
          <AlertDialog.Content>
            <AlertDialog.Title>Confirm delete</AlertDialog.Title>
          </AlertDialog.Content>
        </AlertDialog.Root>
        <Drawer.Root>
          <Drawer.Trigger asChild>
            <Button>Open drawer</Button>
          </Drawer.Trigger>
          <Drawer.Content>
            <Drawer.Title>Filters</Drawer.Title>
          </Drawer.Content>
        </Drawer.Root>
        <Popover.Root>
          <Popover.Trigger asChild>
            <Button>Info</Button>
          </Popover.Trigger>
          <Popover.Content>Details</Popover.Content>
        </Popover.Root>
        <Menu.Root>
          <Menu.Trigger asChild>
            <Button>Actions</Button>
          </Menu.Trigger>
          <Menu.Content>
            <Menu.Item value="copy">Copy</Menu.Item>
          </Menu.Content>
        </Menu.Root>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <Button>Hover</Button>
          </Tooltip.Trigger>
          <Tooltip.Content>Tooltip hint</Tooltip.Content>
        </Tooltip.Root>
      </div>,
    )
    expect(html).toContain('Open dialog')
    expect(html).toContain('Delete')
    expect(html).toContain('Open drawer')
    expect(html).toContain('data-scope="popover"')
    expect(html).toContain('data-scope="menu"')
    expect(html).toContain('data-scope="tooltip"')
  })

  test('Select renders combobox trigger with selected default value', () => {
    const items = [
      {label: 'Owner', value: 'owner'},
      {label: 'Member', value: 'member'},
    ]
    const html = renderToStaticMarkup(
      <Select.Root items={items} defaultValue={['owner']}>
        <Select.Trigger placeholder="Choose role" />
        <Select.Content />
      </Select.Root>,
    )
    expect(html).toContain('data-scope="select"')
    expect(html).toContain('Owner')
  })

  test('Pagination renders page buttons, prev/next controls, and ellipsis for large counts', () => {
    const html = renderToStaticMarkup(<Pagination count={120} pageSize={10} defaultPage={5} />)
    expect(html).toContain('aria-label="Pagination"')
    expect(html).toContain('aria-label="Previous page"')
    expect(html).toContain('aria-label="Next page"')
    expect(html).toContain('…')
  })

  test('Toaster renders safely in SSR with a Zag.js toast store', () => {
    const store = createToaster({placement: 'bottom-end'})
    const html = renderToStaticMarkup(<Toaster store={store} />)
    expect(html).toContain('data-ss-ui="toaster"')
  })

  test('Collapsible, Combobox, Command, NumberInput, PinInput, Progress, RadioGroup, Slider, and TagsInput render clean SSR ARIA markup', () => {
    const html = renderToStaticMarkup(
      <div>
        <Collapsible.Root defaultOpen>
          <Collapsible.Trigger>More details</Collapsible.Trigger>
          <Collapsible.Content>Expanded panel</Collapsible.Content>
        </Collapsible.Root>
        <Combobox
          aria-label="Framework"
          items={[{label: 'React', value: 'react'}]}
          defaultValue={['react']}
        />
        <Command
          label="Quick actions"
          items={[{value: 'deploy', label: 'Deploy', group: 'Ops'}]}
        />
        <NumberInput aria-label="Seats" defaultValue="4" min={1} max={20} />
        <PinInput label="OTP code" length={4} defaultValue={['1', '2', '3', '4']} />
        <Progress label="Build" value={72} showValue />
        <RadioGroup
          label="Plan"
          defaultValue="pro"
          items={[
            {value: 'free', label: 'Free'},
            {value: 'pro', label: 'Pro'},
          ]}
        />
        <Slider label="Concurrency" defaultValue={[8]} min={1} max={16} />
        <TagsInput label="Tags" defaultValue={['edge', 'oss']} />
      </div>,
    )
    expect(html).toContain('data-ss-ui="collapsible"')
    expect(html).toContain('Expanded panel')
    expect(html).toContain('data-ss-ui="combobox"')
    expect(html).toContain('data-ss-ui="command"')
    expect(html).toContain('role="listbox"')
    expect(html).toContain('data-ss-ui="number-input"')
    expect(html).toContain('data-ss-ui="pin-input"')
    expect(html).toContain('data-ss-ui="progress"')
    expect(html).toContain('data-ss-ui="radio-group"')
    expect(html).toContain('data-ss-ui="slider"')
    expect(html).toContain('data-ss-ui="tags-input"')
  })
})
