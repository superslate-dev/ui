import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './spinner.module.css'

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg'

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize
  label?: string
}

export function Spinner({size = 'md', label = 'Loading', className, ...props}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      data-ss-ui="spinner"
      data-size={size}
      className={cn(classes.root, classes[size], className)}
      {...props}
    >
      <span className="ss-sr-only">{label}</span>
    </span>
  )
}
