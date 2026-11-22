import * as React from 'react'
import * as accordion from '@zag-js/accordion'
import {normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {ChevronDownIcon} from '../../utils/icons'
import classes from './accordion.module.css'

type AccordionApi = ReturnType<typeof accordion.connect>

const AccordionContext = React.createContext<AccordionApi | null>(null)
const AccordionItemContext = React.createContext<{value: string; disabled?: boolean} | null>(null)

function useAccordionApi(): AccordionApi {
  const ctx = React.useContext(AccordionContext)
  if (!ctx) throw new Error('Accordion parts must be rendered inside Accordion.Root')
  return ctx
}

function useAccordionItem() {
  const ctx = React.useContext(AccordionItemContext)
  if (!ctx) throw new Error('Accordion.Trigger and Accordion.Content must be inside Accordion.Item')
  return ctx
}

export interface AccordionRootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  multiple?: boolean
  collapsible?: boolean
  disabled?: boolean
  variant?: 'default' | 'bordered'
}

export function AccordionRoot({
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  collapsible = true,
  disabled = false,
  variant = 'default',
  className,
  children,
  ...props
}: AccordionRootProps) {
  const service = useMachine(accordion.machine, {
    id: React.useId(),
    value,
    defaultValue,
    multiple,
    collapsible,
    disabled,
    onValueChange: details => onValueChange?.(details.value),
  })
  const api = accordion.connect(service, normalizeProps)

  return (
    <AccordionContext.Provider value={api}>
      <div
        {...api.getRootProps()}
        data-ss-ui="accordion"
        className={cn(classes.root, variant === 'bordered' && classes.bordered, className)}
        {...props}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  disabled?: boolean
}

export function AccordionItem({value, disabled, className, children, ...props}: AccordionItemProps) {
  const api = useAccordionApi()
  const itemCtx = React.useMemo(() => ({value, disabled}), [value, disabled])
  return (
    <AccordionItemContext.Provider value={itemCtx}>
      <div
        {...api.getItemProps({value, disabled})}
        className={cn(classes.item, className)}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  )
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const api = useAccordionApi()
  const item = useAccordionItem()
  return (
    <button
      {...api.getItemTriggerProps(item)}
      type="button"
      className={cn(classes.trigger, className)}
      {...props}
    >
      <span className={classes.triggerLabel}>{children}</span>
      <span {...api.getItemIndicatorProps(item)} className={classes.indicator}>
        <ChevronDownIcon size={16} />
      </span>
    </button>
  )
}

export function AccordionContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const api = useAccordionApi()
  const item = useAccordionItem()
  return (
    <div {...api.getItemContentProps(item)} className={cn(classes.content, className)} {...props}>
      <div className={classes.contentInner}>{children}</div>
    </div>
  )
}

export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
}
