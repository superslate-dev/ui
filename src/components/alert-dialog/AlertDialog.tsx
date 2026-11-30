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
import {Slot} from '../../utils/slot'
import classes from './alert-dialog.module.css'

type DialogApi = ReturnType<typeof dialog.connect>

interface AlertDialogInternalContext {
  api: DialogApi
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLElement | null>
}

const AlertDialogContext = React.createContext<AlertDialogInternalContext | null>(null)

function useAlertDialogContext(): AlertDialogInternalContext {
  const ctx = React.useContext(AlertDialogContext)
  if (!ctx) throw new Error('AlertDialog parts must be rendered inside AlertDialog.Root')
  return ctx
}

export interface AlertDialogRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
}

export function AlertDialogRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
}: AlertDialogRootProps) {
  const isControlled = open !== undefined
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<DialogApi | null>(null)
  const prevOpenRef = React.useRef<boolean>(Boolean(open ?? defaultOpen))
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'alert-dialog',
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
    role: 'alertdialog',
    ...(isControlled ? {open} : {defaultOpen}),
    closeOnInteractOutside: false,
    closeOnEscape: true,
    preventScroll: true,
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
  return <AlertDialogContext.Provider value={ctx}>{children}</AlertDialogContext.Provider>
}

export interface AlertDialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function AlertDialogTrigger({asChild = false, children, ...props}: AlertDialogTriggerProps) {
  const {api, triggerRef} = useAlertDialogContext()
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

export function AlertDialogContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const {api, contentRef} = useAlertDialogContext()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getBackdropProps()} className={classes.backdrop} />
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          ref={contentRef as React.RefObject<HTMLDivElement | null>}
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
  const {api} = useAlertDialogContext()
  return <h2 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function AlertDialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const {api} = useAlertDialogContext()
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
  const {api} = useAlertDialogContext()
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
  const {api} = useAlertDialogContext()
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
