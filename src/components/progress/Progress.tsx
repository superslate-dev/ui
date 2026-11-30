import * as React from 'react'
import * as progress from '@zag-js/progress'
import {normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import classes from './progress.module.css'

export type ProgressVariant = 'default' | 'success' | 'warning' | 'destructive'

export interface ProgressProps {
  value: number | null
  min?: number
  max?: number
  label?: React.ReactNode
  showValue?: boolean
  variant?: ProgressVariant
  size?: 'sm' | 'md' | 'lg'
  'aria-label'?: string
  className?: string
}

export function Progress({
  value,
  min = 0,
  max = 100,
  label,
  showValue = false,
  variant = 'default',
  size = 'md',
  'aria-label': ariaLabel,
  className,
}: ProgressProps) {
  const service = useMachine(progress.machine, {
    id: React.useId(),
    value,
    min,
    max,
  })
  const api = progress.connect(service, normalizeProps)

  return (
    <div
      {...api.getRootProps()}
      aria-label={ariaLabel}
      data-ss-ui="progress"
      data-variant={variant}
      className={cn(classes.root, classes[size], className)}
    >
      {(label || showValue) && (
        <div className={classes.header}>
          {label && (
            <span {...api.getLabelProps()} className={classes.label}>
              {label}
            </span>
          )}
          {showValue && (
            <span {...api.getValueTextProps()} className={classes.value}>
              {api.percentAsString ?? '…'}
            </span>
          )}
        </div>
      )}
      <div {...api.getTrackProps()} className={classes.track}>
        <div
          {...api.getRangeProps()}
          className={cn(classes.range, classes[`variant_${variant}`])}
        />
      </div>
    </div>
  )
}
