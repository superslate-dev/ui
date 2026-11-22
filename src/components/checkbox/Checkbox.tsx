import * as React from 'react'
import * as checkbox from '@zag-js/checkbox'
import {normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {CheckIcon, MinusIcon} from '../../utils/icons'
import classes from './checkbox.module.css'

export type CheckedState = boolean | 'indeterminate'

export interface CheckboxProps {
  label?: React.ReactNode
  description?: React.ReactNode
  checked?: CheckedState
  defaultChecked?: CheckedState
  onCheckedChange?: (checked: CheckedState) => void
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string
  className?: string
  'aria-label'?: string
}

export function Checkbox({
  label,
  description,
  checked,
  defaultChecked = false,
  onCheckedChange,
  size = 'md',
  disabled = false,
  invalid = false,
  required = false,
  readOnly = false,
  name,
  value,
  className,
  'aria-label': ariaLabel,
}: CheckboxProps) {
  const isControlled = checked !== undefined
  const service = useMachine(checkbox.machine, {
    id: React.useId(),
    ...(isControlled ? {checked} : {defaultChecked}),
    disabled,
    invalid,
    required,
    readOnly,
    name,
    value,
    onCheckedChange: details => onCheckedChange?.(details.checked),
  })
  const api = checkbox.connect(service, normalizeProps)
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14

  return (
    <label
      {...api.getRootProps()}
      data-ss-ui="checkbox"
      data-size={size}
      className={cn(classes.root, classes[size], className)}
    >
      <span {...api.getControlProps()} className={classes.control}>
        {api.indeterminate ? (
          <MinusIcon size={iconSize} strokeWidth={2.5} />
        ) : (
          api.checked && <CheckIcon size={iconSize} strokeWidth={2.5} />
        )}
      </span>
      {(label || description) && (
        <span className={classes.text}>
          {label && (
            <span {...api.getLabelProps()} className={classes.label}>
              {label}
            </span>
          )}
          {description && <span className={classes.description}>{description}</span>}
        </span>
      )}
      <input {...api.getHiddenInputProps()} aria-label={ariaLabel} />
    </label>
  )
}
