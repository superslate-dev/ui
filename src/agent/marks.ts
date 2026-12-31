export const AGENT_CONFIRM_ATTR = 'data-agent-confirm'
export const AGENT_HIDDEN_ATTR = 'data-agent-hidden'
export const AGENT_SECRET_ATTR = 'data-agent-secret'

const UNREAD_SELECTOR = 'input, select, textarea, [hidden]'
const NAMED_BY_CONTENT_ROLES = new Set([
  'button',
  'link',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'tab',
  'checkbox',
  'switch',
  'radio',
  'treeitem',
])
const SECTION_ROLES = new Set(['dialog', 'alertdialog', 'tabpanel', 'region', 'navigation', 'form'])
const GENERIC_LABELS = new Set(['•••', '...', 'more', 'actions', 'menu', 'options', 'open', 'edit'])

function closestAcross(el: Element | null, selector: string): Element | null {
  let curr: Node | null = el
  while (curr) {
    if (curr instanceof Element) {
      const found = curr.closest(selector)
      if (found) return found
      const root = curr.getRootNode()
      if (typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot) {
        curr = root.host
        continue
      }
      break
    }
    curr = curr.parentNode
  }
  return null
}

export function confirmOf(elements: Array<Element | null | undefined>): string | undefined {
  const texts = new Set<string>()
  for (const el of elements) {
    if (!el) continue
    const marked = closestAcross(el, `[${AGENT_CONFIRM_ATTR}]`)
    if (!marked) continue
    const raw = marked.getAttribute(AGENT_CONFIRM_ATTR)
    const trimmed = (raw ?? '').trim().slice(0, 200)
    texts.add(trimmed || 'This action requires human confirmation.')
  }
  return texts.size > 0 ? [...texts].join('; ') : undefined
}

export function isHiddenFromAgent(elements: Array<Element | null | undefined>): boolean {
  for (const el of elements) {
    if (!el) continue
    if (closestAcross(el, `[${AGENT_HIDDEN_ATTR}]`)) return true
    if (el.getAttribute('aria-hidden') === 'true') return true
    if (el instanceof HTMLInputElement && el.type === 'hidden') return true
  }
  return false
}

export function isSecretElement(elements: Array<Element | null | undefined>): boolean {
  for (const el of elements) {
    if (!el) continue
    if (closestAcross(el, `[${AGENT_SECRET_ATTR}]`)) return true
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
  }
  return false
}

export function textOf(el: Element, skip: Element[] = []): string {
  const skipSet = new Set(skip)
  let out = ''
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        out += child.textContent ?? ''
      } else if (child instanceof Element) {
        if (skipSet.has(child)) continue
        if (child.matches(UNREAD_SELECTOR)) continue
        if (child.hasAttribute(AGENT_HIDDEN_ATTR)) continue
        if (child.getAttribute('aria-hidden') === 'true') continue
        const before = out
        out = ''
        walk(child)
        const piece = out.trim()
        out = piece ? `${before} ${piece} ` : before
      }
    }
  }
  walk(el)
  return out.replace(/\s+/g, ' ').trim()
}

function getElementsByIds(el: Element, attrValue: string | null): Element[] {
  if (!attrValue) return []
  const root = el.getRootNode() as Document | ShadowRoot
  if (typeof root?.getElementById !== 'function') return []
  const result: Element[] = []
  for (const id of attrValue.split(/\s+/)) {
    if (!id) continue
    const found = root.getElementById(id)
    if (found) result.push(found)
  }
  return result
}

function labelElementsFor(el: Element): Element[] {
  const labels: Element[] = []
  const id = el.getAttribute('id')
  const root = el.getRootNode() as Document | ShadowRoot
  if (id && typeof root?.querySelectorAll === 'function') {
    const escaped = id.replace(/["\\]/g, '\\$&')
    for (const found of Array.from(root.querySelectorAll(`label[for="${escaped}"]`))) {
      labels.push(found)
    }
  }
  const wrappingLabel = el.closest('label')
  if (wrappingLabel && !labels.includes(wrappingLabel)) {
    labels.push(wrappingLabel)
  }
  return labels
}

function roleOf(el: Element): string {
  const explicit = el.getAttribute('role')
  if (explicit) return explicit
  const tag = el.tagName.toLowerCase()
  if (tag === 'button') return 'button'
  if (tag === 'a' && el.hasAttribute('href')) return 'link'
  if (tag === 'input') {
    const type = (el.getAttribute('type') ?? 'text').toLowerCase()
    if (type === 'checkbox') return 'checkbox'
    if (type === 'radio') return 'radio'
    return 'textbox'
  }
  if (tag === 'textarea') return 'textbox'
  if (tag === 'select') return 'combobox'
  return ''
}

export function accessibleNameOf(el: Element | null | undefined): string | undefined {
  if (!el) return undefined

  const labelledBy = getElementsByIds(el, el.getAttribute('aria-labelledby')).filter(
    node => !closestAcross(node, `[${AGENT_HIDDEN_ATTR}]`),
  )
  if (labelledBy.length > 0) {
    const text = labelledBy.map(node => textOf(node)).filter(Boolean).join(' ').trim()
    if (text) return text
  }

  const ariaLabel = el.getAttribute('aria-label')?.trim()
  if (ariaLabel) return ariaLabel

  const labels = labelElementsFor(el).filter(node => !closestAcross(node, `[${AGENT_HIDDEN_ATTR}]`))
  if (labels.length > 0) {
    const text = labels.map(node => textOf(node, [el])).filter(Boolean).join(' ').trim()
    if (text) return text
  }

  const field = el.closest('[data-ss-ui="field"]')
  if (field) {
    const fieldLabel = field.querySelector('label')
    if (fieldLabel && !closestAcross(fieldLabel, `[${AGENT_HIDDEN_ATTR}]`)) {
      const text = textOf(fieldLabel, [el]).replace(/\s*\*$/, '').trim()
      if (text) return text
    }
  }

  const role = roleOf(el)
  if (NAMED_BY_CONTENT_ROLES.has(role) || el.tagName.toLowerCase() === 'label') {
    const own = textOf(el)
    if (own) return own
  }

  const placeholder = el.getAttribute('placeholder')?.trim()
  if (placeholder) return placeholder

  const title = el.getAttribute('title')?.trim()
  if (title) return title

  return undefined
}

export function fieldErrorOf(el: Element | null | undefined): string | undefined {
  if (!el) return undefined
  const field = el.closest('[data-ss-ui="field"]')
  const errorEl = field?.querySelector('[data-ss-ui="field-error"]')
  const message =
    errorEl && !closestAcross(errorEl, `[${AGENT_HIDDEN_ATTR}]`) ? textOf(errorEl) : ''
  if (message) return message

  const invalidEl = el.matches('[aria-invalid="true"]') ? el : el.querySelector('[aria-invalid="true"]')
  if (invalidEl) {
    const described = getElementsByIds(
      invalidEl,
      invalidEl.getAttribute('aria-errormessage') ?? invalidEl.getAttribute('aria-describedby'),
    ).filter(node => !closestAcross(node, `[${AGENT_HIDDEN_ATTR}]`))
    return described.map(node => textOf(node)).filter(Boolean).join(' ') || 'Invalid value'
  }
  return field?.hasAttribute('data-invalid') ? 'Invalid value' : undefined
}

export function rowTextOf(el: Element | null | undefined, ownLabel?: string): string | undefined {
  if (!el) return undefined
  const explicitRow = el.closest('[data-agent-row], tr, [role="row"], li')
  if (explicitRow && explicitRow !== el) {
    const text = textOf(explicitRow, [el])
    if (text && text.length <= 160) return text
  }

  const normalizedLabel = ownLabel ? ownLabel.toLowerCase().trim() : ''
  if (!ownLabel || GENERIC_LABELS.has(normalizedLabel) || ownLabel.length <= 4) {
    let parent = el.parentElement
    let depth = 0
    while (parent && depth < 3) {
      const text = textOf(parent, [el])
      if (text && text.length >= 2 && text.length <= 120) {
        return text
      }
      parent = parent.parentElement
      depth += 1
    }
  }
  return undefined
}

export function sectionsOf(el: Element | null | undefined): string[] {
  if (!el) return []
  const sections: string[] = []
  const seen = new Set<string>()
  let curr = el.parentElement
  while (curr && curr !== document.body && curr !== document.documentElement) {
    if (curr.hasAttribute(AGENT_HIDDEN_ATTR)) {
      curr = curr.parentElement
      continue
    }
    const role = curr.getAttribute('role') ?? ''
    const tag = curr.tagName.toLowerCase()
    let name: string | undefined

    if (curr.hasAttribute('data-agent-section')) {
      name = curr.getAttribute('data-agent-section')?.trim() || undefined
    } else if (tag === 'fieldset') {
      const legend = curr.querySelector(':scope > legend')
      if (legend) name = textOf(legend)
    } else if (SECTION_ROLES.has(role) || tag === 'section' || curr.getAttribute('data-ss-ui') === 'card') {
      const aria = curr.getAttribute('aria-label')?.trim()
      if (aria) {
        name = aria
      } else {
        const labelled = getElementsByIds(curr, curr.getAttribute('aria-labelledby'))
        if (labelled.length > 0) {
          name = labelled.map(n => textOf(n)).filter(Boolean).join(' ').trim()
        } else if (curr.getAttribute('data-ss-ui') === 'card') {
          const heading = curr.querySelector('h1, h2, h3, h4, [data-ss-ui="card-title"]')
          if (heading) name = textOf(heading)
        }
      }
    }

    if (name && !seen.has(name)) {
      seen.add(name)
      sections.unshift(name)
    }
    curr = curr.parentElement
  }
  return sections
}

export function normalizeText(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function matchesWords(haystack: string | undefined, query: string): boolean {
  if (!haystack) return false
  const h = normalizeText(haystack)
  const q = normalizeText(query)
  if (!q) return false
  if (h === q) return true
  const qWords = q.split(' ').filter(Boolean)
  const hWords = h.split(' ').filter(Boolean)
  return qWords.every(qw => hWords.some(hw => hw === qw || hw.startsWith(qw)))
}

export function compareDocumentOrder(a: Element | null, b: Element | null): number {
  if (a === b) return 0
  if (!a) return 1
  if (!b) return -1
  const pos = a.compareDocumentPosition(b)
  if (pos & 4) return -1
  if (pos & 2) return 1
  return 0
}
