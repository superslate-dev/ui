import * as React from 'react'
import * as combobox from '@zag-js/combobox'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {CheckIcon, ChevronsUpDownIcon, CloseIcon} from '../../utils/icons'
import {useFieldControl} from '../field/Field'
import classes from './combobox.module.css'

export interface ComboboxOption {
  label: string
  value: string
  disabled?: boolean
}

type ComboboxApi = ReturnType<typeof combobox.connect>

export interface ComboboxProps<T extends ComboboxOption = ComboboxOption> {
  items: T[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], items: T[], details: ChangeDetails) => void
  inputValue?: string
  onInputValueChange?: (inputValue: string) => void
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  placeholder?: string
  emptyText?: string
  multiple?: boolean
  clearable?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  required?: boolean
  name?: string
  'aria-label'?: string
  className?: string
}

export function Combobox<T extends ComboboxOption = ComboboxOption>({
  items,
  value,
  defaultValue,
  onValueChange,
  inputValue,
  onInputValueChange,
  onOpenChange,
  placeholder = 'Search options…',
  emptyText = 'No matching options',
  multiple = false,
  clearable = true,
  disabled,
  readOnly = false,
  invalid,
  required,
  name,
  'aria-label': ariaLabel,
  className,
}: ComboboxProps<T>) {
  const {field, isInvalid, isDisabled, isRequired, describedBy} = useFieldControl({invalid, disabled, required})
  const isControlled = value !== undefined
  const [filterText, setFilterText] = React.useState('')
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<ComboboxApi | null>(null)
  const prevValueRef = React.useRef<string[]>(value ?? defaultValue ?? [])
  const revertingRef = React.useRef(false)

  const filteredItems = React.useMemo(() => {
    const q = filterText.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      item => item.label.toLowerCase().includes(q) || item.value.toLowerCase().includes(q),
    )
  }, [items, filterText])

  const collection = React.useMemo(
    () =>
      combobox.collection({
        items: filteredItems,
        itemToString: item => item.label,
        itemToValue: item => item.value,
        isItemDisabled: item => Boolean(item.disabled),
      }),
    [filteredItems],
  )

  const agent = useAgentControl({
    component: 'combobox',
    elementRef: rootRef,
    getLabel: () => ariaLabel,
    isDisabled: () => isDisabled,
    isReadOnly: () => readOnly,
    closed: true,
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue ?? [],
      inputValue: apiRef.current?.inputValue ?? filterText,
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
          setFilterText('')
          return true
        }
        const rawList = Array.isArray(next) ? next : [next]
        const resolved = new Set<string>()
        for (const raw of rawList) {
          const str = String(raw ?? '').trim()
          const lower = str.toLowerCase()
          const found =
            items.find(i => !i.disabled && i.value === str) ??
            items.find(i => !i.disabled && i.label.toLowerCase() === lower) ??
            items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
          if (!found) return false
          resolved.add(found.value)
        }
        const values = [...resolved]
        if (values.length === 0) return false
        setFilterText('')
        apiRef.current?.setValue(multiple ? values : [values[0]!])
        return true
      },
      setInputValue: (next: unknown) => {
        const text = String(next ?? '')
        setFilterText(text)
        apiRef.current?.setInputValue(text, 'script')
        return true
      },
      clear: () => {
        setFilterText('')
        apiRef.current?.clearValue()
        return true
      },
      setOpen: (open: unknown) => {
        if (typeof open !== 'boolean') return false
        apiRef.current?.setOpen(open, 'script')
        return true
      },
    },
  })

  const service = useMachine(combobox.machine, {
    id: React.useId(),
    ids: field ? {input: field.id, label: field.labelId} : undefined,
    collection,
    ...(isControlled ? {value} : {defaultValue}),
    ...(inputValue !== undefined ? {inputValue} : {}),
    multiple,
    disabled: isDisabled,
    readOnly,
    invalid: isInvalid,
    required: isRequired,
    name,
    placeholder,
    openOnClick: true,
    positioning: {sameWidth: true, offset: {mainAxis: 6}},
    onInputValueChange: details => {
      setFilterText(details.inputValue)
      onInputValueChange?.(details.inputValue)
    },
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
      agent.emit('value', details.value, prev, 'combobox-select')
    },
    onOpenChange: details => {
      if (!details.open) setFilterText('')
      onOpenChange?.(details.open, createChangeDetails())
    },
  })
  const api = combobox.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  return (
    <div
      ref={rootRef}
      {...api.getRootProps()}
      data-ss-ui="combobox"
      className={cn(classes.root, className)}
    >
      <div
        {...api.getControlProps()}
        className={cn(classes.control, isInvalid && classes.invalid)}
      >
        <input
          {...api.getInputProps()}
          aria-label={ariaLabel}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          className={classes.input}
        />
        {clearable && (api.value.length > 0 || api.inputValue.length > 0) && !isDisabled && !readOnly && (
          <button
            {...api.getClearTriggerProps()}
            type="button"
            aria-label="Clear selection"
            className={classes.iconBtn}
          >
            <CloseIcon size={13} />
          </button>
        )}
        <button
          {...api.getTriggerProps()}
          type="button"
          aria-label="Toggle options"
          className={classes.iconBtn}
        >
          <ChevronsUpDownIcon size={14} />
        </button>
      </div>

      {api.open && <ComboboxContent api={api} items={filteredItems} emptyText={emptyText} ariaLabel={ariaLabel} />}
    </div>
  )
}

interface ComboboxContentProps {
  api: ComboboxApi
  items: ComboboxOption[]
  emptyText: string
  ariaLabel?: string
}

function ComboboxContent({api, items, emptyText, ariaLabel}: ComboboxContentProps) {
  return (
    <Portal>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          {...api.getContentProps()}
          {...(ariaLabel ? {'aria-label': ariaLabel, 'aria-labelledby': undefined} : {})}
          data-ss-ui="combobox-content"
          className={classes.content}
        >
          {items.length > 0 ? (
            items.map(item => (
              <div
                key={item.value}
                {...api.getItemProps({item})}
                className={classes.item}
              >
                <span {...api.getItemTextProps({item})} className={classes.itemText}>
                  {item.label}
                </span>
                <span {...api.getItemIndicatorProps({item})} className={classes.indicator}>
                  <CheckIcon size={14} />
                </span>
              </div>
            ))
          ) : (
            <div className={classes.empty}>{emptyText}</div>
          )}
        </div>
      </div>
    </Portal>
  )
}
