import * as React from 'react'
import {
  mergeRefs,
  setNativeInputValue,
  useAgentControl,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {useFieldControl, type FieldContextValue} from '../field/Field'
import classes from './input.module.css'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  size?: InputSize
  invalid?: boolean
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  ref?: React.Ref<HTMLInputElement>
}

type TextElement = HTMLInputElement | HTMLTextAreaElement

interface TextControlOptions<E extends TextElement> {
  component: 'input' | 'textarea'
  elementRef: React.RefObject<E | null>
  field: FieldContextValue | null
  isInvalid: boolean
  isDisabled: boolean
  isRequired: boolean
  readOnly: boolean | undefined
  value: unknown
  defaultValue: unknown
  placeholder: string | undefined
  onChange: React.ChangeEventHandler<E> | undefined
}

function useTextControl<E extends TextElement>({
  component,
  elementRef,
  field,
  isInvalid,
  isDisabled,
  isRequired,
  readOnly,
  value,
  defaultValue,
  placeholder,
  onChange,
}: TextControlOptions<E>): React.ChangeEventHandler<E> {
  const prevValueRef = React.useRef<string>(
    value !== undefined ? String(value) : defaultValue !== undefined ? String(defaultValue) : '',
  )

  const agent = useAgentControl({
    component,
    elementRef,
    isDisabled: () => isDisabled,
    isReadOnly: () => Boolean(readOnly),
    getState: () => {
      const el = elementRef.current
      const current = el ? el.value : value !== undefined ? String(value) : ''
      const errorEl = field && isInvalid && typeof document !== 'undefined' ? document.getElementById(field.errorId) : null
      return {
        value: current,
        ...(placeholder ? {placeholder} : {}),
        ...(isRequired ? {required: true} : {}),
        ...(errorEl?.textContent ? {error: errorEl.textContent.trim()} : {}),
      }
    },
    actions: {
      setValue: (next: unknown) => {
        const el = elementRef.current
        if (!el) return false
        setNativeInputValue(el, String(next ?? ''))
        return true
      },
      clear: () => {
        const el = elementRef.current
        if (!el) return false
        setNativeInputValue(el, '')
        return true
      },
    },
  })

  return event => {
    const next = event.target.value
    const prev = prevValueRef.current
    prevValueRef.current = next
    onChange?.(event)
    if (next !== prev) {
      agent.emit('value', next, prev, 'input')
    }
  }
}

interface InputAffixGroupProps {
  size: InputSize
  isInvalid: boolean
  isDisabled: boolean
  prefix: React.ReactNode
  suffix: React.ReactNode
  className: string | undefined
  children: React.ReactNode
}

function InputAffixGroup({size, isInvalid, isDisabled, prefix, suffix, className, children}: InputAffixGroupProps) {
  return (
    <div
      data-ss-ui="input-group"
      data-invalid={isInvalid || undefined}
      data-disabled={isDisabled || undefined}
      className={cn(classes.group, classes[`group_${size}`], isInvalid && classes.invalid, className)}
    >
      {prefix && <span className={classes.affix}>{prefix}</span>}
      {children}
      {suffix && <span className={classes.affix}>{suffix}</span>}
    </div>
  )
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
  const {field, isInvalid, isDisabled, isRequired, describedBy} = useFieldControl({
    invalid,
    disabled,
    required,
    'aria-describedby': ariaDescribedBy,
  })
  const internalRef = React.useRef<HTMLInputElement | null>(null)
  const handleChange = useTextControl({
    component: 'input',
    elementRef: internalRef,
    field,
    isInvalid,
    isDisabled,
    isRequired,
    readOnly,
    value: props.value,
    defaultValue: props.defaultValue,
    placeholder: props.placeholder,
    onChange,
  })
  const inputId = id ?? field?.id
  const ariaInvalid = isInvalid || undefined

  if (prefix || suffix) {
    return (
      <InputAffixGroup
        size={size}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
        prefix={prefix}
        suffix={suffix}
        className={className}
      >
        <input
          ref={mergeRefs(internalRef, ref)}
          id={inputId}
          disabled={isDisabled}
          required={isRequired}
          readOnly={readOnly}
          aria-invalid={ariaInvalid}
          aria-describedby={describedBy}
          className={classes.bareInput}
          onChange={handleChange}
          {...props}
        />
      </InputAffixGroup>
    )
  }

  return (
    <input
      ref={mergeRefs(internalRef, ref)}
      id={inputId}
      disabled={isDisabled}
      required={isRequired}
      readOnly={readOnly}
      aria-invalid={ariaInvalid}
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
  const {field, isInvalid, isDisabled, isRequired, describedBy} = useFieldControl({
    invalid,
    disabled,
    required,
    'aria-describedby': ariaDescribedBy,
  })
  const internalRef = React.useRef<HTMLTextAreaElement | null>(null)
  const handleChange = useTextControl({
    component: 'textarea',
    elementRef: internalRef,
    field,
    isInvalid,
    isDisabled,
    isRequired,
    readOnly,
    value: props.value,
    defaultValue: props.defaultValue,
    placeholder: props.placeholder,
    onChange,
  })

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
