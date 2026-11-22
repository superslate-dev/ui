import * as React from 'react'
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
  id,
  prefix,
  suffix,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...props
}: InputProps) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const describedBy = ariaDescribedBy ?? (field ? (isInvalid ? field.errorId : field.descriptionId) : undefined)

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
          ref={ref}
          id={id ?? field?.id}
          disabled={isDisabled}
          required={isRequired}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className={classes.bareInput}
          {...props}
        />
        {suffix && <span className={classes.affix}>{suffix}</span>}
      </div>
    )
  }

  return (
    <input
      ref={ref}
      id={id ?? field?.id}
      disabled={isDisabled}
      required={isRequired}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      data-ss-ui="input"
      data-size={size}
      className={cn(classes.input, classes[size], isInvalid && classes.invalid, className)}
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
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...props
}: TextareaProps) {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const isDisabled = disabled ?? field?.disabled ?? false
  const isRequired = required ?? field?.required ?? false
  const describedBy = ariaDescribedBy ?? (field ? (isInvalid ? field.errorId : field.descriptionId) : undefined)

  return (
    <textarea
      ref={ref}
      id={id ?? field?.id}
      disabled={isDisabled}
      required={isRequired}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      data-ss-ui="textarea"
      className={cn(classes.input, classes.textarea, isInvalid && classes.invalid, className)}
      {...props}
    />
  )
}
