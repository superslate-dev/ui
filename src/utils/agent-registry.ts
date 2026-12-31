import * as React from 'react'

export type ChangeSource = 'user' | 'agent' | 'programmatic'

export interface ChangeDetails {
  source: ChangeSource
  cancel: () => void
}

export interface AgentOptionItem {
  value: string
  label: string
  disabled?: boolean
}

export interface AgentButtonTarget {
  label: string
  element?: HTMLElement | null
  disabled?: boolean
  press: () => void | Promise<void>
}

export interface AgentRevealSection {
  value: string
  label: string
  active: boolean
  open: () => void | Promise<void>
}

export interface AgentRevealConfig {
  isOpen: () => boolean
  open: () => void | Promise<void>
  close?: () => void | Promise<void>
  getSections?: () => AgentRevealSection[]
  preserve?: () => () => void | Promise<void>
}

export interface AgentControlMessage {
  text: string
  id?: string
  tone?: string
}

export interface AgentControlConfig {
  component: string
  elementRef?: React.RefObject<HTMLElement | null>
  getElement?: () => HTMLElement | null
  getElements?: () => Array<HTMLElement | null>
  getLabel?: () => string | undefined
  getState: () => Record<string, unknown>
  actions: Record<string, (...args: unknown[]) => unknown | Promise<unknown>>
  getItems?: () => AgentOptionItem[] | undefined
  getButtons?: () => AgentButtonTarget[] | undefined
  getText?: () => string[] | undefined
  getMessages?: () => AgentControlMessage[]
  isDisabled?: () => boolean
  isReadOnly?: () => boolean
  isSecret?: () => boolean
  isShown?: () => boolean
  reveals?: AgentRevealConfig
  closed?: boolean
  pageLevel?: boolean
}

export interface ObservedChange {
  ref: string
  component: string
  label?: string
  row?: string
  key: string
  value: unknown
  previous: unknown
  reason: string
  source: ChangeSource
  redacted?: boolean
}

export interface RegistryEntry {
  ref: string
  component: string
  configRef: React.MutableRefObject<AgentControlConfig>
  key?: string
  label?: string
  row?: string
  sections?: string[]
  shown: boolean
  seenState?: Record<string, unknown>
}

export interface OffPageSnapshot {
  ref: string
  component: string
  label?: string
  row?: string
  section?: string
  state: Record<string, unknown>
}

export type ObserveListener = (change: ObservedChange, element: HTMLElement | null) => void

export interface AgentRegistryStore {
  entries: Map<string, RegistryEntry>
  retired: Map<string, {at: number; refs: string[]}>
  offPage: Map<string, OffPageSnapshot>
  listeners: Set<ObserveListener>
  counter: number
  agentDepth: number
  programmaticDepth: number
  stepCanceled: boolean
  activeBridgeCount: number
}

const REGISTRY_SYMBOL = Symbol.for('@superslate/ui/agent-registry')
const RETIRED_LIMIT = 500

export function getAgentRegistry(): AgentRegistryStore {
  const g = globalThis as Record<symbol, AgentRegistryStore | undefined>
  let store = g[REGISTRY_SYMBOL]
  if (!store) {
    store = {
      entries: new Map(),
      retired: new Map(),
      offPage: new Map(),
      listeners: new Set(),
      counter: 0,
      agentDepth: 0,
      programmaticDepth: 0,
      stepCanceled: false,
      activeBridgeCount: 0,
    }
    g[REGISTRY_SYMBOL] = store
  }
  return store
}

export function resetAgentRegistryForTesting(): void {
  const store = getAgentRegistry()
  store.entries.clear()
  store.retired.clear()
  store.offPage.clear()
  store.listeners.clear()
  store.counter = 0
  store.agentDepth = 0
  store.programmaticDepth = 0
  store.stepCanceled = false
  store.activeBridgeCount = 0
}

export function getChangeSource(): ChangeSource {
  const store = getAgentRegistry()
  if (store.agentDepth > 0) return 'agent'
  if (store.programmaticDepth > 0) return 'programmatic'
  return 'user'
}

export async function runAsAgent<T>(fn: () => T | Promise<T>): Promise<{result: T; canceled: boolean}> {
  const store = getAgentRegistry()
  store.agentDepth += 1
  const prevCanceled = store.stepCanceled
  store.stepCanceled = false
  try {
    const result = await fn()
    return {result, canceled: store.stepCanceled}
  } finally {
    store.agentDepth = Math.max(0, store.agentDepth - 1)
    store.stepCanceled = prevCanceled
  }
}

export function runProgrammatic<T>(fn: () => T): T {
  const store = getAgentRegistry()
  store.programmaticDepth += 1
  try {
    return fn()
  } finally {
    store.programmaticDepth = Math.max(0, store.programmaticDepth - 1)
  }
}

export function createChangeDetails(): ChangeDetails & {isCanceled: () => boolean} {
  const store = getAgentRegistry()
  const source = getChangeSource()
  let canceled = false
  return {
    source,
    cancel: () => {
      canceled = true
      if (store.agentDepth > 0) {
        store.stepCanceled = true
      }
    },
    isCanceled: () => canceled,
  }
}

export function resolveEntryElement(entry: RegistryEntry): HTMLElement | null {
  const cfg = entry.configRef.current
  return cfg.getElement?.() ?? cfg.elementRef?.current ?? null
}

export function resolveEntryElements(entry: RegistryEntry): HTMLElement[] {
  const cfg = entry.configRef.current
  const unique = new Set<HTMLElement>()
  const primary = resolveEntryElement(entry)
  if (primary) unique.add(primary)
  const extra = cfg.getElements?.() ?? []
  for (const el of extra) {
    if (el) unique.add(el)
  }
  return [...unique]
}

function isSensitiveEl(el: HTMLElement | null): boolean {
  if (!el) return false
  if (el.closest('[data-agent-secret]')) return true
  if (el instanceof HTMLInputElement) {
    if (el.type === 'password') return true
    const ac = (el.getAttribute('autocomplete') ?? '').toLowerCase()
    if (
      ac === 'current-password' ||
      ac === 'new-password' ||
      ac === 'one-time-code' ||
      ac.startsWith('cc-')
    ) {
      return true
    }
  }
  return false
}

export function emitObservedChange(
  refId: string | null,
  key: string,
  value: unknown,
  previous: unknown,
  reason = 'change',
): void {
  const store = getAgentRegistry()
  if (store.listeners.size === 0 || !refId) return
  const entry = store.entries.get(refId)
  if (!entry) return
  const el = resolveEntryElement(entry)
  const secret = Boolean(entry.configRef.current.isSecret?.() || isSensitiveEl(el))
  const change: ObservedChange = {
    ref: entry.ref,
    component: entry.component,
    label: entry.label,
    row: entry.row,
    key,
    value: secret ? '[redacted]' : value,
    previous: secret ? '[redacted]' : previous,
    reason,
    source: getChangeSource(),
    ...(secret ? {redacted: true} : {}),
  }
  for (const listener of store.listeners) {
    listener(change, el)
  }
}

function allocateRef(store: AgentRegistryStore, key?: string): string {
  if (key) {
    const bucket = store.retired.get(key)
    if (bucket && bucket.refs.length > 0) {
      const reused = bucket.refs.shift()!
      if (bucket.refs.length === 0) store.retired.delete(key)
      store.offPage.delete(reused)
      return reused
    }
  }
  store.counter += 1
  return `c${store.counter}`
}

function retireEntry(store: AgentRegistryStore, entry: RegistryEntry): void {
  if (entry.key) {
    const existing = store.retired.get(entry.key)
    if (existing && existing.at === store.counter) {
      existing.refs.push(entry.ref)
    } else {
      store.retired.set(entry.key, {at: store.counter, refs: [entry.ref]})
    }
    if (store.retired.size > RETIRED_LIMIT) {
      const oldestKey = store.retired.keys().next().value
      if (oldestKey) store.retired.delete(oldestKey)
    }
  }

  const el = resolveEntryElement(entry)
  const secret = Boolean(entry.configRef.current.isSecret?.() || isSensitiveEl(el))
  if (entry.shown && !secret && entry.seenState && !entry.configRef.current.getMessages) {
    store.offPage.set(entry.ref, {
      ref: entry.ref,
      component: entry.component,
      label: entry.label,
      row: entry.row,
      section: entry.sections?.join(' > '),
      state: entry.seenState,
    })
  }
}

export interface AgentControlHandle {
  readonly ref: string
  emit: (key: string, value: unknown, previous: unknown, reason?: string) => void
}

export const useIsomorphicLayoutEffect: typeof React.useLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect

export function useAgentControl(config: AgentControlConfig): AgentControlHandle {
  const configRef = React.useRef(config)
  useIsomorphicLayoutEffect(() => {
    configRef.current = config
  })
  const refIdRef = React.useRef<string>('')

  React.useEffect(() => {
    const store = getAgentRegistry()
    const initialLabel = configRef.current.getLabel?.()
    const key = initialLabel ? `${configRef.current.component}|${initialLabel}` : undefined
    const ref = allocateRef(store, key)
    refIdRef.current = ref
    const entry: RegistryEntry = {
      ref,
      component: configRef.current.component,
      configRef,
      key,
      label: initialLabel,
      shown: false,
    }
    store.entries.set(ref, entry)

    return () => {
      store.entries.delete(ref)
      retireEntry(store, entry)
    }
  }, [config.component])

  return React.useMemo<AgentControlHandle>(
    () => ({
      get ref() {
        return refIdRef.current
      },
      emit(key, value, previous, reason) {
        emitObservedChange(refIdRef.current || null, key, value, previous, reason)
      },
    }),
    [],
  )
}

export function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return value => {
    for (const ref of refs) {
      if (!ref) continue
      if (typeof ref === 'function') {
        ref(value)
      } else {
        ;(ref as React.MutableRefObject<T | null>).current = value
      }
    }
  }
}

const TriggerOwnerContext = React.createContext(false)

export function AgentTriggerOwner({children}: {children: React.ReactNode}) {
  return React.createElement(TriggerOwnerContext.Provider, {value: true}, children)
}

export function useIsOwnedTrigger(): boolean {
  return React.useContext(TriggerOwnerContext)
}

export function setNativeInputValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  nextValue: string,
): void {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
  if (setter) {
    setter.call(el, nextValue)
  } else {
    el.value = nextValue
  }
  el.dispatchEvent(new Event('input', {bubbles: true}))
  el.dispatchEvent(new Event('change', {bubbles: true}))
}

export function collectButtonsIn(container: HTMLElement | null): AgentButtonTarget[] {
  if (!container) return []
  const buttons: AgentButtonTarget[] = []
  const nodes = container.querySelectorAll<HTMLElement>(
    'button, [role="button"], [role="menuitem"]',
  )
  for (const el of Array.from(nodes)) {
    if (el.closest('[data-agent-hidden]')) continue
    const label =
      el.getAttribute('aria-label')?.trim() ||
      (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!label) continue
    const disabled =
      (el as HTMLButtonElement).disabled === true ||
      el.getAttribute('aria-disabled') === 'true' ||
      el.hasAttribute('data-disabled')
    buttons.push({
      label,
      element: el,
      disabled,
      press: () => {
        el.click()
      },
    })
  }
  return buttons
}

export function collectTextLines(container: HTMLElement | null): string[] {
  if (!container) return []
  if (container.closest('[data-agent-secret]')) return ['[redacted]']
  const copy = container.cloneNode(true) as HTMLElement
  for (const el of Array.from(copy.querySelectorAll('[data-agent-hidden], [aria-hidden="true"]'))) el.remove()
  for (const el of Array.from(copy.querySelectorAll('[data-agent-secret]'))) el.textContent = '[redacted]'
  return Array.from(copy.childNodes)
    .map(node => (node.textContent ?? '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

export function collectHeadingAndText(container: HTMLElement | null): {
  title?: string
  text: string[]
} {
  if (!container) return {text: []}
  const titleEl = container.querySelector('h1, h2, h3, h4, [data-part="title"]')
  const title = titleEl?.textContent?.replace(/\s+/g, ' ').trim() || undefined
  const text: string[] = []
  if (title) text.push(title)
  const descEl = container.querySelector('[data-part="description"], p')
  const desc = descEl?.textContent?.replace(/\s+/g, ' ').trim()
  if (desc && desc !== title) text.push(desc)
  return {title, text}
}
