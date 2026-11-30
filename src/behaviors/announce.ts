export type AnnouncePriority = 'polite' | 'assertive'

const LIVE_REGION_ATTR = 'data-ss-live-region'
let lastAnnounced: string[] = []

function getLiveRegion(priority: AnnouncePriority): HTMLElement | null {
  if (typeof document === 'undefined' || !document.body) return null
  const selector = `[${LIVE_REGION_ATTR}="${priority}"]`
  let region = document.body.querySelector<HTMLElement>(selector)
  if (!region) {
    region = document.createElement('div')
    region.setAttribute(LIVE_REGION_ATTR, priority)
    region.setAttribute('role', priority === 'assertive' ? 'alert' : 'status')
    region.setAttribute('aria-live', priority)
    region.setAttribute('aria-atomic', 'true')
    region.setAttribute('data-agent-hidden', 'true')
    Object.assign(region.style, {
      position: 'fixed',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: '0',
    })
    document.body.appendChild(region)
  }
  return region
}

export function announce(message: string, priority: AnnouncePriority = 'polite'): void {
  const trimmed = message.trim()
  if (!trimmed) return
  lastAnnounced.push(trimmed)
  if (lastAnnounced.length > 50) lastAnnounced = lastAnnounced.slice(-50)
  const region = getLiveRegion(priority)
  if (!region) return
  region.textContent = ''
  region.textContent = trimmed
}

export function getRecentAnnouncements(): readonly string[] {
  return lastAnnounced
}

export function clearAnnouncements(): void {
  lastAnnounced = []
}
