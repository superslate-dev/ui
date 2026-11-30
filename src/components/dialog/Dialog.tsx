import * as React from 'react'
import * as dialog from '@zag-js/dialog'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {
  AgentTriggerOwner,
  collectButtonsIn,
  collectHeadingAndText,
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {CloseIcon} from '../../utils/icons'
import {Slot} from '../../utils/slot'
import classes from './dialog.module.css'

type DialogApi = ReturnType<typeof dialog.connect>
export type DialogSize = 'sm' | 'md' | 'lg'

interface DialogInternalContext {
  api: DialogApi
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLElement | null>
}

const DialogContext = React.createContext<DialogInternalContext | null>(null)

function useDialogContext(): DialogInternalContext {
  const ctx = React.useContext(DialogContext)
  if (!ctx) throw new Error('Dialog parts must be rendered inside Dialog.Root')
  return ctx
}

export interface DialogRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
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
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<DialogApi | null>(null)
  const prevOpenRef = React.useRef<boolean>(Boolean(open ?? defaultOpen))
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: role === 'alertdialog' ? 'alert-dialog' : 'dialog',
    getElement: () => (apiRef.current?.open ? contentRef.current ?? triggerRef.current : triggerRef.current ?? contentRef.current),
    getElements: () => [triggerRef.current, contentRef.current],
    getLabel: () => {
      if (apiRef.current?.open && contentRef.current) {
        const {title} = collectHeadingAndText(contentRef.current)
        if (title) return title
      }
      const trigger = triggerRef.current
      if (trigger) {
        return trigger.getAttribute('aria-label')?.trim() || (trigger.textContent ?? '').replace(/\s+/g, ' ').trim() || undefined
      }
      return undefined
    },
    getState: () => ({
      open: apiRef.current?.open ?? Boolean(open ?? defaultOpen),
    }),
    getText: () => {
      if (!apiRef.current?.open) return undefined
      const {text} = collectHeadingAndText(contentRef.current)
      return text.length > 0 ? text : undefined
    },
    getButtons: () => (apiRef.current?.open ? collectButtonsIn(contentRef.current) : undefined),
    reveals: {
      isOpen: () => Boolean(apiRef.current?.open),
      open: () => apiRef.current?.setOpen(true),
      close: () => apiRef.current?.setOpen(false),
    },
    actions: {
      setOpen: (next: unknown) => {
        if (typeof next !== 'boolean') return false
        apiRef.current?.setOpen(next)
        return true
      },
      open: () => {
        apiRef.current?.setOpen(true)
        return true
      },
      close: () => {
        apiRef.current?.setOpen(false)
        return true
      },
      press: () => {
        apiRef.current?.setOpen(true)
        return true
      },
    },
  })

  const service = useMachine(dialog.machine, {
    id: React.useId(),
    role,
    ...(isControlled ? {open} : {defaultOpen}),
    closeOnInteractOutside,
    closeOnEscape,
    preventScroll,
    onOpenChange: details => {
      if (revertingRef.current) {
        revertingRef.current = false
        return
      }
      const prev = prevOpenRef.current
      const changeDetails = createChangeDetails()
      onOpenChange?.(details.open, changeDetails)
      if (changeDetails.isCanceled()) {
        if (!isControlled) {
          revertingRef.current = true
          apiRef.current?.setOpen(prev)
        }
        return
      }
      prevOpenRef.current = details.open
      agent.emit('open', details.open, prev, 'open-change')
    },
  })
  const api = dialog.connect(service, normalizeProps)
  apiRef.current = api
  if (isControlled && open !== undefined) {
    prevOpenRef.current = open
  }

  const ctx = React.useMemo(() => ({api, triggerRef, contentRef}), [api])
  return <DialogContext.Provider value={ctx}>{children}</DialogContext.Provider>
}

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function DialogTrigger({asChild = false, children, ...props}: DialogTriggerProps) {
  const {api, triggerRef} = useDialogContext()
  if (asChild) {
    return (
      <AgentTriggerOwner>
        <Slot ref={triggerRef} {...api.getTriggerProps()} {...props}>
          {children}
        </Slot>
      </AgentTriggerOwner>
    )
  }
  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement | null>}
      type="button"
      {...api.getTriggerProps()}
      {...props}
    >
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
  const {api, contentRef} = useDialogContext()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getBackdropProps()} className={classes.backdrop} />
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          ref={contentRef as React.RefObject<HTMLDivElement | null>}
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
  const {api} = useDialogContext()
  return <h2 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const {api} = useDialogContext()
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
  const {api} = useDialogContext()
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
