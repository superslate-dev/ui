import * as React from 'react'
import * as popover from '@zag-js/popover'
import type {Placement} from '@zag-js/popover'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {CloseIcon} from '../../utils/icons'
import {Slot} from '../../utils/slot'
import classes from './popover.module.css'

type PopoverApi = ReturnType<typeof popover.connect>
export type PopoverPlacement = Placement

const PopoverContext = React.createContext<PopoverApi | null>(null)

function usePopoverApi(): PopoverApi {
  const ctx = React.useContext(PopoverContext)
  if (!ctx) throw new Error('Popover parts must be rendered inside Popover.Root')
  return ctx
}

export interface PopoverRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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
  const service = useMachine(popover.machine, {
    id: React.useId(),
    ...(isControlled ? {open} : {defaultOpen}),
    modal,
    portalled,
    positioning: {
      placement,
      offset: {mainAxis: offset},
    },
    onOpenChange: details => onOpenChange?.(details.open),
  })
  const api = popover.connect(service, normalizeProps)
  return <PopoverContext.Provider value={api}>{children}</PopoverContext.Provider>
}

export interface PopoverTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function PopoverTrigger({asChild = false, children, ...props}: PopoverTriggerProps) {
  const api = usePopoverApi()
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

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  hasArrow?: boolean
}

export function PopoverContent({
  hasArrow = false,
  className,
  children,
  ...props
}: PopoverContentProps) {
  const api = usePopoverApi()
  if (!api.open) return null
  const Wrapper = api.portalled ? Portal : React.Fragment

  return (
    <Wrapper>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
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
  const api = usePopoverApi()
  return <h3 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function PopoverDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const api = usePopoverApi()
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
  const api = usePopoverApi()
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
