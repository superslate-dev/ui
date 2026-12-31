import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './field.module.css'

export interface FieldContextValue {
  id: string
  labelId: string
  descriptionId: string
  errorId: string
  invalid: boolean
  disabled: boolean
  required: boolean
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

export function useFieldContext(): FieldContextValue | null {
  return React.useContext(FieldContext)
}

export interface FieldControlOptions {
  invalid?: boolean
  disabled?: boolean
  required?: boolean
  'aria-describedby'?: string
}

export interface FieldControlState {
  field: FieldContextValue | null
  isInvalid: boolean
  isDisabled: boolean
  isRequired: boolean
  describedBy: string | undefined
}

export function useFieldControl({
  invalid,
  disabled,
  required,
  'aria-describedby': ariaDescribedBy,
}: FieldControlOptions): FieldControlState {
  const field = useFieldContext()
  const isInvalid = invalid ?? field?.invalid ?? false
  const fieldDescribedBy = field ? (isInvalid ? field.errorId : field.descriptionId) : undefined
  return {
    field,
    isInvalid,
    isDisabled: disabled ?? field?.disabled ?? false,
    isRequired: required ?? field?.required ?? false,
    describedBy: ariaDescribedBy ?? fieldDescribedBy,
  }
}

export interface FieldRootProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string
  invalid?: boolean
  disabled?: boolean
  required?: boolean
}

export function FieldRoot({
  id,
  invalid = false,
  disabled = false,
  required = false,
  className,
  children,
  ...props
}: FieldRootProps) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const value = React.useMemo<FieldContextValue>(
    () => ({
      id: fieldId,
      labelId: `${fieldId}-label`,
      descriptionId: `${fieldId}-description`,
      errorId: `${fieldId}-error`,
      invalid,
      disabled,
      required,
    }),
    [fieldId, invalid, disabled, required],
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        data-ss-ui="field"
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn(classes.root, className)}
        {...props}
      >
        {children}
      </div>
    </FieldContext.Provider>
  )
}

export interface FieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
}

export function FieldLabel({required, className, children, htmlFor, ...props}: FieldLabelProps) {
  const ctx = useFieldContext()
  const isRequired = required ?? ctx?.required ?? false
  return (
    <label
      id={ctx?.labelId}
      htmlFor={htmlFor ?? ctx?.id}
      className={cn(classes.label, ctx?.disabled && classes.labelDisabled, className)}
      {...props}
    >
      {children}
      {isRequired && (
        <span className={classes.required} aria-hidden="true">
          *
        </span>
      )}
    </label>
  )
}

export function FieldDescription({
  id,
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const ctx = useFieldContext()
  return <p id={id ?? ctx?.descriptionId} className={cn(classes.description, className)} {...props} />
}

export function FieldError({id, className, ...props}: React.HTMLAttributes<HTMLParagraphElement>) {
  const ctx = useFieldContext()
  return (
    <p
      id={id ?? ctx?.errorId}
      data-ss-ui="field-error"
      role="alert"
      aria-live="polite"
      className={cn(classes.error, className)}
      {...props}
    />
  )
}
