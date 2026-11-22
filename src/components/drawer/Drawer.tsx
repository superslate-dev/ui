import * as React from 'react'
import * as dialog from '@zag-js/dialog'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {cn} from '../../utils/cn'
import {CloseIcon} from '../../utils/icons'
import {Slot} from '../../utils/slot'
import classes from './drawer.module.css'

type DialogApi = ReturnType<typeof dialog.connect>
export type DrawerSide = 'left' | 'right' | 'bottom'
export type DrawerSize = 'sm' | 'md' | 'lg'

const DrawerContext = React.createContext<DialogApi | null>(null)

function useDrawerApi(): DialogApi {
  const ctx = React.useContext(DrawerContext)
  if (!ctx) throw new Error('Drawer parts must be rendered inside Drawer.Root')
  return ctx
}

export interface DrawerRootProps {
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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
  const service = useMachine(dialog.machine, {
    id: React.useId(),
    role: 'dialog',
    ...(isControlled ? {open} : {defaultOpen}),
    closeOnInteractOutside,
    closeOnEscape,
    preventScroll,
    onOpenChange: details => onOpenChange?.(details.open),
  })
  const api = dialog.connect(service, normalizeProps)
  return <DrawerContext.Provider value={api}>{children}</DrawerContext.Provider>
}

export interface DrawerTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export function DrawerTrigger({asChild = false, children, ...props}: DrawerTriggerProps) {
  const api = useDrawerApi()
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
  const api = useDrawerApi()
  if (!api.open) return null

  return (
    <Portal>
      <div {...api.getBackdropProps()} className={classes.backdrop} />
      <div {...api.getPositionerProps()} className={cn(classes.positioner, classes[`pos_${side}`])}>
        <div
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
  const api = useDrawerApi()
  return <h2 {...api.getTitleProps()} className={cn(classes.title, className)} {...props} />
}

export function DrawerDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const api = useDrawerApi()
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
  const api = useDrawerApi()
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
