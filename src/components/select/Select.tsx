import * as React from 'react'
import * as select from '@zag-js/select'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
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
  onValueChange?: (value: string[], items: T[]) => void
  onOpenChange?: (open: boolean) => void
  multiple?: boolean
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  name?: string
  className?: string
  children: React.ReactNode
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
  className,
  children,
}: SelectRootProps<T>) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const isControlled = value !== undefined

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
    onValueChange: details => onValueChange?.(details.value, details.items as T[]),
    onOpenChange: details => onOpenChange?.(details.open),
  })
  const api = select.connect(service, normalizeProps)
  const ctx = React.useMemo(() => ({api, items, invalid: isInvalid}), [api, items, isInvalid])

  return (
    <SelectContext.Provider value={ctx}>
      <div
        {...api.getRootProps()}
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
  const {api, invalid} = useSelectContext()
  return (
    <div {...api.getControlProps()} className={classes.control}>
      <button
        {...api.getTriggerProps()}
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
  const isSelected = api.value.includes(item.value)
  return (
    <div {...api.getItemProps({item})} className={cn(classes.item, className)} {...props}>
      <span {...api.getItemTextProps({item})} className={classes.itemText}>
        {children ?? item.label}
      </span>
      {isSelected && (
        <span {...api.getItemIndicatorProps({item})} className={classes.indicator}>
          <CheckIcon size={14} strokeWidth={2.5} />
        </span>
      )}
    </div>
  )
}

export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
}
