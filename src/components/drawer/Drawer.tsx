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
import classes from './drawer.module.css'

type DialogApi = ReturnType<typeof dialog.connect>
export type DrawerSide = 'left' | 'right' | 'bottom'
export type DrawerSize = 'sm' | 'md' | 'lg'

interface DrawerInternalContext {
  api: DialogApi
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLElement | null>
}

const DrawerContext = React.createContext<DrawerInternalContext | null>(null)

function useDrawerContext(): DrawerInternalContext {
  const ctx = React.useContext(DrawerContext)
  if (!ctx) throw new Error('Drawer parts must be rendered inside Drawer.Root')
  return ctx
}

export interface DrawerRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  closeOnInteractOutside?: boolean
  closeOnEscape?: boolean
  preventScroll?: boolean
}

export function DrawerRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
  closeOnInteractOutside = true,
  closeOnEscape = true,
  preventScroll = true,
}: DrawerRootProps) {
  const isControlled = open !== undefined
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<DialogApi | null>(null)
  const prevOpenRef = React.useRef<boolean>(Boolean(open ?? defaultOpen))
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'drawer',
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
    role: 'dialog',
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
  return <DrawerContext.Provider value={ctx}>{children}</DrawerContext.Provider>
}

export interface DrawerTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function DrawerTrigger({asChild = false, children, ...props}: DrawerTriggerProps) {
  const {api, triggerRef} = useDrawerContext()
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

export interface DrawerContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: DrawerSide
  size?: DrawerSize
  showClose?: boolean
  closeLabel?: string
}

export function DrawerContent({
  side = 'right',
  size = 'md',
  showClose = true,
  closeLabel = 'Close drawer',
  className,
  children,
  ...props
}: DrawerContentProps) {
  const {api, contentRef} = useDrawerContext()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getBackdropProps()} className={classes.backdrop} />
      <div {...api.getPositionerProps()} className={cn(classes.positioner, classes[`pos_${side}`])}>
        <div
          ref={contentRef as React.RefObject<HTMLDivElement | null>}
          {...api.getContentProps()}
          data-ss-ui="drawer"
          data-side={side}
          data-size={size}
          className={cn(classes.content, classes[`side_${side}`], classes[`size_${size}`], className)}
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

export function DrawerHeader({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.header, className)} {...props} />
}

export function DrawerTitle({className, ...props}: React.HTMLAttributes<HTMLHeadingElement>) {
  const {api} = useDrawerContext()
  return <h2 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function DrawerDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const {api} = useDrawerContext()
  return (
    <p {...api.getDescriptionProps()} className={cn(classes.description, className)} {...props} />
  )
}

export function DrawerBody({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.body, className)} {...props} />
}

export function DrawerFooter({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.footer, className)} {...props} />
}

export interface DrawerCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function DrawerClose({asChild = false, children, ...props}: DrawerCloseProps) {
  const {api} = useDrawerContext()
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

export const Drawer = {
  Root: DrawerRoot,
  Trigger: DrawerTrigger,
  Content: DrawerContent,
  Header: DrawerHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Body: DrawerBody,
  Footer: DrawerFooter,
  Close: DrawerClose,
}
