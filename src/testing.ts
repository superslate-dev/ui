import type {AgentBridge, AgentComponent} from './agent/bridge'
import {accessibleNameOf} from './agent/marks'
import {resetAgentRegistryForTesting} from './utils/agent-registry'

export type AriaPattern =
  | 'tabs'
  | 'dialog'
  | 'alertdialog'
  | 'accordion'
  | 'menu'
  | 'listbox'
  | 'combobox'
  | 'checkbox'
  | 'switch'
  | 'radio-group'
  | 'slider'
  | 'disclosure'
  | 'progress'
  | 'command'

export interface AssertAgentReadyOptions {
  requiredLabels?: string[]
  forbiddenLabels?: string[]
  confirmLabels?: string[]
  requireNames?: boolean
}

function findOrSelf(root: Element, selector: string): Element | null {
  return root.matches(selector) ? root : root.querySelector(selector)
}

function checkIdRefs(root: Element, el: Element, attr: string, issues: string[]): void {
  const val = el.getAttribute(attr)
  if (!val) return
  const doc = el.ownerDocument
  for (const id of val.split(/\s+/).filter(Boolean)) {
    if (!doc.getElementById(id) && !root.querySelector(`[id="${id.replace(/["\\]/g, '\\$&')}"]`)) {
      issues.push(`${attr} references missing id "${id}"`)
    }
  }
}

export function checkPattern(root: Element, pattern: AriaPattern): void {
  const issues: string[] = []

  switch (pattern) {
    case 'tabs': {
      const tablist = findOrSelf(root, '[role="tablist"]')
      if (!tablist) {
        issues.push('Missing element with role="tablist"')
        break
      }
      const tabs = Array.from(root.querySelectorAll('[role="tab"]'))
      if (tabs.length === 0) issues.push('Missing [role="tab"] triggers')
      const selected = tabs.filter(t => t.getAttribute('aria-selected') === 'true')
      if (selected.length !== 1) issues.push(`Expected 1 selected tab, found ${selected.length}`)
      const tabbable = tabs.filter(t => t.getAttribute('tabindex') === '0')
      if (tabbable.length !== 1) issues.push(`Expected 1 roving tabindex="0" tab, found ${tabbable.length}`)
      for (const tab of tabs) {
        if (!accessibleNameOf(tab)) issues.push('Tab trigger is missing an accessible name')
        checkIdRefs(root, tab, 'aria-controls', issues)
      }
      const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'))
      if (panels.length === 0) issues.push('Missing [role="tabpanel"] elements')
      for (const panel of panels) {
        checkIdRefs(root, panel, 'aria-labelledby', issues)
      }
      break
    }
    case 'dialog':
    case 'alertdialog': {
      const dlg = findOrSelf(root, `[role="${pattern}"]`)
      if (!dlg) {
        issues.push(`Missing element with role="${pattern}"`)
        break
      }
      if (!accessibleNameOf(dlg)) issues.push(`${pattern} is missing an accessible name (title or aria-label)`)
      checkIdRefs(root, dlg, 'aria-labelledby', issues)
      checkIdRefs(root, dlg, 'aria-describedby', issues)
      break
    }
    case 'accordion': {
      const triggers = Array.from(root.querySelectorAll('button[aria-expanded]'))
      if (triggers.length === 0) issues.push('Missing accordion button triggers with aria-expanded')
      for (const btn of triggers) {
        if (!accessibleNameOf(btn)) issues.push('Accordion trigger is missing an accessible name')
        checkIdRefs(root, btn, 'aria-controls', issues)
      }
      break
    }
    case 'disclosure': {
      const trigger = findOrSelf(root, 'button[aria-expanded]')
      if (!trigger) {
        issues.push('Missing disclosure button with aria-expanded')
        break
      }
      if (!accessibleNameOf(trigger)) issues.push('Disclosure trigger is missing an accessible name')
      checkIdRefs(root, trigger, 'aria-controls', issues)
      break
    }
    case 'menu': {
      const menu = findOrSelf(root, '[role="menu"]')
      if (!menu) {
        issues.push('Missing element with role="menu"')
        break
      }
      const items = Array.from(menu.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'))
      if (items.length === 0) issues.push('Menu has no menuitem elements')
      for (const item of items) {
        if (!accessibleNameOf(item)) issues.push('Menu item is missing an accessible name')
      }
      break
    }
    case 'listbox': {
      const list = findOrSelf(root, '[role="listbox"]')
      if (!list) {
        issues.push('Missing element with role="listbox"')
        break
      }
      const opts = Array.from(list.querySelectorAll('[role="option"]'))
      if (opts.length === 0) issues.push('Listbox has no [role="option"] elements')
      for (const opt of opts) {
        if (!accessibleNameOf(opt)) issues.push('Option is missing an accessible name')
      }
      break
    }
    case 'combobox':
    case 'command': {
      const input = findOrSelf(root, '[role="combobox"]')
      if (!input) {
        issues.push('Missing element with role="combobox"')
        break
      }
      if (!input.hasAttribute('aria-expanded')) issues.push('Combobox is missing aria-expanded')
      if (!accessibleNameOf(input)) issues.push('Combobox is missing an accessible name')
      if (input.getAttribute('aria-expanded') === 'true') {
        checkIdRefs(root, input, 'aria-controls', issues)
      }
      break
    }
    case 'checkbox': {
      const cb = findOrSelf(root, 'input[type="checkbox"], [role="checkbox"]')
      if (!cb) {
        issues.push('Missing checkbox element')
        break
      }
      if (!accessibleNameOf(cb) && !accessibleNameOf(root)) {
        issues.push('Checkbox is missing an accessible name')
      }
      break
    }
    case 'switch': {
      const sw = findOrSelf(root, 'input[type="checkbox"], [role="switch"]')
      if (!sw) {
        issues.push('Missing switch element')
        break
      }
      if (!accessibleNameOf(sw) && !accessibleNameOf(root)) {
        issues.push('Switch is missing an accessible name')
      }
      break
    }
    case 'radio-group': {
      const group = findOrSelf(root, '[role="radiogroup"]')
      if (!group) {
        issues.push('Missing element with role="radiogroup"')
        break
      }
      const radios = Array.from(group.querySelectorAll('input[type="radio"], [role="radio"]'))
      if (radios.length === 0) issues.push('Radio group has no radio inputs')
      for (const r of radios) {
        if (!accessibleNameOf(r) && !r.closest('label')?.textContent?.trim()) {
          issues.push('Radio item is missing an accessible name')
        }
      }
      break
    }
    case 'slider': {
      const thumb = findOrSelf(root, '[role="slider"]')
      if (!thumb) {
        issues.push('Missing element with role="slider"')
        break
      }
      for (const attr of ['aria-valuemin', 'aria-valuemax', 'aria-valuenow']) {
        if (!thumb.hasAttribute(attr)) issues.push(`Slider thumb is missing ${attr}`)
      }
      break
    }
    case 'progress': {
      const bar = findOrSelf(root, '[role="progressbar"]')
      if (!bar) {
        issues.push('Missing element with role="progressbar"')
        break
      }
      if (!bar.hasAttribute('aria-valuemin') || !bar.hasAttribute('aria-valuemax')) {
        issues.push('Progressbar is missing aria-valuemin or aria-valuemax')
      }
      break
    }
  }

  if (issues.length > 0) {
    throw new Error(`WAI-ARIA "${pattern}" pattern check failed:\n- ${issues.join('\n- ')}`)
  }
}

export function assertAgentReady(
  agent: AgentBridge,
  options: AssertAgentReadyOptions = {},
): AgentComponent[] {
  const {
    requiredLabels = [],
    forbiddenLabels = [],
    confirmLabels = [],
    requireNames = true,
  } = options

  const live = agent
    .snapshot()
    .filter(entry => !entry.offPage && entry.component !== 'more' && entry.component !== 'closed')

  const issues: string[] = []

  if (requireNames) {
    for (const entry of live) {
      if (!entry.label && !entry.row) {
        issues.push(`${entry.component} (${entry.ref}) has no accessible label or row context`)
      }
    }
  }

  const labels = new Set(live.map(e => e.label).filter((x): x is string => Boolean(x)))

  for (const required of requiredLabels) {
    if (!labels.has(required)) {
      issues.push(`Required control "${required}" is missing from agent.snapshot()`)
    }
  }

  for (const forbidden of forbiddenLabels) {
    if (labels.has(forbidden)) {
      issues.push(`Forbidden control "${forbidden}" leaked into agent.snapshot()`)
    }
  }

  const firstByLabel = new Map<string, AgentComponent>()
  for (const entry of live) {
    if (entry.label && !firstByLabel.has(entry.label)) firstByLabel.set(entry.label, entry)
  }

  for (const confirmed of confirmLabels) {
    const found = firstByLabel.get(confirmed)
    if (!found) {
      issues.push(`Expected confirm control "${confirmed}" not found in agent.snapshot()`)
    } else if (!found.confirm) {
      issues.push(`Control "${confirmed}" is missing data-agent-confirm`)
    }
  }

  if (issues.length > 0) {
    throw new Error(`Agent-readiness check failed:\n- ${issues.join('\n- ')}`)
  }

  return live
}

export function pressKey(
  target: Element | Document | Window,
  key: string,
  init: KeyboardEventInit = {},
): void {
  const KeyboardEvt = (globalThis as {KeyboardEvent?: typeof KeyboardEvent}).KeyboardEvent ?? KeyboardEvent
  target.dispatchEvent(new KeyboardEvt('keydown', {key, bubbles: true, cancelable: true, ...init}))
  target.dispatchEvent(new KeyboardEvt('keyup', {key, bubbles: true, cancelable: true, ...init}))
}

export function clickElement(target: HTMLElement): void {
  target.click()
}

export function resetAgentRegistry(): void {
  resetAgentRegistryForTesting()
}
