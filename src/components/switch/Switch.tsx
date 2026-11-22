import * as React from 'react'
import * as zagSwitch from '@zag-js/switch'
import {normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import classes from './switch.module.css'

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: 'sm' | 'md' | 'lg'
  label?: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  readOnly?: boolean
  name?: string
  value?: string | number
  className?: string
  'aria-label'?: string
}

export function Switch({
  checked,
  defaultChecked,
  onCheckedChange,
  size = 'md',
  label,
  description,
  disabled = false,
  invalid = false,
  required = false,
  readOnly = false,
  name,
  value,
  className,
  'aria-label': ariaLabel,
}: SwitchProps) {
  const isControlled = checked !== undefined
  const service = useMachine(zagSwitch.machine, {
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
  const api = zagSwitch.connect(service, normalizeProps)

  return (
    <label
      {...api.getRootProps()}
      data-ss-ui="switch"
      data-size={size}
      className={cn(classes.root, classes[size], className)}
    >
      <input {...api.getHiddenInputProps()} aria-label={ariaLabel} />
      <span {...api.getControlProps()} className={classes.track}>
        <span {...api.getThumbProps()} className={classes.thumb} />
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
    </label>
  )
}
