import * as React from 'react'
import * as dialog from '@zag-js/dialog'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {CloseIcon} from '../../utils/icons'
import {Slot} from '../../utils/slot'
import classes from './dialog.module.css'

type DialogApi = ReturnType<typeof dialog.connect>
export type DialogSize = 'sm' | 'md' | 'lg'

const DialogContext = React.createContext<DialogApi | null>(null)

function useDialogApi(): DialogApi {
  const ctx = React.useContext(DialogContext)
  if (!ctx) throw new Error('Dialog parts must be rendered inside Dialog.Root')
  return ctx
}

export interface DialogRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  role?: 'dialog' | 'alertdialog'
  closeOnInteractOutside?: boolean
  closeOnEscape?: boolean
  preventScroll?: boolean
}

export function DialogRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
  role = 'dialog',
  closeOnInteractOutside = true,
  closeOnEscape = true,
  preventScroll = true,
}: DialogRootProps) {
  const isControlled = open !== undefined
  const service = useMachine(dialog.machine, {
    id: React.useId(),
    role,
    ...(isControlled ? {open} : {defaultOpen}),
    closeOnInteractOutside,
    closeOnEscape,
    preventScroll,
    onOpenChange: details => onOpenChange?.(details.open),
  })
  const api = dialog.connect(service, normalizeProps)

  return <DialogContext.Provider value={api}>{children}</DialogContext.Provider>
}

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function DialogTrigger({asChild = false, children, ...props}: DialogTriggerProps) {
  const api = useDialogApi()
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

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: DialogSize
  showClose?: boolean
  closeLabel?: string
}

export function DialogContent({
  size = 'md',
  showClose = true,
  closeLabel = 'Close dialog',
  className,
  children,
  ...props
}: DialogContentProps) {
  const api = useDialogApi()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getBackdropProps()} className={classes.backdrop} />
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          {...api.getContentProps()}
          data-ss-ui="dialog"
          data-size={size}
          className={cn(classes.content, classes[size], className)}
          {...props}
        >
          {showClose && (
            <button
              {...api.getCloseTriggerProps()}
              type="button"
              aria-label={closeLabel}
              className={classes.close}
            >
              <CloseIcon size={16} />
            </button>
          )}
          {children}
        </div>
      </div>
    </Portal>
  )
}

export function DialogHeader({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.header, className)} {...props} />
}

export function DialogTitle({className, ...props}: React.HTMLAttributes<HTMLHeadingElement>) {
  const api = useDialogApi()
  return <h2 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const api = useDialogApi()
  return (
    <p {...api.getDescriptionProps()} className={cn(classes.description, className)} {...props} />
  )
}

export function DialogBody({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.body, className)} {...props} />
}

export function DialogFooter({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.footer, className)} {...props} />
}

export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function DialogClose({asChild = false, children, ...props}: DialogCloseProps) {
  const api = useDialogApi()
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

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Body: DialogBody,
  Footer: DialogFooter,
  Close: DialogClose,
}
