import * as React from 'react'
import * as radioGroup from '@zag-js/radio-group'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import classes from './radio-group.module.css'

export interface RadioGroupOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface RadioGroupProps {
  items: RadioGroupOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails) => void
  orientation?: 'vertical' | 'horizontal'
  disabled?: boolean
  readOnly?: boolean
  name?: string
  label?: React.ReactNode
  'aria-label'?: string
  className?: string
}

export function RadioGroup({
  items,
  value,
  defaultValue,
  onValueChange,
  orientation = 'vertical',
  disabled = false,
  readOnly = false,
  name,
  label,
  'aria-label': ariaLabel,
  className,
}: RadioGroupProps) {
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<ReturnType<typeof radioGroup.connect> | null>(null)
  const prevValueRef = React.useRef<string | null>(value ?? defaultValue ?? null)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'radio-group',
    elementRef: rootRef,
    getLabel: () => ariaLabel ?? (typeof label === 'string' ? label : undefined),
    isDisabled: () => disabled,
    isReadOnly: () => readOnly,
    closed: true,
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue ?? null,
    }),
    getItems: () =>
      items.map(i => ({value: i.value, label: i.label, disabled: i.disabled})),
    actions: {
      setValue: (next: unknown) => {
        const str = String(next ?? '').trim()
        const lower = str.toLowerCase()
        const found =
          items.find(i => !i.disabled && i.value === str) ??
          items.find(i => !i.disabled && i.label.toLowerCase() === lower) ??
          items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
        if (!found) return false
        apiRef.current?.setValue(found.value)
        return true
      },
      clear: () => {
        apiRef.current?.clearValue()
        return true
      },
    },
  })

  const service = useMachine(radioGroup.machine, {
    id: React.useId(),
    ...(isControlled ? {value} : {defaultValue}),
    orientation,
    disabled,
    readOnly,
    name,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      if (details.value === null) return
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
      agent.emit('value', details.value, prev, 'radio-select')
    },
  })
  const api = radioGroup.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  return (
    <div
      ref={rootRef}
      {...api.getRootProps()}
      aria-label={ariaLabel}
      data-ss-ui="radio-group"
      className={cn(classes.root, classes[orientation], className)}
    >
      {label && (
        <span {...api.getLabelProps()} className={classes.groupLabel}>
          {label}
        </span>
      )}
      <div className={classes.items}>
        {items.map(item => (
          <label
            key={item.value}
            {...api.getItemProps({value: item.value, disabled: item.disabled})}
            className={classes.item}
          >
            <input {...api.getItemHiddenInputProps({value: item.value, disabled: item.disabled})} />
            <span
              {...api.getItemControlProps({value: item.value, disabled: item.disabled})}
              className={classes.control}
            >
              <span className={classes.dot} />
            </span>
            <span className={classes.text}>
              <span
                {...api.getItemTextProps({value: item.value, disabled: item.disabled})}
                className={classes.label}
              >
                {item.label}
              </span>
              {item.description && (
                <span className={classes.description}>{item.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
