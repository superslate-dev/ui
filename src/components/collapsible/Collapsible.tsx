import * as React from 'react'
import * as collapsible from '@zag-js/collapsible'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  AgentTriggerOwner,
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {ChevronDownIcon} from '../../utils/icons'
import {Slot} from '../../utils/slot'
import classes from './collapsible.module.css'

type CollapsibleApi = ReturnType<typeof collapsible.connect>

interface CollapsibleInternalContext {
  api: CollapsibleApi
  triggerRef: React.MutableRefObject<HTMLElement | null>
}

const CollapsibleContext = React.createContext<CollapsibleInternalContext | null>(null)

function useCollapsibleContext(): CollapsibleInternalContext {
  const ctx = React.useContext(CollapsibleContext)
  if (!ctx) throw new Error('Collapsible parts must be rendered inside Collapsible.Root')
  return ctx
}

export interface CollapsibleRootProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  disabled?: boolean
}

export function CollapsibleRoot({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
  children,
  ...props
}: CollapsibleRootProps) {
  const isControlled = open !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<CollapsibleApi | null>(null)
  const prevOpenRef = React.useRef<boolean>(open ?? defaultOpen)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'collapsible',
    elementRef: rootRef,
    getLabel: () => {
      if (props['aria-label']) return props['aria-label']
      return triggerRef.current?.textContent?.replace(/\s+/g, ' ').trim() || undefined
    },
    isDisabled: () => disabled,
    getState: () => ({open: apiRef.current?.open ?? (open ?? defaultOpen)}),
    reveals: {
      isOpen: () => Boolean(apiRef.current?.open),
      open: () => apiRef.current?.setOpen(true),
      close: () => apiRef.current?.setOpen(false),
    },
    actions: {
      setOpen: (next: unknown) => {
        if (typeof next !== 'boolean') return false
        apiRef.current?.setOpen(next)
        return true
      },
      open: () => {
        apiRef.current?.setOpen(true)
        return true
      },
      close: () => {
        apiRef.current?.setOpen(false)
        return true
      },
      toggle: () => {
        apiRef.current?.setOpen(!apiRef.current?.open)
        return true
      },
    },
  })

  const service = useMachine(collapsible.machine, {
    id: React.useId(),
    ...(isControlled ? {open} : {defaultOpen}),
    disabled,
    onOpenChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevOpenRef.current
      const changeDetails = createChangeDetails()
      onOpenChange?.(details.open, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setOpen(prev)
        }
        return
      }
      prevOpenRef.current = details.open
      agent.emit('open', details.open, prev, 'toggle')
    },
  })
  const api = collapsible.connect(service, normalizeProps)
  apiRef.current = api
  if (isControlled && open !== undefined) prevOpenRef.current = open

  const ctx = React.useMemo(() => ({api, triggerRef}), [api])

  return (
    <CollapsibleContext.Provider value={ctx}>
      <div
        ref={rootRef}
        {...api.getRootProps()}
        data-ss-ui="collapsible"
        className={cn(classes.root, className)}
        {...props}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  )
}

export interface CollapsibleTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  showIndicator?: boolean
}

export function CollapsibleTrigger({
  asChild = false,
  showIndicator = true,
  className,
  children,
  ...props
}: CollapsibleTriggerProps) {
  const {api, triggerRef} = useCollapsibleContext()
  if (asChild) {
    return (
      <AgentTriggerOwner>
        <Slot ref={triggerRef} {...api.getTriggerProps()} {...props}>
          {children}
        </Slot>
      </AgentTriggerOwner>
    )
  }
  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement | null>}
      type="button"
      {...api.getTriggerProps()}
      className={cn(classes.trigger, className)}
      {...props}
    >
      <span className={classes.triggerLabel}>{children}</span>
      {showIndicator && (
        <span {...api.getIndicatorProps()} className={classes.indicator}>
          <ChevronDownIcon size={15} />
        </span>
      )}
    </button>
  )
}

export function CollapsibleContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const {api} = useCollapsibleContext()
  return (
    <div
      {...api.getContentProps()}
      className={cn(classes.content, className)}
      {...props}
    >
      <div className={classes.inner}>{children}</div>
    </div>
  )
}

export const Collapsible = {
  Root: CollapsibleRoot,
  Trigger: CollapsibleTrigger,
  Content: CollapsibleContent,
}
