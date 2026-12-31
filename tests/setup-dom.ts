import {GlobalWindow} from 'happy-dom'
import * as React from 'react'
import type {Root} from 'react-dom/client'

const DOM_KEYS = [
  'window',
  'document',
  'navigator',
  'Element',
  'HTMLElement',
  'HTMLInputElement',
  'HTMLTextAreaElement',
  'HTMLButtonElement',
  'Node',
  'Event',
  'KeyboardEvent',
  'MouseEvent',
  'PointerEvent',
  'FocusEvent',
  'CustomEvent',
  'MutationObserver',
  'ResizeObserver',
  'ShadowRoot',
  'getComputedStyle',
  'requestAnimationFrame',
  'cancelAnimationFrame',
] as const

export interface DomTestHarness {
  render: (element: React.ReactNode) => Promise<HTMLElement>
  cleanup: () => Promise<void>
  teardown: () => void
}

export async function createDomTestHarness(): Promise<DomTestHarness> {
  const saved: Record<string, unknown> = {}
  ;(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true
  const happyWin = new GlobalWindow({url: 'https://superslate.dev/ui/'})
  for (const key of DOM_KEYS) {
    saved[key] = (globalThis as Record<string, unknown>)[key]
    const value = (happyWin as unknown as Record<string, unknown>)[key]
    if (value !== undefined) {
      ;(globalThis as Record<string, unknown>)[key] = value
    }
  }
  if (typeof globalThis.ResizeObserver === 'undefined') {
    ;(globalThis as Record<string, unknown>).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }

  const {createRoot} = await import('react-dom/client')
  let activeRoot: Root | null = null
  let activeContainer: HTMLElement | null = null

  return {
    async render(element: React.ReactNode): Promise<HTMLElement> {
      const container = document.createElement('div')
      document.body.appendChild(container)
      activeContainer = container
      const root = createRoot(container)
      activeRoot = root
      await React.act(async () => {
        root.render(element)
      })
      return container
    },
    async cleanup(): Promise<void> {
      if (activeRoot) {
        const r = activeRoot
        activeRoot = null
        await React.act(async () => {
          r.unmount()
        })
        await new Promise(resolve => setTimeout(resolve, 0))
      }
      if (activeContainer) {
        activeContainer.remove()
        activeContainer = null
      }
      document.body.innerHTML = ''
    },
    teardown(): void {
      happyWin.close()
      for (const key of DOM_KEYS) {
        if (saved[key] === undefined) {
          delete (globalThis as Record<string, unknown>)[key]
        } else {
          ;(globalThis as Record<string, unknown>)[key] = saved[key]
        }
      }
    },
  }
}
