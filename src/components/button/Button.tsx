import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './button.module.css'

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  ref?: React.Ref<HTMLButtonElement>
}

export function buttonClassName({
  variant = 'default',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
} = {}): string {
  return cn(classes.root, classes[variant], classes[size], className)
}

export function Button({
  children,
  variant = 'default',
  size = 'md',
  type = 'button',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  ref,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading)
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      data-ss-ui="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonClassName({variant, size, className}), isDisabled && classes.disabled)}
      {...props}
    >
      {isLoading ? <span className={classes.spinner} aria-hidden="true" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  )
}
