import * as React from 'react'
import * as dialog from '@zag-js/dialog'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {Slot} from '../../utils/slot'
import classes from './alert-dialog.module.css'

type DialogApi = ReturnType<typeof dialog.connect>

const AlertDialogContext = React.createContext<DialogApi | null>(null)

function useAlertDialogApi(): DialogApi {
  const ctx = React.useContext(AlertDialogContext)
  if (!ctx) throw new Error('AlertDialog parts must be rendered inside AlertDialog.Root')
  return ctx
}

export interface AlertDialogRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function AlertDialogRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
}: AlertDialogRootProps) {
  const isControlled = open !== undefined
  const service = useMachine(dialog.machine, {
    id: React.useId(),
    role: 'alertdialog',
    ...(isControlled ? {open} : {defaultOpen}),
    closeOnInteractOutside: false,
    closeOnEscape: true,
    preventScroll: true,
    onOpenChange: details => onOpenChange?.(details.open),
  })
  const api = dialog.connect(service, normalizeProps)

  return <AlertDialogContext.Provider value={api}>{children}</AlertDialogContext.Provider>
}

export interface AlertDialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function AlertDialogTrigger({asChild = false, children, ...props}: AlertDialogTriggerProps) {
  const api = useAlertDialogApi()
  if (asChild) {
    return (
      <Slot {...api.getTriggerProps()} {...props}>
        {children}
      </Slot>
    )
  }
  return (
    <button type="button" {...api.getTriggerProps()} {...props}>
      {children}
    </button>
  )
}

export function AlertDialogContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const api = useAlertDialogApi()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getBackdropProps()} className={classes.backdrop} />
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          {...api.getContentProps()}
          data-ss-ui="alert-dialog"
          className={cn(classes.content, className)}
          {...props}
        >
          {children}
        </div>
      </div>
    </Portal>
  )
}

export function AlertDialogHeader({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.header, className)} {...props} />
}

export function AlertDialogTitle({className, ...props}: React.HTMLAttributes<HTMLHeadingElement>) {
  const api = useAlertDialogApi()
  return <h2 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function AlertDialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const api = useAlertDialogApi()
  return (
    <p {...api.getDescriptionProps()} className={cn(classes.description, className)} {...props} />
  )
}

export function AlertDialogFooter({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.footer, className)} {...props} />
}

export interface AlertDialogActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function AlertDialogCancel({asChild = false, children, ...props}: AlertDialogActionProps) {
  const api = useAlertDialogApi()
  if (asChild) {
    return (
      <Slot {...api.getCloseTriggerProps()} {...props}>
        {children}
      </Slot>
    )
  }
  return (
    <button type="button" {...api.getCloseTriggerProps()} {...props}>
      {children}
    </button>
  )
}

export function AlertDialogAction({
  asChild = false,
  onClick,
  children,
  ...props
}: AlertDialogActionProps) {
  const api = useAlertDialogApi()
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = event => {
    onClick?.(event)
    if (!event.defaultPrevented) {
      api.setOpen(false)
    }
  }
  if (asChild) {
    return (
      <Slot onClick={handleClick} {...props}>
        {children}
      </Slot>
    )
  }
  return (
    <button type="button" onClick={handleClick} {...props}>
      {children}
    </button>
  )
}

export const AlertDialog = {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Footer: AlertDialogFooter,
  Cancel: AlertDialogCancel,
  Action: AlertDialogAction,
}
