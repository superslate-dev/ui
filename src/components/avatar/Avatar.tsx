import * as React from 'react'
import {cn} from '../../utils/cn'
import classes from './avatar.module.css'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarShape = 'circle' | 'rounded'
export type AvatarStatus = 'online' | 'busy' | 'away' | 'offline'

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string | null
  alt?: string
  name?: string
  fallback?: React.ReactNode
  size?: AvatarSize
  shape?: AvatarShape
  status?: AvatarStatus
}

function getInitials(name?: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return (parts[0] ?? '').slice(0, 2).toUpperCase()
  const first = parts[0]?.[0] ?? ''
  const last = parts[parts.length - 1]?.[0] ?? ''
  return `${first}${last}`.toUpperCase()
}

function hashHue(seed: string): number {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return hash % 360
}

export function Avatar({
  src,
  alt,
  name,
  fallback,
  size = 'md',
  shape = 'circle',
  status,
  className,
  style,
  ...props
}: AvatarProps) {
  const [imgError, setImgError] = React.useState(false)

  React.useEffect(() => {
    setImgError(false)
  }, [src])

  const showImage = Boolean(src && !imgError)
  const label = alt ?? name ?? 'Avatar'
  const hue = hashHue(name || alt || 'user')

  return (
    <span
      role="img"
      aria-label={label}
      data-ss-ui="avatar"
      data-size={size}
      data-shape={shape}
      className={cn(classes.root, classes[size], classes[shape], className)}
      style={
        !showImage && !fallback
          ? ({'--ss-avatar-hue': String(hue), ...style} as React.CSSProperties)
          : style
      }
      {...props}
    >
      {showImage ? (
        <img
          src={src!}
          alt={label}
          className={classes.image}
          onError={() => setImgError(true)}
        />
      ) : (
        <span className={classes.fallback} aria-hidden="true">
          {fallback ?? getInitials(name ?? alt)}
        </span>
      )}
      {status && (
        <span
          className={cn(classes.status, classes[`status_${status}`])}
          aria-label={status}
        />
      )}
    </span>
  )
}
