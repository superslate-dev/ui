import * as React from 'react'
import {
  mergeRefs,
  setNativeInputValue,
  useAgentControl,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {useFieldContext} from '../field/Field'
import classes from './input.module.css'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  size?: InputSize
  invalid?: boolean
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
}

export function Input({
  size = 'md',
  invalid,
  disabled,
  required,
  readOnly,
  id,
  prefix,
  suffix,
  className,
  'aria-describedby': ariaDescribedBy,
  onChange,
  ref,
  ...props
}: InputProps) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const describedBy = ariaDescribedBy ?? (field ? (isInvalid ? field.errorId : field.descriptionId) : undefined)
  const internalRef = React.useRef<HTMLInputElement | null>(null)
  const prevValueRef = React.useRef<string>(
    props.value !== undefined ? String(props.value) : props.defaultValue !== undefined ? String(props.defaultValue) : '',
  )

  const agent = useAgentControl({
    component: 'input',
    elementRef: internalRef,
    isDisabled: () => isDisabled,
    isReadOnly: () => Boolean(readOnly),
    getState: () => {
      const el = internalRef.current
      const value = el ? el.value : props.value !== undefined ? String(props.value) : ''
      const errorEl = field && isInvalid && typeof document !== 'undefined' ? document.getElementById(field.errorId) : null
      return {
        value,
        ...(props.placeholder ? {placeholder: props.placeholder} : {}),
        ...(isRequired ? {required: true} : {}),
        ...(errorEl?.textContent ? {error: errorEl.textContent.trim()} : {}),
      }
    },
    actions: {
      setValue: (next: unknown) => {
        const el = internalRef.current
        if (!el) return false
        setNativeInputValue(el, String(next ?? ''))
        return true
      },
      clear: () => {
        const el = internalRef.current
        if (!el) return false
        setNativeInputValue(el, '')
        return true
      },
    },
  })

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = event => {
    const next = event.target.value
    const prev = prevValueRef.current
    prevValueRef.current = next
    onChange?.(event)
    if (next !== prev) {
      agent.emit('value', next, prev, 'input')
    }
  }

  if (prefix || suffix) {
    return (
      <div
        data-ss-ui="input-group"
        data-invalid={isInvalid || undefined}
        data-disabled={isDisabled || undefined}
        className={cn(classes.group, classes[`group_${size}`], isInvalid && classes.invalid, className)}
      >
        {prefix && <span className={classes.affix}>{prefix}</span>}
        <input
          ref={mergeRefs(internalRef, ref)}
          id={id ?? field?.id}
          disabled={isDisabled}
          required={isRequired}
          readOnly={readOnly}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className={classes.bareInput}
          onChange={handleChange}
          {...props}
        />
        {suffix && <span className={classes.affix}>{suffix}</span>}
      </div>
    )
  }

  return (
    <input
      ref={mergeRefs(internalRef, ref)}
      id={id ?? field?.id}
      disabled={isDisabled}
      required={isRequired}
      readOnly={readOnly}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      data-ss-ui="input"
      data-size={size}
      className={cn(classes.input, classes[size], isInvalid && classes.invalid, className)}
      onChange={handleChange}
      {...props}
    />
  )
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  ref?: React.Ref<HTMLTextAreaElement>
}

export function Textarea({
  invalid,
  disabled,
  required,
  readOnly,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  onChange,
  ref,
  ...props
}: TextareaProps) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const describedBy = ariaDescribedBy ?? (field ? (isInvalid ? field.errorId : field.descriptionId) : undefined)
  const internalRef = React.useRef<HTMLTextAreaElement | null>(null)
  const prevValueRef = React.useRef<string>(
    props.value !== undefined ? String(props.value) : props.defaultValue !== undefined ? String(props.defaultValue) : '',
  )

  const agent = useAgentControl({
    component: 'textarea',
    elementRef: internalRef,
    isDisabled: () => isDisabled,
    isReadOnly: () => Boolean(readOnly),
    getState: () => {
      const el = internalRef.current
      const value = el ? el.value : props.value !== undefined ? String(props.value) : ''
      const errorEl = field && isInvalid && typeof document !== 'undefined' ? document.getElementById(field.errorId) : null
      return {
        value,
        ...(props.placeholder ? {placeholder: props.placeholder} : {}),
        ...(isRequired ? {required: true} : {}),
        ...(errorEl?.textContent ? {error: errorEl.textContent.trim()} : {}),
      }
    },
    actions: {
      setValue: (next: unknown) => {
        const el = internalRef.current
        if (!el) return false
        setNativeInputValue(el, String(next ?? ''))
        return true
      },
      clear: () => {
        const el = internalRef.current
        if (!el) return false
        setNativeInputValue(el, '')
        return true
      },
    },
  })

  const handleChange: React.ChangeEventHandler<HTMLTextAreaElement> = event => {
    const next = event.target.value
    const prev = prevValueRef.current
    prevValueRef.current = next
    onChange?.(event)
    if (next !== prev) {
      agent.emit('value', next, prev, 'input')
    }
  }

  return (
    <textarea
      ref={mergeRefs(internalRef, ref)}
      id={id ?? field?.id}
      disabled={isDisabled}
      required={isRequired}
      readOnly={readOnly}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      data-ss-ui="textarea"
      className={cn(classes.input, classes.textarea, isInvalid && classes.invalid, className)}
      onChange={handleChange}
      {...props}
    />
  )
}
