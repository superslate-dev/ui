import * as React from 'react'
import * as tooltip from '@zag-js/tooltip'
import type {Placement} from '@zag-js/tooltip'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {Slot} from '../../utils/slot'
import classes from './tooltip.module.css'

type TooltipApi = ReturnType<typeof tooltip.connect>
export type TooltipPlacement = Placement

interface TooltipInternalContext {
  api: TooltipApi
  contentRef: React.MutableRefObject<HTMLElement | null>
}

const TooltipContext = React.createContext<TooltipInternalContext | null>(null)

function useTooltipContext(): TooltipInternalContext {
  const ctx = React.useContext(TooltipContext)
  if (!ctx) throw new Error('Tooltip parts must be rendered inside Tooltip.Root')
  return ctx
}

export interface TooltipRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails) => void
  disabled?: boolean
  openDelay?: number
  closeDelay?: number
  placement?: TooltipPlacement
  interactive?: boolean
  offset?: number
}

export function TooltipRoot({
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  openDelay = 300,
  closeDelay = 120,
  placement = 'top',
  interactive = false,
  offset = 8,
}: TooltipRootProps) {
  const isControlled = open !== undefined
  const contentRef = React.useRef<HTMLElement | null>(null)
  const apiRef = React.useRef<TooltipApi | null>(null)

  useAgentControl({
    component: 'tooltip',
    elementRef: contentRef,
    isShown: () => Boolean(apiRef.current?.open),
    getState: () => ({open: Boolean(apiRef.current?.open)}),
    getText: () => {
      const txt = contentRef.current?.textContent?.replace(/\s+/g, ' ').trim()
      return txt ? [txt] : undefined
    },
    actions: {
      close: () => {
        apiRef.current?.setOpen(false)
        return true
      },
    },
  })

  const service = useMachine(tooltip.machine, {
    id: React.useId(),
    ...(isControlled ? {open} : {defaultOpen}),
    disabled,
    openDelay,
    closeDelay,
    interactive,
    positioning: {
      placement,
      offset: {mainAxis: offset},
    },
    onOpenChange: details => onOpenChange?.(details.open, createChangeDetails()),
  })
  const api = tooltip.connect(service, normalizeProps)
  apiRef.current = api
  const ctx = React.useMemo(() => ({api, contentRef}), [api])
  return <TooltipContext.Provider value={ctx}>{children}</TooltipContext.Provider>
}

export interface TooltipTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function TooltipTrigger({asChild = false, children, ...props}: TooltipTriggerProps) {
  const {api} = useTooltipContext()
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

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  hasArrow?: boolean
}

export function TooltipContent({
  hasArrow = true,
  className,
  children,
  ...props
}: TooltipContentProps) {
  const {api, contentRef} = useTooltipContext()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getPositionerProps()} className={classes.positioner}>
        <div
          ref={contentRef as React.RefObject<HTMLDivElement | null>}
          {...api.getContentProps()}
          data-ss-ui="tooltip"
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
    </Portal>
  )
}

export const Tooltip = {
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
}
