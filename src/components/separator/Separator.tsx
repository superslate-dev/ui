import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './separator.module.css'

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  className,
  ...props
}: SeparatorProps) {
  return (
    <div
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      data-ss-ui="separator"
      data-orientation={orientation}
      className={cn(classes.root, classes[orientation], className)}
      {...props}
    />
  )
}
