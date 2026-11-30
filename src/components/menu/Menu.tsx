import * as React from 'react'
import * as menu from '@zag-js/menu'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {
  AgentTriggerOwner,
  collectButtonsIn,
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {Slot} from '../../utils/slot'
import classes from './menu.module.css'

type MenuApi = ReturnType<typeof menu.connect>
export type MenuPlacement =
  | 'bottom-start'
  | 'bottom'
  | 'bottom-end'
  | 'top-start'
  | 'top'
  | 'top-end'
  | 'right-start'
  | 'left-start'

interface MenuInternalContext {
  api: MenuApi
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLElement | null>
}

const MenuContext = React.createContext<MenuInternalContext | null>(null)

function useMenuContext(): MenuInternalContext {
  const ctx = React.useContext(MenuContext)
  if (!ctx) throw new Error('Menu parts must be rendered inside Menu.Root')
  return ctx
}

export interface MenuRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  onSelect?: (value: string, details: ChangeDetails) => void
  placement?: MenuPlacement
  loopFocus?: boolean
  closeOnSelect?: boolean
  'aria-label'?: string
}

export function MenuRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
  onSelect,
  placement = 'bottom-start',
  loopFocus = true,
  closeOnSelect = true,
  'aria-label': ariaLabel,
}: MenuRootProps) {
  const isControlled = open !== undefined
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<MenuApi | null>(null)
  const prevOpenRef = React.useRef<boolean>(Boolean(open ?? defaultOpen))
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'menu',
    getElement: () => triggerRef.current ?? contentRef.current,
    getElements: () => [triggerRef.current, contentRef.current],
    getLabel: () => {
      if (ariaLabel) return ariaLabel
      const trigger = triggerRef.current
      if (trigger) {
        return trigger.getAttribute('aria-label')?.trim() || (trigger.textContent ?? '').replace(/\s+/g, ' ').trim() || undefined
      }
      return undefined
    },
    getState: () => ({
      open: apiRef.current?.open ?? Boolean(open ?? defaultOpen),
    }),
    getButtons: () => (apiRef.current?.open ? collectButtonsIn(contentRef.current) : undefined),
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
      press: () => {
        apiRef.current?.setOpen(true)
        return true
      },
    },
  })

  const service = useMachine(menu.machine, {
    id: React.useId(),
    ...(isControlled ? {open} : {defaultOpen}),
    loopFocus,
    closeOnSelect,
    'aria-label': ariaLabel,
    positioning: {placement, offset: {mainAxis: 6}},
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
      agent.emit('open', details.open, prev, 'open-change')
    },
    onSelect: details => {
      const changeDetails = createChangeDetails()
      onSelect?.(details.value, changeDetails)
      agent.emit('select', details.value, undefined, 'menu-select')
    },
  })
  const api = menu.connect(service, normalizeProps)
  apiRef.current = api
  if (isControlled && open !== undefined) {
    prevOpenRef.current = open
  }

  const ctx = React.useMemo(() => ({api, triggerRef, contentRef}), [api])
  return <MenuContext.Provider value={ctx}>{children}</MenuContext.Provider>
}

export interface MenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function MenuTrigger({asChild = false, children, ...props}: MenuTriggerProps) {
  const {api, triggerRef} = useMenuContext()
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
      {...props}
    >
      {children}
    </button>
  )
}

export function MenuContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const {api, contentRef} = useMenuContext()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          ref={contentRef as React.RefObject<HTMLDivElement | null>}
          {...api.getContentProps()}
          data-ss-ui="menu"
          className={cn(classes.content, className)}
          {...props}
        >
          {children}
        </div>
      </div>
    </Portal>
  )
}

export interface MenuItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  value: string
  disabled?: boolean
  destructive?: boolean
  icon?: React.ReactNode
  shortcut?: React.ReactNode
  onSelect?: () => void
}

export function MenuItem({
  value,
  disabled = false,
  destructive = false,
  icon,
  shortcut,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: MenuItemProps) {
  const {api} = useMenuContext()
  const itemProps = api.getItemProps({value, disabled})
  return (
    <div
      {...itemProps}
      data-destructive={destructive || undefined}
      className={cn(classes.item, destructive && classes.destructive, className)}
      onClick={event => {
        itemProps.onClick?.(event as never)
        onClick?.(event)
        if (!disabled) onSelect?.()
      }}
      {...props}
    >
      {icon && (
        <span className={classes.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={classes.label}>{children}</span>
      {shortcut && <span className={classes.shortcut}>{shortcut}</span>}
    </div>
  )
}

export function MenuSeparator({className, ...props}: React.HTMLAttributes<HTMLHRElement>) {
  const {api} = useMenuContext()
  return <hr {...api.getSeparatorProps()} className={cn(classes.separator, className)} {...props} />
}

export interface MenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
}

export function MenuGroup({label, className, children, ...props}: MenuGroupProps) {
  const {api} = useMenuContext()
  const groupId = React.useId()
  return (
    <div {...api.getItemGroupProps({id: groupId})} className={cn(classes.group, className)} {...props}>
      {label && (
        <div {...api.getItemGroupLabelProps({htmlFor: groupId})} className={classes.groupLabel}>
          {label}
        </div>
      )}
      {children}
    </div>
  )
}

export const Menu = {
  Root: MenuRoot,
  Trigger: MenuTrigger,
  Content: MenuContent,
  Item: MenuItem,
  Separator: MenuSeparator,
  Group: MenuGroup,
}
