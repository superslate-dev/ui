import * as React from 'react'

type LayerEntry = {
  id: number
  dismiss: () => void
}

const layerStack: LayerEntry[] = []
let nextLayerId = 0

const useIsomorphicLayoutEffect: typeof React.useLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect

export interface UseDismissableLayerOptions {
  open: boolean
  onDismiss: () => void
  containerRef: React.RefObject<HTMLElement | null>
  closeOnEscape?: boolean
  closeOnInteractOutside?: boolean
}

export function useDismissableLayer({
  open,
  onDismiss,
  containerRef,
  closeOnEscape = true,
  closeOnInteractOutside = true,
}: UseDismissableLayerOptions): void {
  const onDismissRef = React.useRef(onDismiss)
  useIsomorphicLayoutEffect(() => {
    onDismissRef.current = onDismiss
  })

  React.useEffect(() => {
    if (!open || typeof document === 'undefined') return
    const id = ++nextLayerId
    const entry: LayerEntry = {id, dismiss: () => onDismissRef.current()}
    layerStack.push(entry)

    const isTop = () => layerStack[layerStack.length - 1]?.id === id

    const onKeyDown = (event: KeyboardEvent) => {
      if (!closeOnEscape || event.key !== 'Escape' || !isTop()) return
      event.preventDefault()
      onDismissRef.current()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!closeOnInteractOutside || !isTop()) return
      const container = containerRef.current
      if (!container) return
      if (event.target instanceof Node && !container.contains(event.target)) {
        onDismissRef.current()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown, true)
      const idx = layerStack.findIndex(item => item.id === id)
      if (idx >= 0) layerStack.splice(idx, 1)
    }
  }, [open, containerRef, closeOnEscape, closeOnInteractOutside])
}

export interface HotkeyBinding {
  shortcut: string
  handler: (event: KeyboardEvent) => void
  allowInInput?: boolean
  preventDefault?: boolean
}

function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)
}

function matchesShortcut(event: KeyboardEvent, shortcut: string): boolean {
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map(p => p.trim())
    .filter(Boolean)
  if (parts.length === 0) return false

  const key = parts[parts.length - 1]!
  const mods = new Set(parts.slice(0, -1))
  const apple = isApplePlatform()

  const wantMeta = mods.has('meta') || mods.has('cmd') || (mods.has('$mod') && apple)
  const wantCtrl = mods.has('ctrl') || mods.has('control') || (mods.has('$mod') && !apple)
  const wantShift = mods.has('shift')
  const wantAlt = mods.has('alt') || mods.has('option')

  const modMatch = mods.has('$mod')
    ? (event.metaKey || event.ctrlKey) && event.shiftKey === wantShift && event.altKey === wantAlt
    : event.metaKey === wantMeta &&
      event.ctrlKey === wantCtrl &&
      event.shiftKey === wantShift &&
      event.altKey === wantAlt

  if (!modMatch) return false
  return event.key.toLowerCase() === key
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable
}

export function useHotkeys(bindings: readonly HotkeyBinding[], enabled = true): void {
  const bindingsRef = React.useRef(bindings)
  useIsomorphicLayoutEffect(() => {
    bindingsRef.current = bindings
  })

  React.useEffect(() => {
    if (!enabled || typeof document === 'undefined') return
    const onKeyDown = (event: KeyboardEvent) => {
      for (const binding of bindingsRef.current) {
        if (!binding.allowInInput && isEditableTarget(event.target)) continue
        if (matchesShortcut(event, binding.shortcut)) {
          if (binding.preventDefault !== false) event.preventDefault()
          binding.handler(event)
          return
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [enabled])
}

export function formatShortcut(
  shortcut: string,
  platform: 'apple' | 'other' = isApplePlatform() ? 'apple' : 'other',
): string[] {
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map(p => p.trim())
    .filter(Boolean)

  return parts.map(part => {
    if (part === '$mod') return platform === 'apple' ? '⌘' : 'Ctrl'
    if (part === 'meta' || part === 'cmd') return platform === 'apple' ? '⌘' : 'Meta'
    if (part === 'ctrl' || part === 'control') return platform === 'apple' ? '⌃' : 'Ctrl'
    if (part === 'shift') return platform === 'apple' ? '⇧' : 'Shift'
    if (part === 'alt' || part === 'option') return platform === 'apple' ? '⌥' : 'Alt'
    if (part === 'escape' || part === 'esc') return 'Esc'
    if (part === 'enter') return '↵'
    return part.length === 1 ? part.toUpperCase() : part[0]!.toUpperCase() + part.slice(1)
  })
}
