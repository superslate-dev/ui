import * as React from 'react'
import * as accordion from '@zag-js/accordion'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type AgentOptionItem,
  type ChangeDetails,
} from '../../utils/agent-registry'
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
  onValueChange?: (value: string[], details: ChangeDetails) => void
  multiple?: boolean
  collapsible?: boolean
  disabled?: boolean
  variant?: 'default' | 'bordered'
}

function readAccordionItems(root: HTMLElement | null): AgentOptionItem[] {
  if (!root) return []
  const triggers = root.querySelectorAll<HTMLElement>('[data-part="item-trigger"]')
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
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<AccordionApi | null>(null)
  const prevValueRef = React.useRef<string[]>(value ?? defaultValue ?? [])
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'accordion',
    elementRef: rootRef,
    getLabel: () => props['aria-label'],
    isDisabled: () => disabled,
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue ?? [],
      ...(multiple ? {multiple: true} : {}),
    }),
    getItems: () => readAccordionItems(rootRef.current),
    reveals: {
      isOpen: () => true,
      open: () => {},
      preserve: () => {
        const previous = apiRef.current?.value ?? []
        return () => apiRef.current?.setValue(previous)
      },
      getSections: () => {
        const activeValues = new Set(apiRef.current?.value ?? [])
        return readAccordionItems(rootRef.current)
          .filter(i => !i.disabled)
          .map(item => ({
            value: item.value,
            label: item.label,
            active: activeValues.has(item.value),
            open: () => {
              const current = apiRef.current?.value ?? []
              if (current.includes(item.value)) return
              apiRef.current?.setValue(multiple ? [...current, item.value] : [item.value])
            },
          }))
      },
    },
    actions: {
      setValue: (next: unknown) => {
        const raw = Array.isArray(next) ? next : next === '' || next === null ? [] : [next]
        const items = readAccordionItems(rootRef.current)
        const resolved = new Set<string>()
        for (const entry of raw) {
          const str = String(entry).trim()
          const lower = str.toLowerCase()
          const found =
            items.find(i => !i.disabled && i.value === str) ??
            items.find(i => !i.disabled && i.label.toLowerCase() === lower) ??
            items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
          if (!found) return false
          resolved.add(found.value)
        }
        const values = [...resolved]
        apiRef.current?.setValue(multiple ? values : values.slice(0, 1))
        return true
      },
      expand: (target: unknown) => {
        const str = String(target ?? '').trim()
        const items = readAccordionItems(rootRef.current)
        const lower = str.toLowerCase()
        const found =
          items.find(i => !i.disabled && i.value === str) ??
          items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
        if (!found) return false
        const current = apiRef.current?.value ?? []
        apiRef.current?.setValue(
          multiple ? Array.from(new Set([...current, found.value])) : [found.value],
        )
        return true
      },
      collapse: (target?: unknown) => {
        if (target === undefined) {
          apiRef.current?.setValue([])
          return true
        }
        const str = String(target).trim().toLowerCase()
        const items = readAccordionItems(rootRef.current)
        const found = items.find(
          i => i.value.toLowerCase() === str || i.label.toLowerCase().includes(str),
        )
        if (!found) return false
        const current = apiRef.current?.value ?? []
        apiRef.current?.setValue(current.filter(v => v !== found.value))
        return true
      },
    },
  })

  const service = useMachine(accordion.machine, {
    id: React.useId(),
    value,
    defaultValue,
    multiple,
    collapsible,
    disabled,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setValue(prev)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.value, prev, 'accordion-toggle')
    },
  })
  const api = accordion.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  return (
    <AccordionContext.Provider value={api}>
      <div
        ref={rootRef}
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
      data-value={item.value}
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
