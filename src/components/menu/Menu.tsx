import * as React from 'react'
import * as menu from '@zag-js/menu'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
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

const MenuContext = React.createContext<MenuApi | null>(null)

function useMenuApi(): MenuApi {
  const ctx = React.useContext(MenuContext)
  if (!ctx) throw new Error('Menu parts must be rendered inside Menu.Root')
  return ctx
}

export interface MenuRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onSelect?: (value: string) => void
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
  const service = useMachine(menu.machine, {
    id: React.useId(),
    ...(isControlled ? {open} : {defaultOpen}),
    loopFocus,
    closeOnSelect,
    'aria-label': ariaLabel,
    positioning: {placement, offset: {mainAxis: 6}},
    onOpenChange: details => onOpenChange?.(details.open),
    onSelect: details => onSelect?.(details.value),
  })
  const api = menu.connect(service, normalizeProps)
  return <MenuContext.Provider value={api}>{children}</MenuContext.Provider>
}

export interface MenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function MenuTrigger({asChild = false, children, ...props}: MenuTriggerProps) {
  const api = useMenuApi()
  if (asChild) {
    return (
      <Slot {...api.getTriggerProps()} {...props}>
        {children}
      </Slot>
    )
  }
  return (
    <button type="button" {...api.getTriggerProps()} {...props}>
      {children}
    </button>
  )
}

export function MenuContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const api = useMenuApi()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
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
  const api = useMenuApi()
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
  const api = useMenuApi()
  return <hr {...api.getSeparatorProps()} className={cn(classes.separator, className)} {...props} />
}

export interface MenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
}

export function MenuGroup({label, className, children, ...props}: MenuGroupProps) {
  const api = useMenuApi()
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
