import {
  getAgentRegistry,
  type ObserveListener,
  type ObservedChange,
} from '../utils/agent-registry'

export interface ObserveOptions {
  within?: Element | (() => Element | null | undefined)
  keys?: string[]
}

export function observe(
  listener: (change: ObservedChange) => void,
  options: ObserveOptions = {},
): () => void {
  const store = getAgentRegistry()
  const keySet = options.keys ? new Set(options.keys) : null

  const wrapped: ObserveListener = (change, element) => {
    if (keySet && !keySet.has(change.key)) return
    if (options.within) {
      const container =
        typeof options.within === 'function' ? options.within() : options.within
      if (!container) return
      if (element && !container.contains(element)) return
    }
    listener(change)
  }

  store.listeners.add(wrapped)
  return () => {
    store.listeners.delete(wrapped)
  }
}
