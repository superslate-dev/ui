import * as React from 'react'
import * as zagToast from '@zag-js/toast'
import {Portal, normalizeProps, useMachine} from '@zag-js/react'
import {collectButtonsIn, useAgentControl} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from '../../utils/icons'
import classes from './toast.module.css'

export type ToastPlacement = zagToast.Placement
export type ToastType = zagToast.Type
export type ToastStore = zagToast.Store<React.ReactNode>
export type ToastOptions = zagToast.Options<React.ReactNode>
export type ToasterOptions = zagToast.StoreProps

export function createToaster(options: ToasterOptions = {}): ToastStore {
  return zagToast.createStore<React.ReactNode>({
    placement: 'bottom-end',
    gap: 10,
    overlap: false,
    max: 5,
    ...options,
  })
}

export const toaster = createToaster()

const TYPE_ICONS: Record<string, React.ComponentType<{size?: number}>> = {
  success: CheckCircleIcon,
  error: AlertCircleIcon,
  warning: AlertTriangleIcon,
  info: InfoIcon,
}

function ToastItem({
  toastProps,
  parent,
  index,
}: {
  toastProps: zagToast.Props<React.ReactNode>
  parent: zagToast.GroupService
  index: number
}) {
  const service = useMachine(zagToast.machine, {
    ...toastProps,
    parent,
    index,
  })
  const api = zagToast.connect(service, normalizeProps)
  const Icon = TYPE_ICONS[api.type]

  return (
    <div
      {...api.getRootProps()}
      data-ss-ui="toast"
      data-variant={api.type}
      className={cn(classes.toast, classes[`type_${api.type}`])}
    >
      <span {...api.getGhostBeforeProps()} />
      {api.type === 'loading' ? (
        <span className={classes.spinner} aria-hidden="true" />
      ) : (
        Icon && (
          <span className={classes.icon} aria-hidden="true">
            <Icon size={16} />
          </span>
        )
      )}
      <div className={classes.body}>
        {api.title && (
          <div {...api.getTitleProps()} className={classes.title}>
            {api.title}
          </div>
        )}
        {api.description && (
          <div {...api.getDescriptionProps()} className={classes.description}>
            {api.description}
          </div>
        )}
      </div>
      {toastProps.action && (
        <button {...api.getActionTriggerProps()} type="button" className={classes.action}>
          {toastProps.action.label}
        </button>
      )}
      {api.closable !== false && (
        <button
          {...api.getCloseTriggerProps()}
          type="button"
          aria-label="Dismiss notification"
          className={classes.close}
        >
          <CloseIcon size={14} />
        </button>
      )}
      <span {...api.getGhostAfterProps()} />
    </div>
  )
}

export interface ToasterProps {
  store?: ToastStore
  label?: string
  className?: string
}

export function Toaster({store = toaster, label = 'Notifications', className}: ToasterProps) {
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  const service = useMachine(zagToast.group.machine, {
    id: React.useId(),
    store,
  })
  const api = zagToast.group.connect(service, normalizeProps)
  const items = api.getToasts()

  useAgentControl({
    component: 'toast',
    elementRef: groupRef,
    getLabel: () => label,
    isShown: () => items.length > 0,
    getState: () => ({
      count: items.length,
    }),
    getText: () =>
      items
        .map(item =>
          [typeof item.title === 'string' ? item.title : '', typeof item.description === 'string' ? item.description : '']
            .filter(Boolean)
            .join(': '),
        )
        .filter(Boolean),
    getButtons: () => collectButtonsIn(groupRef.current),
    actions: {
      dismiss: () => {
        store.dismiss()
        return true
      },
    },
  })

  return (
    <Portal>
      <div
        ref={groupRef}
        {...api.getGroupProps({label})}
        data-ss-ui="toaster"
        className={cn(classes.group, className)}
      >
        {items.map((item, index) => (
          <ToastItem key={item.id} toastProps={item} parent={service} index={index} />
        ))}
      </div>
    </Portal>
  )
}
