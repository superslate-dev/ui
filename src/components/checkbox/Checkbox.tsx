import * as React from 'react'
import * as checkbox from '@zag-js/checkbox'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {CheckIcon, MinusIcon} from '../../utils/icons'
import classes from './checkbox.module.css'

export type CheckedState = boolean | 'indeterminate'

export interface CheckboxProps {
  label?: React.ReactNode
  description?: React.ReactNode
  checked?: CheckedState
  defaultChecked?: CheckedState
  onCheckedChange?: (checked: CheckedState, details: ChangeDetails) => void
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
  const rootRef = React.useRef<HTMLLabelElement | null>(null)
  const prevCheckedRef = React.useRef<CheckedState>(checked ?? defaultChecked)
  const apiRef = React.useRef<ReturnType<typeof checkbox.connect> | null>(null)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'checkbox',
    elementRef: rootRef,
    getLabel: () => {
      if (ariaLabel) return ariaLabel
      if (typeof label === 'string') return label
      return undefined
    },
    isDisabled: () => disabled,
    isReadOnly: () => readOnly,
    getState: () => ({
      checked: apiRef.current?.checkedState ?? checked ?? defaultChecked,
      ...(required ? {required: true} : {}),
    }),
    actions: {
      setChecked: (next: unknown) => {
        if (typeof next !== 'boolean' && next !== 'indeterminate') return false
        apiRef.current?.setChecked(next)
        return true
      },
      toggle: () => {
        apiRef.current?.toggleChecked()
        return true
      },
    },
  })

  const service = useMachine(checkbox.machine, {
    id: React.useId(),
    ...(isControlled ? {checked} : {defaultChecked}),
    disabled,
    invalid,
    required,
    readOnly,
    name,
    value,
    onCheckedChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevCheckedRef.current
      const changeDetails = createChangeDetails()
      onCheckedChange?.(details.checked, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setChecked(prev)
        }
        return
      }
      prevCheckedRef.current = details.checked
      agent.emit('checked', details.checked, prev, 'toggle')
    },
  })
  const api = checkbox.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && checked !== undefined) prevCheckedRef.current = checked
  })

  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14

  return (
    <label
      ref={rootRef}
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
