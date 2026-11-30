import * as React from 'react'
import * as select from '@zag-js/select'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {CheckIcon, ChevronsUpDownIcon} from '../../utils/icons'
import {useFieldContext} from '../field/Field'
import classes from './select.module.css'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

type SelectApi = ReturnType<typeof select.connect>

const SelectContext = React.createContext<{
  api: SelectApi
  items: SelectOption[]
  invalid: boolean
  triggerId?: string
} | null>(null)

function useSelectContext() {
  const ctx = React.useContext(SelectContext)
  if (!ctx) throw new Error('Select parts must be rendered inside Select.Root')
  return ctx
}

export interface SelectRootProps<T extends SelectOption = SelectOption> {
  items: T[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], items: T[], details: ChangeDetails) => void
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  multiple?: boolean
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  name?: string
  'aria-label'?: string
  className?: string
  children: React.ReactNode
}

function resolveOptionValues<T extends SelectOption>(
  items: T[],
  input: unknown,
  multiple: boolean,
): string[] | null {
  const rawList = Array.isArray(input) ? input : [input]
  const resolved: string[] = []
  for (const raw of rawList) {
    const str = String(raw ?? '').trim()
    const lower = str.toLowerCase()
    const found =
      items.find(i => !i.disabled && i.value === str) ??
      items.find(i => !i.disabled && i.label.toLowerCase() === lower) ??
      items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
    if (!found) return null
    if (!resolved.includes(found.value)) resolved.push(found.value)
  }
  if (resolved.length === 0) return null
  return multiple ? resolved : [resolved[0]!]
}

export function SelectRoot<T extends SelectOption = SelectOption>({
  items,
  value,
  defaultValue,
  onValueChange,
  onOpenChange,
  multiple = false,
  disabled,
  invalid,
  required,
  name,
  'aria-label': ariaLabel,
  className,
  children,
}: SelectRootProps<T>) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<SelectApi | null>(null)
  const prevValueRef = React.useRef<string[]>(value ?? defaultValue ?? [])
  const revertingRef = React.useRef(false)

  const collection = React.useMemo(
    () =>
      select.collection({
        items,
        itemToString: item => item.label,
        itemToValue: item => item.value,
        isItemDisabled: item => Boolean(item.disabled),
      }),
    [items],
  )

  const agent = useAgentControl({
    component: 'select',
    elementRef: rootRef,
    getLabel: () => ariaLabel,
    isDisabled: () => isDisabled,
    closed: true,
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue ?? [],
      open: apiRef.current?.open ?? false,
      ...(multiple ? {multiple: true} : {}),
      ...(isRequired ? {required: true} : {}),
    }),
    getItems: () =>
      items.map(item => ({
        value: item.value,
        label: item.label,
        disabled: item.disabled,
      })),
    actions: {
      setValue: (next: unknown) => {
        if (next === '' || next === null || (Array.isArray(next) && next.length === 0)) {
          apiRef.current?.clearValue()
          return true
        }
        const resolved = resolveOptionValues(items, next, multiple)
        if (!resolved) return false
        apiRef.current?.setValue(resolved)
        return true
      },
      clear: () => {
        apiRef.current?.clearValue()
        return true
      },
      setOpen: (open: unknown) => {
        if (typeof open !== 'boolean') return false
        apiRef.current?.setOpen(open)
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
    },
  })

  const service = useMachine(select.machine, {
    id: React.useId(),
    collection,
    ...(isControlled ? {value} : {defaultValue}),
    multiple,
    closeOnSelect: !multiple,
    disabled: isDisabled,
    invalid: isInvalid,
    required: isRequired,
    name,
    positioning: {sameWidth: true, offset: {mainAxis: 6}},
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, details.items as T[], changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setValue(prev)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.value, prev, 'select')
    },
    onOpenChange: details => {
      const changeDetails = createChangeDetails()
      onOpenChange?.(details.open, changeDetails)
      agent.emit('open', details.open, !details.open, 'open-change')
    },
  })
  const api = select.connect(service, normalizeProps)
  apiRef.current = api
  if (isControlled && value !== undefined) {
    prevValueRef.current = value
  }

  const ctx = React.useMemo(
    () => ({api, items, invalid: isInvalid, triggerId: field?.id}),
    [api, items, isInvalid, field?.id],
  )

  return (
    <SelectContext.Provider value={ctx}>
      <div
        ref={rootRef}
        {...api.getRootProps()}
        aria-label={ariaLabel}
        data-ss-ui="select"
        className={cn(classes.root, className)}
      >
        {children}
      </div>
    </SelectContext.Provider>
  )
}

export interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  placeholder?: string
}

export function SelectTrigger({
  placeholder = 'Select an option',
  className,
  children,
  ...props
}: SelectTriggerProps) {
  const {api, invalid, triggerId} = useSelectContext()
  return (
    <div {...api.getControlProps()} className={classes.control}>
      <button
        {...api.getTriggerProps()}
        id={props.id ?? triggerId}
        type="button"
        data-placeholder-shown={api.valueAsString ? undefined : ''}
        aria-invalid={invalid || undefined}
        className={cn(classes.trigger, invalid && classes.invalid, className)}
        {...props}
      >
        <span className={classes.triggerText}>
          {children ?? (api.valueAsString || placeholder)}
        </span>
        <ChevronsUpDownIcon size={15} className={classes.triggerIcon} />
      </button>
    </div>
  )
}

export function SelectContent({
  className,
  children,
  emptyText = 'No options',
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {emptyText?: string}) {
  const {api, items} = useSelectContext()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          {...api.getContentProps()}
          data-ss-ui="select-content"
          className={cn(classes.content, className)}
          {...props}
        >
          {children ??
            (items.length > 0 ? (
              items.map(item => (
                <SelectItem key={item.value} item={item}>
                  {item.label}
                </SelectItem>
              ))
            ) : (
              <div className={classes.empty}>{emptyText}</div>
            ))}
        </div>
      </div>
    </Portal>
  )
}

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  item: SelectOption
}

export function SelectItem({item, className, children, ...props}: SelectItemProps) {
  const {api} = useSelectContext()
  return (
    <div
      {...api.getItemProps({item})}
      className={cn(classes.item, className)}
      {...props}
    >
      <span {...api.getItemTextProps({item})} className={classes.itemText}>
        {children ?? item.label}
      </span>
      <span {...api.getItemIndicatorProps({item})} className={classes.indicator}>
        <CheckIcon size={14} />
      </span>
    </div>
  )
}

export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
}
