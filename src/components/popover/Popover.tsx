import * as React from 'react'
import * as popover from '@zag-js/popover'
import type {Placement} from '@zag-js/popover'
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
import classes from './popover.module.css'

type PopoverApi = ReturnType<typeof popover.connect>
export type PopoverPlacement = Placement

interface PopoverInternalContext {
  api: PopoverApi
  triggerRef: React.MutableRefObject<HTMLElement | null>
  contentRef: React.MutableRefObject<HTMLElement | null>
}

const PopoverContext = React.createContext<PopoverInternalContext | null>(null)

function usePopoverContext(): PopoverInternalContext {
  const ctx = React.useContext(PopoverContext)
  if (!ctx) throw new Error('Popover parts must be rendered inside Popover.Root')
  return ctx
}

export interface PopoverRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  placement?: PopoverPlacement
  offset?: number
  modal?: boolean
  portalled?: boolean
}

export function PopoverRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
  placement = 'bottom-start',
  offset = 8,
  modal = false,
  portalled = true,
}: PopoverRootProps) {
  const isControlled = open !== undefined
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<PopoverApi | null>(null)
  const prevOpenRef = React.useRef<boolean>(Boolean(open ?? defaultOpen))
  const revertingRef = React.useRef(false)

  const agent = useAgentControl({
    component: 'popover',
    getElement: () => triggerRef.current ?? contentRef.current,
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
        apiRef.current?.setOpen(!apiRef.current?.open)
        return true
      },
    },
  })

  const service = useMachine(popover.machine, {
    id: React.useId(),
    ...(isControlled ? {open} : {defaultOpen}),
    modal,
    portalled,
    positioning: {
      placement,
      offset: {mainAxis: offset},
    },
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
  const api = popover.connect(service, normalizeProps)
  apiRef.current = api
  if (isControlled && open !== undefined) {
    prevOpenRef.current = open
  }

  const ctx = React.useMemo(() => ({api, triggerRef, contentRef}), [api])
  return <PopoverContext.Provider value={ctx}>{children}</PopoverContext.Provider>
}

export interface PopoverTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function PopoverTrigger({asChild = false, children, ...props}: PopoverTriggerProps) {
  const {api, triggerRef} = usePopoverContext()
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

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  hasArrow?: boolean
}

export function PopoverContent({
  hasArrow = false,
  className,
  children,
  ...props
}: PopoverContentProps) {
  const {api, contentRef} = usePopoverContext()
  if (!api.open) return null
  const Wrapper = api.portalled ? Portal : React.Fragment

  return (
    <Wrapper>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          ref={contentRef as React.RefObject<HTMLDivElement | null>}
          {...api.getContentProps()}
          data-ss-ui="popover"
          className={cn(classes.content, className)}
          {...props}
        >
          {hasArrow && (
            <div {...api.getArrowProps()} className={classes.arrow}>
              <div {...api.getArrowTipProps()} className={classes.arrowTip} />
            </div>
          )}
          {children}
        </div>
      </div>
    </Wrapper>
  )
}

export function PopoverHeader({className, ...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(classes.header, className)} {...props} />
}

export function PopoverTitle({className, ...props}: React.HTMLAttributes<HTMLHeadingElement>) {
  const {api} = usePopoverContext()
  return <h3 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function PopoverDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const {api} = usePopoverContext()
  return (
    <p {...api.getDescriptionProps()} className={cn(classes.description, className)} {...props} />
  )
}

export interface PopoverCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function PopoverClose({
  asChild = false,
  className,
  children,
  'aria-label': ariaLabel = 'Close popover',
  ...props
}: PopoverCloseProps) {
  const {api} = usePopoverContext()
  if (asChild) {
    return (
      <Slot {...api.getCloseTriggerProps()} {...props}>
        {children}
      </Slot>
    )
  }
  return (
    <button
      type="button"
      {...api.getCloseTriggerProps()}
      aria-label={ariaLabel}
      className={cn(classes.close, className)}
      {...props}
    >
      {children ?? <CloseIcon size={14} />}
    </button>
  )
}

export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Header: PopoverHeader,
  Title: PopoverTitle,
  Description: PopoverDescription,
  Close: PopoverClose,
}
