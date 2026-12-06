import * as React from 'react'
import * as zagSwitch from '@zag-js/switch'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import classes from './switch.module.css'

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean, details: ChangeDetails) => void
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
  defaultChecked = false,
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
  const rootRef = React.useRef<HTMLLabelElement | null>(null)
  const prevCheckedRef = React.useRef<boolean>(Boolean(checked ?? defaultChecked))
  const apiRef = React.useRef<ReturnType<typeof zagSwitch.connect> | null>(null)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'switch',
    elementRef: rootRef,
    getLabel: () => {
      if (ariaLabel) return ariaLabel
      if (typeof label === 'string') return label
      return undefined
    },
    isDisabled: () => disabled,
    isReadOnly: () => readOnly,
    getState: () => ({
      checked: apiRef.current?.checked ?? Boolean(checked ?? defaultChecked),
      ...(required ? {required: true} : {}),
    }),
    actions: {
      setChecked: (next: unknown) => {
        if (typeof next !== 'boolean') return false
        apiRef.current?.setChecked(next)
        return true
      },
      toggle: () => {
        apiRef.current?.toggleChecked()
        return true
      },
    },
  })

  const service = useMachine(zagSwitch.machine, {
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
  const api = zagSwitch.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && checked !== undefined) prevCheckedRef.current = checked
  })

  const hiddenInputProps = api.getHiddenInputProps()
  const zagInternalEvent = Symbol.for('zag.changeEvent')

  return (
    <label
      ref={rootRef}
      {...api.getRootProps()}
      data-ss-ui="switch"
      data-size={size}
      className={cn(classes.root, classes[size], className)}
    >
      <input
        {...hiddenInputProps}
        aria-label={ariaLabel}
        onClick={event => {
          if (Object.prototype.hasOwnProperty.call(event.nativeEvent, zagInternalEvent)) {
            return
          }
          hiddenInputProps.onClick?.(event)
        }}
      />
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
