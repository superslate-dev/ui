import * as React from 'react'
import {collectTextLines, useAgentControl} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from '../../utils/icons'
import classes from './alert.module.css'

export type AlertVariant = 'info' | 'success' | 'warning' | 'destructive'

const VARIANT_ICON: Record<AlertVariant, React.ComponentType<{size?: number}>> = {
  info: InfoIcon,
  success: CheckCircleIcon,
  warning: AlertTriangleIcon,
  destructive: AlertCircleIcon,
}

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant
  title?: React.ReactNode
  description?: React.ReactNode
  onClose?: () => void
  closeLabel?: string
  icon?: React.ReactNode | false
}

export function Alert({
  variant = 'info',
  title,
  description,
  onClose,
  closeLabel = 'Dismiss alert',
  icon,
  children,
  className,
  ...props
}: AlertProps) {
  const Icon = VARIANT_ICON[variant]
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const bodyRef = React.useRef<HTMLDivElement | null>(null)

  useAgentControl({
    component: 'alert',
    elementRef: rootRef,
    getLabel: () => collectTextLines(bodyRef.current)[0] ?? closeLabel,
    getState: () => ({variant}),
    getText: () => collectTextLines(bodyRef.current),
    getMessages: () => [{text: collectTextLines(bodyRef.current).join(': '), tone: variant}],
    actions: onClose
      ? {
          dismiss: () => {
            onClose()
            return true
          },
          close: () => {
            onClose()
            return true
          },
        }
      : {},
  })

  return (
    <div
      ref={rootRef}
      role="alert"
      data-ss-ui="alert"
      data-variant={variant}
      className={cn(classes.root, classes[variant], className)}
      {...props}
    >
      {icon !== false && (
        <span className={classes.icon} aria-hidden="true">
          {icon ?? <Icon size={16} />}
        </span>
      )}
      <div ref={bodyRef} className={classes.body}>
        {title && <AlertTitle>{title}</AlertTitle>}
        {description && <AlertDescription>{description}</AlertDescription>}
        {children}
      </div>
      {onClose && (
        <button
          type="button"
          className={classes.close}
          onClick={onClose}
          aria-label={closeLabel}
        >
          <CloseIcon size={14} />
        </button>
      )}
    </div>
  )
}

export function AlertTitle({className, ...props}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn(classes.title, className)} {...props} />
}

export function AlertDescription({className, ...props}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn(classes.description, className)} {...props} />
}
