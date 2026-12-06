import {
  getAgentRegistry,
  resolveEntryElement,
  resolveEntryElements,
  runAsAgent,
  type AgentButtonTarget,
  type AgentOptionItem,
  type ObservedChange,
  type RegistryEntry,
} from '../utils/agent-registry'
import {
  accessibleNameOf,
  compareDocumentOrder,
  confirmOf,
  isHiddenFromAgent,
  isSecretElement,
  matchesWords,
  normalizeText,
  rowTextOf,
  sectionsOf,
} from './marks'
import {observe} from './observe'

export interface AgentComponent {
  ref: string
  component: string
  label?: string
  row?: string
  section?: string
  items?: Array<{value: string; label: string; disabled?: boolean}>
  more?: number
  count?: number
  sections?: string[]
  text?: string[]
  buttons?: string[]
  pending?: boolean
  error?: string
  disabled?: boolean
  readOnly?: boolean
  confirm?: string
  offPage?: boolean
  actions: string[]
  [state: string]: unknown
}

export interface AgentStep {
  ref: string
  action: string
  args?: unknown[]
}

export interface AgentAction {
  ref: string
  component: string
  label?: string
  row?: string
  action: string
  args: unknown[]
  confirm?: string
}

export interface AgentChange {
  ref: string
  component: string
  label?: string
  key: string
  value: unknown
}

export interface AgentActError {
  step: number
  ref: string
  action: string
  message: string
  candidates?: Array<{ref: string; component: string; label?: string; row?: string; section?: string}>
}

export interface AgentActResult {
  ok: boolean
  changes: AgentChange[]
  values: Record<string, unknown>
  error?: AgentActError
}

export interface AgentQueryOptions {
  text?: string
  within?: string
  kind?: string
  closed?: boolean
  from?: number
}

export interface AgentWithinResult {
  ref: string
  component: string
  label?: string
  items: AgentOptionItem[]
  total: number
  from: number
  more: number
}

export type AgentQueryResult =
  | AgentComponent[]
  | AgentWithinResult
  | {error: string}

export type AgentAllowCallback = (action: AgentAction) => boolean | Promise<boolean>

export interface AgentBridgeOptions {
  allow?: AgentAllowCallback
  root?: Element | (() => Element | null | undefined)
  maxSnapshot?: number
}

export interface AgentToolDefinition {
  name: 'act' | 'query' | 'snapshot'
  description: string
  inputSchema: Record<string, unknown>
}

export interface AgentBridge {
  snapshot: () => AgentComponent[]
  query: (options?: AgentQueryOptions) => Promise<AgentQueryResult>
  act: (input: {steps: AgentStep[]}) => Promise<AgentActResult>
  subscribe: (listener: (change: ObservedChange) => void) => () => void
  tools: readonly AgentToolDefinition[]
  destroy: () => void
}

const ACTION_SYNONYMS: Record<string, string[]> = {
  open: ['setOpen'],
  close: ['setOpen'],
  show: ['setOpen'],
  hide: ['setOpen'],
  toggle: ['setOpen', 'setChecked', 'setPressed'],
  select: ['setValue'],
}

const MAX_INLINE_ITEMS = 10
const QUERY_PAGE_SIZE = 50

export const agentTools: readonly AgentToolDefinition[] = [
  {
    name: 'act',
    description:
      'Runs a multi-step UI task in one call and stops at the first failing step. Plan every step up front from the task wording. Each step targets a component by ref id, accessible label, "Section > Label", row text (e.g. "Maya Lin" for a row menu), or component kind (e.g. "dialog"). Automatically opens closed tabs, accordions, menus, or dialogs to reach targets. Supports setValue, setChecked, setOpen, clear, press (with optional button/item text), setPage, increment, decrement, and expect (asserts current state before saving). Steps marked with data-agent-confirm fail with "Needs a person" unless approved.',
    inputSchema: {
      type: 'object',
      properties: {
        steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ref: {type: 'string'},
              action: {type: 'string'},
              args: {type: 'array', items: {}},
            },
            required: ['ref', 'action'],
            additionalProperties: false,
          },
        },
      },
      required: ['steps'],
      additionalProperties: false,
    },
  },
  {
    name: 'query',
    description:
      'Searches components on the page without listing everything. Use text for word matching on labels, row text, and list items; within to paginate up to 50 items inside a long list (with from offset); kind to filter by component type; and closed: true to inspect controls in closed tabs or accordion sections.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {type: 'string'},
        within: {type: 'string'},
        kind: {type: 'string'},
        closed: {type: 'boolean'},
        from: {type: 'integer'},
      },
    },
  },
  {
    name: 'snapshot',
    description:
      'Lists mounted @superslate/ui components in document order with each ref, component kind, accessible label, row text, section, state, inline items (up to 10; longer lists report more), visible buttons, confirmation warnings, redacted secrets, and available actions.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
] as const

const bridgeActGuarded = new WeakMap<
  AgentBridge,
  (input: {steps: AgentStep[]}, extraAllow?: AgentAllowCallback) => Promise<AgentActResult>
>()

async function flushUi(): Promise<void> {
  await Promise.resolve()
  await new Promise<void>(resolve => setTimeout(resolve, 0))
  await Promise.resolve()
}

function getRootContainer(options: AgentBridgeOptions): Element | null {
  if (!options.root) return null
  return typeof options.root === 'function' ? (options.root() ?? null) : options.root
}

function isWithinRoot(entry: RegistryEntry, root: Element | null): boolean {
  if (!root) return true
  const els = resolveEntryElements(entry)
  if (els.length === 0) return true
  return els.some(el => root.contains(el))
}

function refreshEntryMetadata(entry: RegistryEntry): {
  element: HTMLElement | null
  elements: HTMLElement[]
  hidden: boolean
  secret: boolean
  confirm: string | undefined
} {
  const cfg = entry.configRef.current
  const element = resolveEntryElement(entry)
  const elements = resolveEntryElements(entry)
  const hidden = isHiddenFromAgent(elements)
  const secret = Boolean(cfg.isSecret?.() || isSecretElement(elements))
  const confirm = confirmOf(elements)

  const label = cfg.getLabel?.() ?? accessibleNameOf(element)
  const row = rowTextOf(element, label)
  const sections = sectionsOf(element)
  entry.label = label
  entry.row = row
  entry.sections = sections
  entry.key = label ? `${entry.component}|${label}${row ? `|${row}` : ''}` : undefined

  return {element, elements, hidden, secret, confirm}
}

function sanitizeState(
  rawState: Record<string, unknown>,
  secret: boolean,
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(rawState)) {
    if (v === undefined) continue
    if (secret && (k === 'value' || k === 'inputValue')) {
      const filled =
        (typeof v === 'string' && v.length > 0) ||
        (Array.isArray(v) && v.length > 0) ||
        typeof v === 'number'
      out[k] = filled ? '[redacted]' : ''
    } else {
      out[k] = v
    }
  }
  return out
}

function visibleActionsOf(entry: RegistryEntry, disabled: boolean, readOnly: boolean): string[] {
  if (disabled || readOnly) return []
  const names = Object.keys(entry.configRef.current.actions)
  const nameSet = new Set(names)
  return names.filter(name => {
    const aliases = ACTION_SYNONYMS[name]
    if (!aliases) return true
    return !aliases.some(primary => nameSet.has(primary))
  })
}

function buildSnapshotEntry(
  entry: RegistryEntry,
  duplicateLabels: Set<string>,
): AgentComponent | null {
  const cfg = entry.configRef.current
  if (cfg.isShown && !cfg.isShown()) return null
  const meta = refreshEntryMetadata(entry)
  if (meta.hidden) return null

  const disabled = Boolean(cfg.isDisabled?.())
  const readOnly = Boolean(cfg.isReadOnly?.())
  const state = sanitizeState(cfg.getState(), meta.secret)
  const actions = visibleActionsOf(entry, disabled, readOnly)
  const items = cfg.getItems?.()
  const buttons = cfg.getButtons?.()
  const text = cfg.getText?.()

  entry.shown = true
  entry.seenState = state

  const snapshot: AgentComponent = {
    ref: entry.ref,
    component: entry.component,
    ...state,
    actions,
  }

  if (entry.label) snapshot.label = entry.label
  if (entry.row) snapshot.row = entry.row
  if (entry.sections && entry.sections.length > 0) {
    const labelKey = entry.label ? normalizeText(entry.label) : ''
    if (duplicateLabels.has(labelKey) || entry.sections.length > 0) {
      snapshot.section = entry.sections.join(' > ')
    }
  }
  if (items && items.length > 0) {
    if (items.length <= MAX_INLINE_ITEMS) {
      snapshot.items = items.map(i => ({
        value: i.value,
        label: i.label,
        ...(i.disabled ? {disabled: true} : {}),
      }))
    } else {
      snapshot.more = items.length
    }
  }
  if (text && text.length > 0) snapshot.text = text
  if (buttons && buttons.length > 0) {
    snapshot.buttons = buttons.filter(b => !b.disabled).map(b => b.label)
  }
  if (disabled) snapshot.disabled = true
  if (readOnly) snapshot.readOnly = true
  if (meta.confirm) snapshot.confirm = meta.confirm

  return snapshot
}

function liveEntriesSorted(options: AgentBridgeOptions): RegistryEntry[] {
  const store = getAgentRegistry()
  const root = getRootContainer(options)
  const list: Array<{entry: RegistryEntry; element: HTMLElement | null}> = []
  for (const entry of store.entries.values()) {
    if (!isWithinRoot(entry, root)) continue
    const cfg = entry.configRef.current
    if (cfg.isShown && !cfg.isShown()) continue
    const meta = refreshEntryMetadata(entry)
    if (meta.hidden) continue
    list.push({entry, element: meta.element})
  }
  list.sort((a, b) => compareDocumentOrder(a.element, b.element))
  return list.map(item => item.entry)
}

function candidateSummary(entry: RegistryEntry) {
  return {
    ref: entry.ref,
    component: entry.component,
    label: entry.label,
    row: entry.row,
    section: entry.sections?.length ? entry.sections.join(' > ') : undefined,
  }
}

function matchEntries(
  entries: RegistryEntry[],
  refQuery: string,
): {match?: RegistryEntry; ambiguous?: RegistryEntry[]} {
  const exactRef = entries.find(e => e.ref === refQuery)
  if (exactRef) return {match: exactRef}

  let sectionFilter: string[] = []
  let targetQuery = refQuery.trim()
  if (targetQuery.includes('>')) {
    const parts = targetQuery
      .split('>')
      .map(s => s.trim())
      .filter(Boolean)
    if (parts.length >= 2) {
      targetQuery = parts.pop()!
      sectionFilter = parts
    }
  }

  let pool = entries
  if (sectionFilter.length > 0) {
    pool = entries.filter(e => {
      const secText = [
        ...(e.sections ?? []),
        e.row ?? '',
      ]
        .filter(Boolean)
        .join(' ')
      return sectionFilter.every(sf => matchesWords(secText, sf))
    })
  }

  const normalizedTarget = normalizeText(targetQuery)
  if (!normalizedTarget) return {}

  const exactLabel = pool.filter(e => e.label && normalizeText(e.label) === normalizedTarget)
  if (exactLabel.length === 1) return {match: exactLabel[0]}
  if (exactLabel.length > 1) return {ambiguous: exactLabel}

  const wordLabel = pool.filter(e => matchesWords(e.label, targetQuery))
  if (wordLabel.length === 1) return {match: wordLabel[0]}
  if (wordLabel.length > 1) return {ambiguous: wordLabel}

  const rowMatch = pool.filter(e => matchesWords(e.row, targetQuery))
  if (rowMatch.length === 1) return {match: rowMatch[0]}
  if (rowMatch.length > 1) {
    const interactiveRow = rowMatch.filter(e => e.component === 'menu' || e.component === 'button')
    if (interactiveRow.length === 1) return {match: interactiveRow[0]}
    return {ambiguous: rowMatch}
  }

  const combined = pool.filter(e => {
    const full = [e.label, e.row, ...(e.sections ?? [])].filter(Boolean).join(' ')
    return matchesWords(full, targetQuery)
  })
  if (combined.length === 1) return {match: combined[0]}
  if (combined.length > 1) return {ambiguous: combined}

  const kindMatch = pool.filter(e => normalizeText(e.component) === normalizedTarget)
  if (kindMatch.length === 1) return {match: kindMatch[0]}
  if (kindMatch.length > 1) {
    const openOnes = kindMatch.filter(e => Boolean(e.configRef.current.getState().open))
    if (openOnes.length === 1) return {match: openOnes[0]}
    return {ambiguous: kindMatch}
  }

  return {}
}

function findButton(
  buttons: AgentButtonTarget[],
  query: string,
): AgentButtonTarget | undefined {
  const nq = normalizeText(query)
  const exact = buttons.find(b => !b.disabled && normalizeText(b.label) === nq)
  if (exact) return exact
  return buttons.find(b => !b.disabled && matchesWords(b.label, query))
}

function evaluateExpect(entry: RegistryEntry, args: unknown[]): {ok: boolean; message?: string} {
  const cfg = entry.configRef.current
  const state = cfg.getState()
  const expected = args[0]

  if (args.length === 0) {
    return {ok: true}
  }

  if (typeof expected === 'boolean') {
    if ('checked' in state) {
      return state.checked === expected
        ? {ok: true}
        : {ok: false, message: `Expected checked=${String(expected)}, got ${String(state.checked)}`}
    }
    if ('open' in state) {
      return state.open === expected
        ? {ok: true}
        : {ok: false, message: `Expected open=${String(expected)}, got ${String(state.open)}`}
    }
  }

  if (typeof expected === 'number') {
    const actual = state.value ?? state.page
    if (actual === expected || (Array.isArray(actual) && actual[0] === expected)) {
      return {ok: true}
    }
    return {ok: false, message: `Expected ${String(expected)}, got ${JSON.stringify(actual)}`}
  }

  if (typeof expected === 'string') {
    const items = cfg.getItems?.() ?? []
    const actualVal = state.value
    if (typeof actualVal === 'string' && (actualVal === expected || matchesWords(actualVal, expected))) {
      return {ok: true}
    }
    if (Array.isArray(actualVal)) {
      const matched = actualVal.some(v => {
        const str = String(v)
        if (str === expected || matchesWords(str, expected)) return true
        const item = items.find(i => i.value === str)
        return Boolean(item && matchesWords(item.label, expected))
      })
      if (matched) return {ok: true}
    }
    if (entry.row && matchesWords(entry.row, expected)) return {ok: true}
    const text = cfg.getText?.()
    if (text && text.some(t => matchesWords(t, expected))) return {ok: true}
    return {
      ok: false,
      message: `Expected "${expected}" on ${entry.label ?? entry.ref}, got ${JSON.stringify(state)}`,
    }
  }

  if (Array.isArray(expected)) {
    const actual = state.value
    if (JSON.stringify(actual) === JSON.stringify(expected)) return {ok: true}
    return {
      ok: false,
      message: `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    }
  }

  return {
    ok: false,
    message: `Unsupported expect value ${JSON.stringify(expected)}`,
  }
}

export function createAgent(options: AgentBridgeOptions = {}): AgentBridge {
  const store = getAgentRegistry()
  store.activeBridgeCount += 1
  const maxSnapshot = options.maxSnapshot ?? 100

  function snapshot(): AgentComponent[] {
    const sorted = liveEntriesSorted(options)
    const labelCounts = new Map<string, number>()
    for (const entry of sorted) {
      if (entry.label) {
        const key = normalizeText(entry.label)
        labelCounts.set(key, (labelCounts.get(key) ?? 0) + 1)
      }
    }
    const duplicateLabels = new Set<string>()
    for (const [k, n] of labelCounts) {
      if (n > 1) duplicateLabels.add(k)
    }

    const result: AgentComponent[] = []
    const closedSections: string[] = []

    for (const entry of sorted) {
      const snap = buildSnapshotEntry(entry, duplicateLabels)
      if (!snap) continue
      result.push(snap)

      const sections = entry.configRef.current.reveals?.getSections?.()
      if (sections) {
        for (const sec of sections) {
          if (!sec.active) closedSections.push(sec.label)
        }
      }
    }

    let truncated = 0
    if (result.length > maxSnapshot) {
      truncated = result.length - maxSnapshot
      result.length = maxSnapshot
    }

    for (const off of store.offPage.values()) {
      if (store.entries.has(off.ref)) continue
      result.push({
        ref: off.ref,
        component: off.component,
        ...(off.label ? {label: off.label} : {}),
        ...(off.row ? {row: off.row} : {}),
        ...(off.section ? {section: off.section} : {}),
        ...off.state,
        offPage: true,
        actions: [],
      })
    }

    if (closedSections.length > 0) {
      result.push({
        ref: 'closed',
        component: 'closed',
        sections: closedSections,
        actions: [],
      })
    }

    if (truncated > 0) {
      result.push({
        ref: 'more',
        component: 'more',
        count: truncated,
        actions: [],
      })
    }

    return result
  }

  async function query(opts: AgentQueryOptions = {}): Promise<AgentQueryResult> {
    const sorted = liveEntriesSorted(options)

    if (opts.within) {
      const {match, ambiguous} = matchEntries(sorted, opts.within)
      if (ambiguous) {
        return {
          error: `Ambiguous target "${opts.within}": matches ${ambiguous.map(e => `${e.label ?? e.component} (${e.ref})`).join(', ')}`,
        }
      }
      if (!match) {
        return {error: `No component found matching "${opts.within}"`}
      }
      const allItems = match.configRef.current.getItems?.() ?? []
      const filtered = opts.text
        ? allItems.filter(i => matchesWords(i.label, opts.text!) || matchesWords(i.value, opts.text!))
        : allItems
      const from = Math.max(0, opts.from ?? 0)
      const slice = filtered.slice(from, from + QUERY_PAGE_SIZE)
      return {
        ref: match.ref,
        component: match.component,
        label: match.label,
        items: slice,
        total: filtered.length,
        from,
        more: Math.max(0, filtered.length - (from + slice.length)),
      }
    }

    const collected: AgentComponent[] = []
    const seenRefs = new Set<string>()

    const collectCurrent = () => {
      for (const item of snapshot()) {
        if (item.component === 'more' || item.component === 'closed') continue
        if (seenRefs.has(item.ref)) continue
        seenRefs.add(item.ref)
        collected.push(item)
      }
    }

    collectCurrent()

    if (opts.closed) {
      const revealers = sorted.filter(e => Boolean(e.configRef.current.reveals?.getSections))
      for (const rev of revealers) {
        const sections = rev.configRef.current.reveals?.getSections?.() ?? []
        const originalActive = sections.find(s => s.active)
        for (const sec of sections) {
          if (sec.active) continue
          await runAsAgent(() => sec.open())
          await flushUi()
          collectCurrent()
        }
        if (originalActive) {
          await runAsAgent(() => originalActive.open())
          await flushUi()
        }
      }
    }

    return collected.filter(entry => {
      if (opts.kind && normalizeText(entry.component) !== normalizeText(opts.kind)) {
        return false
      }
      if (opts.text) {
        const t = opts.text
        const inLabel = matchesWords(entry.label, t)
        const inRow = matchesWords(entry.row, t)
        const inSection = matchesWords(entry.section, t)
        const inText = entry.text?.some(line => matchesWords(line, t)) ?? false
        const inItems = entry.items?.some(i => matchesWords(i.label, t) || matchesWords(i.value, t)) ?? false
        if (!inLabel && !inRow && !inSection && !inText && !inItems) return false
      }
      return true
    })
  }

  async function tryRevealTarget(refQuery: string): Promise<RegistryEntry | null> {
    const sorted = liveEntriesSorted(options)
    const sectionParts = refQuery.includes('>')
      ? refQuery.split('>').map(s => s.trim()).filter(Boolean)
      : []

    for (const entry of sorted) {
      const reveals = entry.configRef.current.reveals
      if (!reveals) continue

      if (reveals.getSections) {
        const sections = reveals.getSections()
        const prioritized = sectionParts.length > 1
          ? sections.filter(s => !s.active && matchesWords(s.label, sectionParts[0]!))
          : sections.filter(s => !s.active)
        const prioritizedSet = new Set(prioritized)
        const rest = sections.filter(s => !s.active && !prioritizedSet.has(s))
        for (const sec of [...prioritized, ...rest]) {
          await runAsAgent(() => sec.open())
          await flushUi()
          const found = matchEntries(liveEntriesSorted(options), refQuery)
          if (found.match) return found.match
        }
      } else if (!reveals.isOpen()) {
        if (sectionParts.length > 1 && entry.label && !matchesWords(entry.label, sectionParts[0]!)) {
          continue
        }
        await runAsAgent(() => reveals.open())
        await flushUi()
        const found = matchEntries(liveEntriesSorted(options), refQuery)
        if (found.match) return found.match
        if (reveals.close) {
          await runAsAgent(() => reveals.close!())
          await flushUi()
        }
      }
    }
    return null
  }

  async function checkPermission(
    actionObj: AgentAction,
    extraAllow?: AgentAllowCallback,
  ): Promise<{allowed: boolean; reason?: string}> {
    if (options.allow) {
      const ok = await options.allow(actionObj)
      if (!ok) {
        return {
          allowed: false,
          reason: actionObj.confirm
            ? `Needs a person: ${actionObj.confirm}`
            : `Action "${actionObj.action}" on "${actionObj.label ?? actionObj.ref}" was refused.`,
        }
      }
    } else if (actionObj.confirm && !extraAllow) {
      return {
        allowed: false,
        reason: `Needs a person: ${actionObj.confirm}`,
      }
    }

    if (extraAllow) {
      const ok = await extraAllow(actionObj)
      if (!ok) {
        return {
          allowed: false,
          reason: actionObj.confirm
            ? `Needs a person: ${actionObj.confirm}`
            : `Action "${actionObj.action}" on "${actionObj.label ?? actionObj.ref}" was refused.`,
        }
      }
    }

    return {allowed: true}
  }

  async function runAct(
    input: {steps: AgentStep[]},
    extraAllow?: AgentAllowCallback,
  ): Promise<AgentActResult> {
    const changes: AgentChange[] = []
    const steps = input?.steps ?? []

    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i]!
      const args = step.args ?? []
      let currentEntries = liveEntriesSorted(options)
      let resolution = matchEntries(currentEntries, step.ref)

      if (!resolution.match && !resolution.ambiguous) {
        const revealed = await tryRevealTarget(step.ref)
        if (revealed) {
          resolution = {match: revealed}
        }
      }

      if (resolution.ambiguous) {
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: `Ambiguous ref "${step.ref}". Matches: ${resolution.ambiguous
              .map(
                e =>
                  `${e.label ?? e.component} (${e.ref}${e.sections?.length ? ` in ${e.sections.join(' > ')}` : ''})`,
              )
              .join(', ')}`,
            candidates: resolution.ambiguous.map(candidateSummary),
          },
        }
      }

      const target = resolution.match
      if (!target) {
        const available = liveEntriesSorted(options)
          .slice(0, 20)
          .map(e => e.label ?? `${e.component}(${e.ref})`)
          .join(', ')
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: `Component "${step.ref}" not found. Available: ${available || 'none'}`,
          },
        }
      }

      const cfg = target.configRef.current
      const meta = refreshEntryMetadata(target)

      if (step.action === 'expect') {
        const check = evaluateExpect(target, args)
        if (!check.ok) {
          return {
            ok: false,
            changes,
            values: collectValues(),
            error: {
              step: i,
              ref: step.ref,
              action: step.action,
              message: check.message ?? 'Expectation failed',
            },
          }
        }
        continue
      }

      if (cfg.isDisabled?.()) {
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: `"${target.label ?? target.ref}" is disabled.`,
          },
        }
      }

      if (cfg.isReadOnly?.()) {
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: `"${target.label ?? target.ref}" is read-only.`,
          },
        }
      }

      if (step.action === 'press' && args.length > 0 && typeof args[0] === 'string') {
        const buttonQuery = args[0]
        const reveals = cfg.reveals
        let openedTemporarily = false

        if (reveals && !reveals.isOpen()) {
          await runAsAgent(() => reveals.open())
          await flushUi()
          openedTemporarily = true
        }

        const freshCfg = target.configRef.current
        const buttons = freshCfg.getButtons?.() ?? []
        const button = findButton(buttons, buttonQuery)

        if (!button) {
          if (openedTemporarily && reveals?.close) {
            await runAsAgent(() => reveals.close!())
            await flushUi()
          }
          return {
            ok: false,
            changes,
            values: collectValues(),
            error: {
              step: i,
              ref: step.ref,
              action: step.action,
              message: `Button or item "${buttonQuery}" not found in "${target.label ?? target.ref}". Available: ${buttons.map(b => b.label).join(', ') || 'none'}`,
            },
          }
        }

        const pressConfirm = confirmOf([...meta.elements, button.element])
        const perm = await checkPermission(
          {
            ref: target.ref,
            component: target.component,
            label: target.label,
            row: target.row,
            action: 'press',
            args: [button.label],
            confirm: pressConfirm,
          },
          extraAllow,
        )

        if (!perm.allowed) {
          if (openedTemporarily && reveals?.close) {
            await runAsAgent(() => reveals.close!())
            await flushUi()
          }
          return {
            ok: false,
            changes,
            values: collectValues(),
            error: {
              step: i,
              ref: step.ref,
              action: step.action,
              message: perm.reason ?? 'Refused',
            },
          }
        }

        const beforeState = sanitizeState(freshCfg.getState(), meta.secret)
        await runAsAgent(() => button.press())
        await flushUi()
        const afterState = sanitizeState(target.configRef.current.getState(), meta.secret)
        recordStateDiff(target, beforeState, afterState, changes, 'press', button.label)
        continue
      }

      const fn = cfg.actions[step.action]
      if (typeof fn !== 'function') {
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: `Action "${step.action}" is not available on "${target.label ?? target.ref}". Available: ${Object.keys(cfg.actions).join(', ') || 'none'}`,
          },
        }
      }

      const perm = await checkPermission(
        {
          ref: target.ref,
          component: target.component,
          label: target.label,
          row: target.row,
          action: step.action,
          args,
          confirm: meta.confirm,
        },
        extraAllow,
      )

      if (!perm.allowed) {
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: perm.reason ?? 'Refused',
          },
        }
      }

      const beforeState = sanitizeState(cfg.getState(), meta.secret)
      try {
        const {result, canceled} = await runAsAgent(() => fn(...args))
        await flushUi()
        if (canceled) {
          return {
            ok: false,
            changes,
            values: collectValues(),
            error: {
              step: i,
              ref: step.ref,
              action: step.action,
              message: `Change on "${target.label ?? target.ref}" was canceled by the application.`,
            },
          }
        }
        if (result === false) {
          return {
            ok: false,
            changes,
            values: collectValues(),
            error: {
              step: i,
              ref: step.ref,
              action: step.action,
              message: `Action "${step.action}" on "${target.label ?? target.ref}" could not be applied with args ${JSON.stringify(args)}.`,
            },
          }
        }
      } catch (err) {
        return {
          ok: false,
          changes,
          values: collectValues(),
          error: {
            step: i,
            ref: step.ref,
            action: step.action,
            message: err instanceof Error ? err.message : String(err),
          },
        }
      }

      const afterState = sanitizeState(target.configRef.current.getState(), meta.secret)
      recordStateDiff(target, beforeState, afterState, changes, step.action)
    }

    return {
      ok: true,
      changes,
      values: collectValues(),
    }
  }

  function recordStateDiff(
    entry: RegistryEntry,
    before: Record<string, unknown>,
    after: Record<string, unknown>,
    changes: AgentChange[],
    actionName: string,
    fallbackVal?: unknown,
  ) {
    let recorded = false
    for (const [k, v] of Object.entries(after)) {
      if (JSON.stringify(before[k]) !== JSON.stringify(v)) {
        changes.push({
          ref: entry.ref,
          component: entry.component,
          label: entry.label,
          key: k,
          value: v,
        })
        recorded = true
      }
    }
    if (!recorded && actionName === 'press') {
      changes.push({
        ref: entry.ref,
        component: entry.component,
        label: entry.label,
        key: 'press',
        value: fallbackVal ?? true,
      })
    }
  }

  function collectValues(): Record<string, unknown> {
    const out: Record<string, unknown> = {}
    for (const item of snapshot()) {
      if (item.offPage || item.component === 'more' || item.component === 'closed') continue
      const key = item.label ?? item.ref
      if ('value' in item) out[key] = item.value
      else if ('checked' in item) out[key] = item.checked
      else if ('open' in item) out[key] = item.open
      else if ('page' in item) out[key] = item.page
    }
    return out
  }

  const bridge: AgentBridge = {
    snapshot,
    query,
    act: input => runAct(input),
    subscribe: listener => observe(listener, {within: options.root}),
    tools: agentTools,
    destroy: () => {
      store.activeBridgeCount = Math.max(0, store.activeBridgeCount - 1)
    },
  }

  bridgeActGuarded.set(bridge, runAct)
  return bridge
}

interface WebMcpToolConfig {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  annotations?: {
    readOnlyHint?: boolean
    untrustedContentHint?: boolean
    consequentialHint?: boolean
  }
  execute: (input: Record<string, unknown>, context?: {signal?: AbortSignal}) => Promise<unknown>
}

interface ModelContextLike {
  registerTool: (tool: WebMcpToolConfig, options?: {signal?: AbortSignal}) => Promise<void> | void
}

export function registerTools(
  agent: AgentBridge,
  options: {allow: AgentAllowCallback},
): () => void {
  if (typeof document === 'undefined') return () => {}
  const modelContext = (document as Document & {modelContext?: ModelContextLike}).modelContext
  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    return () => {}
  }

  const controller = new AbortController()
  const guardedAct = bridgeActGuarded.get(agent)

  for (const tool of agentTools) {
    Promise.resolve(
      modelContext.registerTool(
        {
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: {
            readOnlyHint: tool.name === 'snapshot' || tool.name === 'query',
            untrustedContentHint: true,
            consequentialHint: tool.name === 'act',
          },
          execute: async input => {
            try {
              if (tool.name === 'snapshot') return agent.snapshot()
              if (tool.name === 'query') return await agent.query(input as AgentQueryOptions)
              const actInput = input as {steps: AgentStep[]}
              return guardedAct
                ? await guardedAct(actInput, options.allow)
                : await agent.act(actInput)
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err)
              return tool.name === 'act'
                ? {ok: false, changes: [], values: {}, error: {step: 0, ref: '', action: 'act', message}}
                : {error: message}
            }
          },
        },
        {signal: controller.signal},
      ),
    ).catch(() => {})
  }

  return () => {
    controller.abort()
  }
}
