import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './skeleton.module.css'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rect' | 'text' | 'circle'
  width?: number | string
  height?: number | string
}

export function Skeleton({
  variant = 'rect',
  width,
  height,
  style,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-ss-ui="skeleton"
      data-variant={variant}
      className={cn(classes.root, classes[variant], className)}
      style={{width, height, ...style}}
      {...props}
    />
  )
}
