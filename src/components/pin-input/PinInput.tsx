import * as React from 'react'
import * as pinInput from '@zag-js/pin-input'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import classes from './pin-input.module.css'

export interface PinInputProps {
  length?: number
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], valueAsString: string, details: ChangeDetails) => void
  onValueComplete?: (value: string[], valueAsString: string) => void
  type?: 'alphanumeric' | 'numeric' | 'alphabetic'
  otp?: boolean
  mask?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  placeholder?: string
  name?: string
  label?: React.ReactNode
  'aria-label'?: string
  className?: string
}

export function PinInput({
  length = 6,
  value,
  defaultValue,
  onValueChange,
  onValueComplete,
  type = 'numeric',
  otp = true,
  mask = false,
  disabled = false,
  readOnly = false,
  invalid = false,
  placeholder = '○',
  name,
  label,
  'aria-label': ariaLabel,
  className,
}: PinInputProps) {
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<ReturnType<typeof pinInput.connect> | null>(null)
  const prevValueRef = React.useRef<string[]>(value ?? defaultValue ?? Array(length).fill(''))
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'pin-input',
    elementRef: rootRef,
    getLabel: () => ariaLabel ?? (typeof label === 'string' ? label : undefined),
    isDisabled: () => disabled,
    isReadOnly: () => readOnly,
    isSecret: () => Boolean(mask || otp),
    getState: () => ({
      value: apiRef.current?.valueAsString ?? (value ?? defaultValue ?? []).join(''),
      length,
    }),
    actions: {
      setValue: (next: unknown) => {
        const chars = Array.isArray(next)
          ? next.map(String)
          : String(next ?? '').split('')
        const padded = Array.from({length}, (_, idx) => chars[idx] ?? '')
        apiRef.current?.setValue(padded)
        return true
      },
      clear: () => {
        apiRef.current?.clearValue()
        return true
      },
    },
  })

  const service = useMachine(pinInput.machine, {
    id: React.useId(),
    count: length,
    ...(isControlled ? {value} : {defaultValue}),
    type,
    otp,
    mask,
    disabled,
    readOnly,
    invalid,
    placeholder,
    name,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, details.valueAsString, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setValue(prev)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.valueAsString, prev.join(''), 'pin-change')
    },
    onValueComplete: details => onValueComplete?.(details.value, details.valueAsString),
  })
  const api = pinInput.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  return (
    <div
      ref={rootRef}
      {...api.getRootProps()}
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel}
      data-ss-ui="pin-input"
      className={cn(classes.root, className)}
    >
      {label && (
        <label {...api.getLabelProps()} className={classes.label}>
          {label}
        </label>
      )}
      <div {...api.getControlProps()} className={classes.control}>
        {Array.from({length}, (_, index) => (
          <input
            key={index}
            {...api.getInputProps({index})}
            className={cn(classes.slot, invalid && classes.invalid)}
          />
        ))}
      </div>
      <input {...api.getHiddenInputProps()} />
    </div>
  )
}
