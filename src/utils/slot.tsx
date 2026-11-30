import * as React from 'react'
import {mergeRefs} from './agent-registry'
import {cn} from './cn'

type AnyProps = Record<string, unknown>

function composeEventHandlers(
  first: unknown,
  second: unknown,
): ((...args: unknown[]) => void) | undefined {
  if (typeof first !== 'function' && typeof second !== 'function') return undefined
  return (...args: unknown[]) => {
    if (typeof first === 'function') (first as (...a: unknown[]) => void)(...args)
    if (typeof second === 'function') (second as (...a: unknown[]) => void)(...args)
  }
}

export function mergeElementProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = {...slotProps, ...childProps}
  for (const key of Object.keys(slotProps)) {
    const a = slotProps[key]
    const b = childProps[key]
    if (key === 'className') {
      merged.className = cn(a as string | undefined, b as string | undefined)
    } else if (key === 'style') {
      merged.style = {
        ...(typeof a === 'object' && a !== null ? (a as React.CSSProperties) : {}),
        ...(typeof b === 'object' && b !== null ? (b as React.CSSProperties) : {}),
      }
    } else if (key === 'ref' && a && b) {
      merged.ref = mergeRefs(a as React.Ref<unknown>, b as React.Ref<unknown>)
    } else if (/^on[A-Z]/.test(key) && typeof a === 'function' && typeof b === 'function') {
      merged[key] = composeEventHandlers(b, a)
    }
  }
  return merged
}

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  ref?: React.Ref<HTMLElement>
  children: React.ReactNode
}

export function Slot({children, ...slotProps}: SlotProps) {
  if (!React.isValidElement<AnyProps>(children)) {
    return null
  }
  const merged = mergeElementProps(slotProps as AnyProps, children.props)
  return React.cloneElement(children, merged)
}
