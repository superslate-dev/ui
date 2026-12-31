import * as React from 'react'
import * as tabs from '@zag-js/tabs'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type AgentOptionItem,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import classes from './tabs.module.css'

type TabsApi = ReturnType<typeof tabs.connect>

export type TabsVariant = 'line' | 'pill'

const TabsContext = React.createContext<{api: TabsApi; variant: TabsVariant} | null>(null)

function useTabsContext() {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error('Tabs parts must be rendered inside Tabs.Root')
  return ctx
}

export interface TabsRootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails) => void
  orientation?: 'horizontal' | 'vertical'
  activationMode?: 'automatic' | 'manual'
  loopFocus?: boolean
  variant?: TabsVariant
}

function readTabsItems(root: HTMLElement | null): AgentOptionItem[] {
  if (!root) return []
  const triggers = root.querySelectorAll<HTMLElement>('[role="tab"]')
  const items: AgentOptionItem[] = []
  for (const el of Array.from(triggers)) {
    const val = el.getAttribute('data-value')
    if (!val) continue
    const label = (el.textContent ?? '').replace(/\s+/g, ' ').trim() || val
    items.push({
      value: val,
      label,
      disabled: el.hasAttribute('data-disabled') || (el as HTMLButtonElement).disabled,
    })
  }
  return items
}

export function TabsRoot({
  value,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  activationMode = 'automatic',
  loopFocus = true,
  variant = 'line',
  className,
  children,
  ...props
}: TabsRootProps) {
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<TabsApi | null>(null)
  const prevValueRef = React.useRef<string | null>(value ?? defaultValue ?? null)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'tabs',
    elementRef: rootRef,
    getLabel: () => props['aria-label'],
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue ?? null,
    }),
    getItems: () => readTabsItems(rootRef.current),
    reveals: {
      isOpen: () => true,
      open: () => {},
      preserve: () => {
        const previous = apiRef.current?.value ?? null
        return () => {
          if (previous !== null) apiRef.current?.setValue(previous)
        }
      },
      getSections: () => {
        const currentVal = apiRef.current?.value
        return readTabsItems(rootRef.current)
          .filter(i => !i.disabled)
          .map(item => ({
            value: item.value,
            label: item.label,
            active: item.value === currentVal,
            open: () => {
              apiRef.current?.setValue(item.value)
            },
          }))
      },
    },
    actions: {
      setValue: (next: unknown) => {
        const str = String(next ?? '').trim()
        const items = readTabsItems(rootRef.current)
        const lower = str.toLowerCase()
        const match =
          items.find(i => !i.disabled && i.value === str) ??
          items.find(i => !i.disabled && i.label.toLowerCase() === lower) ??
          items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
        if (!match) return false
        apiRef.current?.setValue(match.value)
        return true
      },
    },
  })

  const service = useMachine(tabs.machine, {
    id: React.useId(),
    ...(isControlled ? {value} : {defaultValue}),
    orientation,
    activationMode,
    loopFocus,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled && prev !== null) {
          revertingRef.current = true
          apiRef.current?.setValue(prev)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.value, prev, 'tab-select')
    },
  })
  const api = tabs.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  const ctx = React.useMemo(() => ({api, variant}), [api, variant])

  return (
    <TabsContext.Provider value={ctx}>
      <div
        ref={rootRef}
        {...api.getRootProps()}
        data-ss-ui="tabs"
        data-variant={variant}
        className={cn(classes.root, classes[orientation], className)}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export function TabsList({className, children, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  const {api, variant} = useTabsContext()
  return (
    <div
      {...api.getListProps()}
      className={cn(classes.list, classes[`list_${variant}`], className)}
      {...props}
    >
      {children}
    </div>
  )
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  disabled?: boolean
}

export function TabsTrigger({value, disabled, className, children, ...props}: TabsTriggerProps) {
  const {api, variant} = useTabsContext()
  return (
    <button
      {...api.getTriggerProps({value, disabled})}
      data-value={value}
      type="button"
      className={cn(classes.trigger, classes[`trigger_${variant}`], className)}
      {...props}
    >
      {children}
    </button>
  )
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export function TabsContent({value, className, children, ...props}: TabsContentProps) {
  const {api} = useTabsContext()
  return (
    <div {...api.getContentProps({value})} className={cn(classes.content, className)} {...props}>
      {children}
    </div>
  )
}
