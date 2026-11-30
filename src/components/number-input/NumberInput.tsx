import * as React from 'react'
import * as numberInput from '@zag-js/number-input'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {MinusIcon, PlusIcon} from '../../utils/icons'
import {useFieldContext} from '../field/Field'
import classes from './number-input.module.css'

export interface NumberInputProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, valueAsNumber: number, details: ChangeDetails) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  required?: boolean
  placeholder?: string
  name?: string
  'aria-label'?: string
  className?: string
}

export function NumberInput({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  disabled,
  readOnly = false,
  invalid,
  required,
  placeholder,
  name,
  'aria-label': ariaLabel,
  className,
}: NumberInputProps) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<ReturnType<typeof numberInput.connect> | null>(null)
  const prevValueRef = React.useRef<string>(value ?? defaultValue ?? '')
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'number-input',
    elementRef: rootRef,
    getLabel: () => ariaLabel,
    isDisabled: () => isDisabled,
    isReadOnly: () => readOnly,
    getState: () => ({
      value: apiRef.current?.valueAsNumber ?? (Number(value ?? defaultValue) || 0),
      ...(min !== undefined ? {min} : {}),
      ...(max !== undefined ? {max} : {}),
      step,
      ...(isRequired ? {required: true} : {}),
    }),
    actions: {
      setValue: (next: unknown) => {
        const num = Number(next)
        if (Number.isNaN(num)) return false
        if (min !== undefined && num < min) return false
        if (max !== undefined && num > max) return false
        apiRef.current?.setValue(num)
        return true
      },
      increment: () => {
        apiRef.current?.increment()
        return true
      },
      decrement: () => {
        apiRef.current?.decrement()
        return true
      },
      clear: () => {
        apiRef.current?.clearValue()
        return true
      },
    },
  })

  const service = useMachine(numberInput.machine, {
    id: React.useId(),
    ...(isControlled ? {value} : {defaultValue}),
    min,
    max,
    step,
    disabled: isDisabled,
    readOnly,
    invalid: isInvalid,
    required: isRequired,
    name,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, details.valueAsNumber, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          const prevNum = Number(prev)
          if (!Number.isNaN(prevNum)) apiRef.current?.setValue(prevNum)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.valueAsNumber, Number(prev) || 0, 'number-change')
    },
  })
  const api = numberInput.connect(service, normalizeProps)
  apiRef.current = api
  if (isControlled && value !== undefined) prevValueRef.current = value

  return (
    <div
      ref={rootRef}
      {...api.getRootProps()}
      aria-label={ariaLabel}
      data-ss-ui="number-input"
      className={cn(classes.root, className)}
    >
      <div
        {...api.getControlProps()}
        className={cn(classes.control, isInvalid && classes.invalid)}
      >
        <button
          {...api.getDecrementTriggerProps()}
          type="button"
          aria-label="Decrease value"
          className={classes.stepper}
        >
          <MinusIcon size={14} />
        </button>
        <input
          {...api.getInputProps()}
          id={field?.id}
          placeholder={placeholder}
          aria-invalid={isInvalid || undefined}
          className={classes.input}
        />
        <button
          {...api.getIncrementTriggerProps()}
          type="button"
          aria-label="Increase value"
          className={classes.stepper}
        >
          <PlusIcon size={14} />
        </button>
      </div>
    </div>
  )
}
