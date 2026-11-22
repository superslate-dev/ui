import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './badge.module.css'

export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'outline'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'info'
export type BadgeSize = 'sm' | 'md'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
}

export function Badge({
  children,
  variant = 'secondary',
  size = 'md',
  dot = false,
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      data-ss-ui="badge"
      data-variant={variant}
      data-size={size}
      className={cn(classes.root, classes[variant], classes[size], className)}
      {...props}
    >
      {dot && <span className={classes.dot} aria-hidden="true" />}
      {children}
    </span>
  )
}
