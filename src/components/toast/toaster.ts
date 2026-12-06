import * as zagToast from '@zag-js/toast'
import type * as React from 'react'

export type ToastStore = zagToast.Store<React.ReactNode>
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
