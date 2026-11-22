import * as React from 'react'
import * as tabs from '@zag-js/tabs'
import {normalizeProps, useMachine} from '@zag-js/react'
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
  onValueChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  activationMode?: 'automatic' | 'manual'
  loopFocus?: boolean
  variant?: TabsVariant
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
  const service = useMachine(tabs.machine, {
    id: React.useId(),
    ...(isControlled ? {value} : {defaultValue}),
    orientation,
    activationMode,
    loopFocus,
    onValueChange: details => onValueChange?.(details.value),
  })
  const api = tabs.connect(service, normalizeProps)
  const ctx = React.useMemo(() => ({api, variant}), [api, variant])

  return (
    <TabsContext.Provider value={ctx}>
      <div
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

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
}
