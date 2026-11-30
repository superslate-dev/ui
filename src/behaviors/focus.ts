import * as React from 'react'

export type RovingOrientation = 'horizontal' | 'vertical' | 'both'
export type SpatialDirection = 'up' | 'down' | 'left' | 'right'

export interface SpatialRect {
  left: number
  top: number
  width: number
  height: number
  disabled?: boolean
}

export function spatialMove(
  rects: readonly SpatialRect[],
  currentIndex: number,
  direction: SpatialDirection,
): number {
  const origin = rects[currentIndex]
  if (!origin) return currentIndex
  const ox = origin.left + origin.width / 2
  const oy = origin.top + origin.height / 2

  let bestIdx = currentIndex
  let bestDist = Number.POSITIVE_INFINITY

  for (let i = 0; i < rects.length; i += 1) {
    if (i === currentIndex) continue
    const candidate = rects[i]!
    if (candidate.disabled) continue
    const cx = candidate.left + candidate.width / 2
    const cy = candidate.top + candidate.height / 2
    const dx = cx - ox
    const dy = cy - oy

    let primary = 0
    let orthogonal = 0
    if (direction === 'right') {
      if (dx <= 1) continue
      primary = dx
      orthogonal = Math.abs(dy)
    } else if (direction === 'left') {
      if (dx >= -1) continue
      primary = -dx
      orthogonal = Math.abs(dy)
    } else if (direction === 'down') {
      if (dy <= 1) continue
      primary = dy
      orthogonal = Math.abs(dx)
    } else {
      if (dy >= -1) continue
      primary = -dy
      orthogonal = Math.abs(dx)
    }

    const score = primary + orthogonal * 2.5
    if (score < bestDist) {
      bestDist = score
      bestIdx = i
    }
  }

  return bestIdx
}

export interface UseRovingFocusOptions {
  count: number
  activeIndex?: number
  defaultActiveIndex?: number
  onActiveIndexChange?: (index: number) => void
  orientation?: RovingOrientation
  loop?: boolean
  isItemDisabled?: (index: number) => boolean
}

function isRtlElement(el: Element | null): boolean {
  if (!el || typeof window === 'undefined') return false
  if (el.closest('[dir="rtl"]')) return true
  if (el.closest('[dir="ltr"]')) return false
  return document.documentElement.dir === 'rtl'
}

export function useRovingFocus({
  count,
  activeIndex: controlledIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  orientation = 'horizontal',
  loop = true,
  isItemDisabled,
}: UseRovingFocusOptions) {
  const [uncontrolledIndex, setUncontrolledIndex] = React.useState(defaultActiveIndex)
  const itemRefs = React.useRef<Array<HTMLElement | null>>([])
  const activeIndex = controlledIndex ?? uncontrolledIndex

  const setActive = React.useCallback(
    (next: number, focus = false) => {
      if (controlledIndex === undefined) setUncontrolledIndex(next)
      onActiveIndexChange?.(next)
      if (focus) {
        itemRefs.current[next]?.focus()
      }
    },
    [controlledIndex, onActiveIndexChange],
  )

  const findEnabled = React.useCallback(
    (start: number, step: 1 | -1): number => {
      if (count <= 0) return -1
      let curr = start
      for (let attempts = 0; attempts < count; attempts += 1) {
        if (curr < 0) {
          if (!loop) return activeIndex
          curr = count - 1
        } else if (curr >= count) {
          if (!loop) return activeIndex
          curr = 0
        }
        if (!isItemDisabled?.(curr)) return curr
        curr += step
      }
      return activeIndex
    },
    [count, loop, activeIndex, isItemDisabled],
  )

  const getItemProps = React.useCallback(
    (index: number) => ({
      ref: (el: HTMLElement | null) => {
        itemRefs.current[index] = el
      },
      tabIndex: index === activeIndex ? 0 : -1,
      onFocus: () => {
        if (index !== activeIndex && !isItemDisabled?.(index)) {
          setActive(index, false)
        }
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        const rtl = isRtlElement(event.currentTarget)
        const nextHoriz = rtl ? 'ArrowLeft' : 'ArrowRight'
        const prevHoriz = rtl ? 'ArrowRight' : 'ArrowLeft'

        let target: number | null = null
        if (
          (orientation === 'horizontal' || orientation === 'both') &&
          event.key === nextHoriz
        ) {
          target = findEnabled(index + 1, 1)
        } else if (
          (orientation === 'horizontal' || orientation === 'both') &&
          event.key === prevHoriz
        ) {
          target = findEnabled(index - 1, -1)
        } else if (
          (orientation === 'vertical' || orientation === 'both') &&
          event.key === 'ArrowDown'
        ) {
          target = findEnabled(index + 1, 1)
        } else if (
          (orientation === 'vertical' || orientation === 'both') &&
          event.key === 'ArrowUp'
        ) {
          target = findEnabled(index - 1, -1)
        } else if (event.key === 'Home') {
          target = findEnabled(0, 1)
        } else if (event.key === 'End') {
          target = findEnabled(count - 1, -1)
        }

        if (target !== null && target >= 0) {
          event.preventDefault()
          setActive(target, true)
        }
      },
    }),
    [activeIndex, count, findEnabled, isItemDisabled, orientation, setActive],
  )

  return {
    activeIndex,
    setActiveIndex: (idx: number, focus = false) => setActive(idx, focus),
    getItemProps,
  }
}

export function useFocusRecovery(
  containerRef: React.RefObject<HTMLElement | null>,
  fallbackRef: React.RefObject<HTMLElement | null>,
): void {
  React.useEffect(() => {
    const container = containerRef.current
    if (!container || typeof MutationObserver === 'undefined') return
    let lastFocused: HTMLElement | null = null

    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement && container.contains(event.target)) {
        lastFocused = event.target
      }
    }

    const observer = new MutationObserver(() => {
      if (lastFocused && !lastFocused.isConnected) {
        lastFocused = null
        fallbackRef.current?.focus()
      }
    })

    container.addEventListener('focusin', onFocusIn)
    observer.observe(container, {childList: true, subtree: true})
    return () => {
      container.removeEventListener('focusin', onFocusIn)
      observer.disconnect()
    }
  }, [containerRef, fallbackRef])
}
