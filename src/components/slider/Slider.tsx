import * as React from 'react'
import * as slider from '@zag-js/slider'
import {normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  useIsomorphicLayoutEffect,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import classes from './slider.module.css'

export interface SliderProps {
  value?: number[]
  defaultValue?: number[]
  onValueChange?: (value: number[], details: ChangeDetails) => void
  onValueChangeEnd?: (value: number[]) => void
  min?: number
  max?: number
  step?: number
  label?: React.ReactNode
  showValue?: boolean
  formatValue?: (value: number[]) => string
  disabled?: boolean
  readOnly?: boolean
  name?: string
  'aria-label'?: string
  className?: string
}

export function Slider({
  value,
  defaultValue = [50],
  onValueChange,
  onValueChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  formatValue,
  disabled = false,
  readOnly = false,
  name,
  'aria-label': ariaLabel,
  className,
}: SliderProps) {
  const isControlled = value !== undefined
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const apiRef = React.useRef<ReturnType<typeof slider.connect> | null>(null)
  const prevValueRef = React.useRef<number[]>(value ?? defaultValue)
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'slider',
    elementRef: rootRef,
    getLabel: () => ariaLabel ?? (typeof label === 'string' ? label : undefined),
    isDisabled: () => disabled,
    isReadOnly: () => readOnly,
    getState: () => ({
      value: apiRef.current?.value ?? value ?? defaultValue,
      min,
      max,
      step,
    }),
    actions: {
      setValue: (next: unknown) => {
        const nums = (Array.isArray(next) ? next : [next]).map(Number)
        if (nums.length === 0 || nums.some(n => Number.isNaN(n) || n < min || n > max)) {
          return false
        }
        apiRef.current?.setValue(nums)
        return true
      },
      increment: (index: unknown = 0) => {
        apiRef.current?.increment(Number(index) || 0)
        return true
      },
      decrement: (index: unknown = 0) => {
        apiRef.current?.decrement(Number(index) || 0)
        return true
      },
    },
  })

  const service = useMachine(slider.machine, {
    id: React.useId(),
    ...(isControlled ? {value} : {defaultValue}),
    min,
    max,
    step,
    disabled,
    readOnly,
    name,
    'aria-label': ariaLabel ? [ariaLabel] : undefined,
    onValueChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevValueRef.current
      const changeDetails = createChangeDetails()
      onValueChange?.(details.value, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setValue(prev)
        }
        return
      }
      prevValueRef.current = details.value
      agent.emit('value', details.value, prev, 'slider-change')
    },
    onValueChangeEnd: details => onValueChangeEnd?.(details.value),
  })
  const api = slider.connect(service, normalizeProps)
  useIsomorphicLayoutEffect(() => {
    apiRef.current = api
    if (isControlled && value !== undefined) prevValueRef.current = value
  })

  const valueDisplay = formatValue ? formatValue(api.value) : api.value.join(' – ')

  return (
    <div
      ref={rootRef}
      {...api.getRootProps()}
      data-ss-ui="slider"
      className={cn(classes.root, className)}
    >
      {(label || showValue) && (
        <div className={classes.header}>
          {label && (
            <label {...api.getLabelProps()} className={classes.label}>
              {label}
            </label>
          )}
          {showValue && (
            <output {...api.getValueTextProps()} className={classes.value}>
              {valueDisplay}
            </output>
          )}
        </div>
      )}
      <div {...api.getControlProps()} className={classes.control}>
        <div {...api.getTrackProps()} className={classes.track}>
          <div {...api.getRangeProps()} className={classes.range} />
        </div>
        {api.value.map((_, index) => {
          const thumbProps = api.getThumbProps({index})
          return (
            <div key={thumbProps.id} {...thumbProps} className={classes.thumb}>
              <input {...api.getHiddenInputProps({index})} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
