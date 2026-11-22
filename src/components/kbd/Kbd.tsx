import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './kbd.module.css'

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  size?: 'sm' | 'md'
}

export function Kbd({size = 'md', className, ...props}: KbdProps) {
  return (
    <kbd
      data-ss-ui="kbd"
      data-size={size}
      className={cn(classes.root, classes[size], className)}
      {...props}
    />
  )
}
