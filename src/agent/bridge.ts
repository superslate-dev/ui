import {
  getAgentRegistry,
  resolveEntryElement,
  resolveEntryElements,
  runAsAgent,
  type AgentButtonTarget,
  type AgentControlConfig,
  type AgentOptionItem,
  type AgentRevealConfig,
  type AgentRevealSection,
  type ObservedChange,
  type RegistryEntry,
} from '../utils/agent-registry'
import {
  accessibleNameOf,
  compareDocumentOrder,
  confirmOf,
  fieldErrorOf,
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

export interface AgentInvalidField {
  ref: string
  component: string
  label?: string
  message: string
}

export interface AgentMessage {
  component: string
  tone?: string
  text: string
}

export interface AgentActResult {
  ok: boolean
  changes: AgentChange[]
  values: Record<string, unknown>
  error?: AgentActError
  invalid?: AgentInvalidField[]
  messages?: AgentMessage[]
  pending?: string[]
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
  settleTimeout?: number
  waitTimeout?: number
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
const PRESS_GRACE_MS = 50
const POLL_MS = 25
const REVEAL_TIMEOUT_MS = 150
const DEFAULT_SETTLE_TIMEOUT_MS = 3000
const DEFAULT_WAIT_TIMEOUT_MS = 10000

export const agentTools: readonly AgentToolDefinition[] = [
  {
    name: 'act',
    description:
      'Runs a multi-step UI task in one call and stops at the first failing step. Plan every step up front from the task wording. Each step targets a component by ref id, accessible label, "Section > Label", row text (e.g. "Maya Lin" for a row menu), or component kind (e.g. "dialog"). Opens closed tabs, accordions, and dialogs to reach a target, and puts them back if nothing matches. Actions: setValue, setChecked, setOpen, clear, press (with optional button or menu item text), setPage, increment, decrement, expect (asserts current state now), and waitFor (waits for a component, alert, or toast matching ref to appear, or to match the value in args). ok: true means every step ran and no press produced a field error, so also read messages (alerts and toasts shown during the task), invalid (fields that show an error), and pending (controls still loading). Steps on controls marked data-agent-confirm fail with "Needs a person" unless a person approves them.',
    inputSchema: {
      type: 'object',
      properties: {
        steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              ref: {
                type: 'string',
                description: 'Ref id, accessible label, "Section > Label", row text, or component kind.',
              },
              action: {
                type: 'string',
                description: 'One of the actions listed for the component in snapshot, or expect or waitFor.',
              },
              args: {
                type: 'array',
                items: {},
                description: 'Arguments for the action, e.g. ["Atlas"] for setValue or [true] for setChecked.',
              },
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
      'Searches components on the page without listing everything. Use text for word matching on labels, row text, and list items; within to paginate up to 50 items inside a long list (with from offset); kind to filter by component type; and closed: true to inspect controls in closed tabs or accordion sections, which opens each one briefly and then restores it.',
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
      'Lists mounted @superslate/ui components in document order with each ref, component kind, accessible label, row text, section, state, inline items (up to 10; longer lists report more), visible buttons, field errors, alert and toast text, confirmation warnings, redacted secrets, and available actions.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
] as const

const bridgeActGuarded = new WeakMap<
  AgentBridge,
  (input: {steps: AgentStep[]}, narrow?: AgentAllowCallback) => Promise<AgentActResult>
>()

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function flushUi(): Promise<void> {
  await Promise.resolve()
  await delay(0)
  await Promise.resolve()
}

async function changeReveal(change: () => unknown, isDone: () => boolean): Promise<void> {
  await runAsAgent(async () => {
    await change()
  })
  await flushUi()
  const deadline = Date.now() + REVEAL_TIMEOUT_MS
  while (!isDone() && Date.now() < deadline) await delay(5)
  await flushUi()
}

function activeSections(reveals: AgentRevealConfig): AgentRevealSection[] {
  return reveals.getSections?.().filter(section => section.active) ?? []
}

function openSection(reveals: AgentRevealConfig, section: AgentRevealSection): Promise<void> {
  return changeReveal(
    () => section.open(),
    () => activeSections(reveals).some(active => active.value === section.value),
  )
}

function preserveSections(reveals: AgentRevealConfig): () => Promise<void> {
  const restore = reveals.preserve?.()
  const original = activeSections(reveals)
  const keyOf = (sections: AgentRevealSection[]) => JSON.stringify(sections.map(s => s.value))
  return () =>
    changeReveal(
      async () => {
        if (restore) await restore()
        else for (const section of original) await section.open()
      },
      () => keyOf(activeSections(reveals)) === keyOf(original),
    )
}

function errorOf(entry: RegistryEntry, state: Record<string, unknown>): string | undefined {
  if (entry.configRef.current.reveals) return undefined
  if (!('value' in state) && !('checked' in state)) return undefined
  return fieldErrorOf(resolveEntryElement(entry))
}

function getRootContainer(options: AgentBridgeOptions): Element | null {
  if (!options.root) return null
  return typeof options.root === 'function' ? (options.root() ?? null) : options.root
}

function isWithinRoot(entry: RegistryEntry, root: Element | null): boolean {
  if (!root || entry.configRef.current.pageLevel) return true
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
  if (text && text.length > 0) snapshot.text = meta.secret ? ['[redacted]'] : text
  if (buttons && buttons.length > 0) {
    snapshot.buttons = buttons.filter(b => !b.disabled).map(b => b.label)
  }
  if (disabled) snapshot.disabled = true
  if (readOnly) snapshot.readOnly = true
  if (meta.confirm) snapshot.confirm = meta.confirm
  const error = errorOf(entry, state)
  if (error) snapshot.error = error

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

function describeRange(min: unknown, max: unknown): string {
  if (typeof min === 'number' && typeof max === 'number') return `a number from ${min} to ${max}`
  if (typeof min === 'number') return `a number of ${min} or more`
  if (typeof max === 'number') return `a number of ${max} or less`
  return 'a number'
}

function describeRejection(
  cfg: AgentControlConfig,
  name: string,
  action: string,
  args: unknown[],
): string {
  const state = cfg.getState()
  const given = Array.isArray(args[0]) ? args[0] : [args[0]]
  const got = (value: unknown) => (value === undefined ? 'nothing' : JSON.stringify(value))

  if (action === 'setOpen' || action === 'setChecked') {
    return `"${name}" needs true or false for ${action}, got ${got(args[0])}.`
  }

  if (typeof state.totalPages === 'number') {
    if (action === 'setPage') {
      return `"${name}" needs a whole page number from 1 to ${state.totalPages}, got ${got(args[0])}.`
    }
    if (action === 'nextPage' || action === 'prevPage') {
      return `"${name}" has no ${action === 'nextPage' ? 'next' : 'previous'} page. It is on page ${String(state.page)} of ${state.totalPages}.`
    }
  }

  const {min, max, step} = state
  if (action === 'setValue' && [min, max, step].some(limit => typeof limit === 'number')) {
    const refused = given.find(
      value =>
        Number.isNaN(Number(value)) ||
        (typeof min === 'number' && Number(value) < min) ||
        (typeof max === 'number' && Number(value) > max),
    )
    if (refused !== undefined || given.length === 0 || given[0] === undefined) {
      return `"${name}" needs ${describeRange(min, max)}, got ${got(refused)}.`
    }
  }

  const items = cfg.getItems?.() ?? []
  if (items.length > 0) {
    const matches = (value: unknown) => (item: AgentOptionItem) => {
      const text = String(value ?? '').trim()
      return item.value === text || item.label.toLowerCase().includes(text.toLowerCase())
    }
    const enabled = items.filter(item => !item.disabled)
    const refused = given.find(value => !enabled.some(matches(value)))
    if (refused !== undefined) {
      const disabled = items.find(matches(refused))
      const shown = enabled.slice(0, MAX_INLINE_ITEMS).map(item => item.label).join(', ')
      const hidden = enabled.length - MAX_INLINE_ITEMS
      return `${got(refused)} is ${disabled ? 'disabled' : 'not an option'} in "${name}". Available: ${shown || 'none'}${hidden > 0 ? `, and ${hidden} more. Use query with within to list them` : ''}.`
    }
  }

  return `Action "${action}" on "${name}" could not be applied with args ${JSON.stringify(args)}.`
}

export function createAgent(options: AgentBridgeOptions = {}): AgentBridge {
  const store = getAgentRegistry()
  store.activeBridgeCount += 1
  const maxSnapshot = options.maxSnapshot ?? 100
  const settleTimeout = options.settleTimeout ?? DEFAULT_SETTLE_TIMEOUT_MS
  const waitTimeout = options.waitTimeout ?? DEFAULT_WAIT_TIMEOUT_MS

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
        const reveals = rev.configRef.current.reveals!
        const sections = reveals.getSections?.() ?? []
        if (sections.every(section => section.active)) continue
        const restore = preserveSections(reveals)
        for (const sec of sections) {
          if (sec.active) continue
          await openSection(reveals, sec)
          await delay(POLL_MS)
          collectCurrent()
        }
        await restore()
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

  async function tryRevealTarget(
    refQuery: string,
    candidates: () => RegistryEntry[],
  ): Promise<RegistryEntry | null> {
    const sorted = liveEntriesSorted(options)
    const sectionParts = refQuery.includes('>')
      ? refQuery.split('>').map(s => s.trim()).filter(Boolean)
      : []

    const findRevealed = async () => {
      const {match} = matchEntries(candidates(), refQuery)
      if (match) return match
      await delay(POLL_MS)
      return matchEntries(candidates(), refQuery).match
    }

    for (const entry of sorted) {
      const cfg = entry.configRef.current
      const reveals = cfg.reveals
      if (!reveals || entry.component === 'menu') continue
      if (cfg.isDisabled?.() || confirmOf(resolveEntryElements(entry))) continue

      if (reveals.getSections) {
        const sections = reveals.getSections()
        const prioritized = sectionParts.length > 1
          ? sections.filter(s => !s.active && matchesWords(s.label, sectionParts[0]!))
          : sections.filter(s => !s.active)
        const prioritizedSet = new Set(prioritized)
        const rest = sections.filter(s => !s.active && !prioritizedSet.has(s))
        if (prioritized.length + rest.length === 0) continue
        const restore = preserveSections(reveals)
        for (const sec of [...prioritized, ...rest]) {
          await openSection(reveals, sec)
          const found = await findRevealed()
          if (found) return found
        }
        await restore()
      } else if (!reveals.isOpen()) {
        if (sectionParts.length > 1 && entry.label && !matchesWords(entry.label, sectionParts[0]!)) {
          continue
        }
        await changeReveal(() => reveals.open(), () => reveals.isOpen())
        const found = await findRevealed()
        if (found) return found
        if (reveals.close) await changeReveal(() => reveals.close!(), () => !reveals.isOpen())
      }
    }
    return null
  }

  async function checkPermission(
    actionObj: AgentAction,
    narrow?: AgentAllowCallback,
  ): Promise<string | undefined> {
    const refusal = actionObj.confirm
      ? `Needs a person: ${actionObj.confirm}`
      : `Action "${actionObj.action}" on "${actionObj.label ?? actionObj.ref}" was refused.`
    if (narrow && !(await narrow(actionObj))) return refusal
    if (options.allow) return (await options.allow(actionObj)) ? undefined : refusal
    return actionObj.confirm ? refusal : undefined
  }

  function visibleInvalid(): AgentInvalidField[] {
    const fields: AgentInvalidField[] = []
    for (const entry of liveEntriesSorted(options)) {
      const message = errorOf(entry, entry.configRef.current.getState())
      if (!message) continue
      fields.push({ref: entry.ref, component: entry.component, label: entry.label, message})
    }
    return fields
  }

  function visibleMessages(): Map<string, AgentMessage> {
    const found = new Map<string, AgentMessage>()
    for (const entry of liveEntriesSorted(options)) {
      const cfg = entry.configRef.current
      const list = cfg.getMessages?.() ?? []
      if (list.length === 0) continue
      const secret = Boolean(cfg.isSecret?.() || isSecretElement(resolveEntryElements(entry)))
      for (const item of list) {
        if (!item.text) continue
        found.set(`${entry.ref}:${item.id ?? ''}:${item.text}`, {
          component: entry.component,
          ...(item.tone ? {tone: item.tone} : {}),
          text: secret ? '[redacted]' : item.text,
        })
      }
    }
    return found
  }

  function pendingEntries(): RegistryEntry[] {
    return liveEntriesSorted(options).filter(e => e.configRef.current.getState().pending === true)
  }

  function trackMessages() {
    let known = new Set(visibleMessages().keys())
    const appeared = new Map<string, AgentMessage>()
    return {
      check: () => {
        const visible = visibleMessages()
        for (const [key, message] of visible) {
          if (!known.has(key)) appeared.set(key, message)
        }
        known = new Set(visible.keys())
      },
      list: () => [...appeared.values()],
    }
  }

  async function settle(before: Set<string>, graceMs: number, onPoll: () => void): Promise<void> {
    const start = Date.now()
    for (;;) {
      onPoll()
      const elapsed = Date.now() - start
      const busy = pendingEntries().some(entry => !before.has(entry.ref))
      if (busy ? elapsed >= settleTimeout : elapsed >= graceMs) break
      await delay(POLL_MS)
    }
    await flushUi()
    onPoll()
  }

  async function waitForTarget(refQuery: string, args: unknown[]): Promise<boolean> {
    const deadline = Date.now() + waitTimeout
    for (;;) {
      const {match, ambiguous} = matchEntries(liveEntriesSorted(options), refQuery)
      const targets = match ? [match] : (ambiguous ?? [])
      if (args.length > 0) {
        if (targets.some(entry => evaluateExpect(entry, args).ok)) return true
      } else if (
        targets.length > 0 ||
        [...visibleMessages().values()].some(message => matchesWords(message.text, refQuery))
      ) {
        return true
      }
      if (Date.now() >= deadline) return false
      await delay(POLL_MS)
    }
  }

  function errorsCausedByPress(
    before: Set<string>,
    pressed: HTMLElement | null | undefined,
  ): AgentInvalidField[] {
    const form =
      pressed instanceof HTMLButtonElement && pressed.type === 'submit' ? pressed.form : null
    return visibleInvalid().filter(field => {
      if (!before.has(`${field.ref}:${field.message}`)) return true
      const entry = store.entries.get(field.ref)
      const element = entry && resolveEntryElement(entry)
      return Boolean(form && element && form.contains(element))
    })
  }

  async function runAct(
    input: {steps: AgentStep[]},
    narrow?: AgentAllowCallback,
  ): Promise<AgentActResult> {
    const changes: AgentChange[] = []
    const steps = input?.steps ?? []
    const messages = trackMessages()

    const finish = (error?: AgentActError): AgentActResult => {
      messages.check()
      const invalid = visibleInvalid()
      const shown = messages.list()
      const pending = pendingEntries().map(entry => entry.label ?? entry.ref)
      return {
        ok: !error,
        changes,
        values: collectValues(),
        ...(error ? {error} : {}),
        ...(invalid.length > 0 ? {invalid} : {}),
        ...(shown.length > 0 ? {messages: shown} : {}),
        ...(pending.length > 0 ? {pending} : {}),
      }
    }

    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i]!
      const args = step.args ?? []
      const fail = (message: string, candidates?: AgentActError['candidates']) =>
        finish({
          step: i,
          ref: step.ref,
          action: step.action,
          message,
          ...(candidates ? {candidates} : {}),
        })

      if (step.action === 'waitFor') {
        if (await waitForTarget(step.ref, args)) {
          messages.check()
          continue
        }
        const expected = args.length > 0 ? ` to match ${JSON.stringify(args[0])}` : ''
        return fail(`Timed out after ${waitTimeout}ms waiting for "${step.ref}"${expected}.`)
      }

      const reachable = () => {
        const live = liveEntriesSorted(options)
        if (step.action === 'expect') return live
        return live.filter(
          e => e.ref === step.ref || Object.keys(e.configRef.current.actions).length > 0,
        )
      }
      let resolution = matchEntries(reachable(), step.ref)

      if (!resolution.match && !resolution.ambiguous) {
        const revealed = await tryRevealTarget(step.ref, reachable)
        if (revealed) {
          resolution = {match: revealed}
        }
      }

      if (resolution.ambiguous) {
        return fail(
          `Ambiguous ref "${step.ref}". Matches: ${resolution.ambiguous
            .map(
              e =>
                `${e.label ?? e.component} (${e.ref}${e.sections?.length ? ` in ${e.sections.join(' > ')}` : ''})`,
            )
            .join(', ')}`,
          resolution.ambiguous.map(candidateSummary),
        )
      }

      const target = resolution.match
      if (!target) {
        const available = reachable()
          .slice(0, 20)
          .map(e => e.label ?? `${e.component}(${e.ref})`)
          .join(', ')
        return fail(`Component "${step.ref}" not found. Available: ${available || 'none'}`)
      }

      const cfg = target.configRef.current
      const meta = refreshEntryMetadata(target)
      const name = target.label ?? target.ref

      if (step.action === 'expect') {
        const check = evaluateExpect(target, args)
        if (!check.ok) return fail(check.message ?? 'Expectation failed')
        continue
      }

      if (cfg.isDisabled?.()) return fail(`"${name}" is disabled.`)
      if (cfg.isReadOnly?.()) return fail(`"${name}" is read-only.`)

      const invalidBefore = new Set(visibleInvalid().map(f => `${f.ref}:${f.message}`))
      const pendingBefore = new Set(pendingEntries().map(entry => entry.ref))
      const failureAfterPress = (pressed: HTMLElement | null | undefined, label: string) => {
        const caused = errorsCausedByPress(invalidBefore, pressed)
        if (caused.length === 0) return undefined
        return `Pressed "${label}", but the page reported errors: ${caused
          .map(f => `${f.label ?? f.ref}: ${f.message}`)
          .join('; ')}`
      }

      if (step.action === 'press' && args.length > 0 && typeof args[0] === 'string') {
        const buttonQuery = args[0]
        const reveals = cfg.reveals
        let openedTemporarily = false

        if (reveals && !reveals.isOpen()) {
          await changeReveal(() => reveals.open(), () => reveals.isOpen())
          openedTemporarily = true
        }
        const closeAgain = async () => {
          if (!openedTemporarily || !reveals?.close) return
          await changeReveal(() => reveals.close!(), () => !reveals.isOpen())
        }

        const freshCfg = target.configRef.current
        const buttons = freshCfg.getButtons?.() ?? []
        const button = findButton(buttons, buttonQuery)

        if (!button) {
          await closeAgain()
          return fail(
            `Button or item "${buttonQuery}" not found in "${name}". Available: ${buttons.map(b => b.label).join(', ') || 'none'}`,
          )
        }

        const refusal = await checkPermission(
          {
            ref: target.ref,
            component: target.component,
            label: target.label,
            row: target.row,
            action: 'press',
            args: [button.label],
            confirm: confirmOf([...meta.elements, button.element]),
          },
          narrow,
        )
        if (refusal) {
          await closeAgain()
          return fail(refusal)
        }

        const beforeState = sanitizeState(freshCfg.getState(), meta.secret)
        await runAsAgent(() => button.press())
        await flushUi()
        await settle(pendingBefore, PRESS_GRACE_MS, messages.check)
        const afterState = sanitizeState(target.configRef.current.getState(), meta.secret)
        recordStateDiff(target, beforeState, afterState, changes, 'press', button.label)
        const failure = failureAfterPress(button.element, button.label)
        if (failure) return fail(failure)
        continue
      }

      const fn = cfg.actions[step.action]
      if (typeof fn !== 'function') {
        return fail(
          `Action "${step.action}" is not available on "${name}". Available: ${Object.keys(cfg.actions).join(', ') || 'none'}`,
        )
      }

      const refusal = await checkPermission(
        {
          ref: target.ref,
          component: target.component,
          label: target.label,
          row: target.row,
          action: step.action,
          args,
          confirm: meta.confirm,
        },
        narrow,
      )
      if (refusal) return fail(refusal)

      const beforeState = sanitizeState(cfg.getState(), meta.secret)
      try {
        const {result, canceled} = await runAsAgent(() => fn(...args))
        await flushUi()
        if (canceled) return fail(`Change on "${name}" was canceled by the application.`)
        if (result === false) {
          return fail(describeRejection(cfg, name, step.action, args))
        }
        await settle(pendingBefore, step.action === 'press' ? PRESS_GRACE_MS : 0, messages.check)
      } catch (err) {
        return fail(err instanceof Error ? err.message : String(err))
      }

      const afterState = sanitizeState(target.configRef.current.getState(), meta.secret)
      recordStateDiff(target, beforeState, afterState, changes, step.action)
      if (step.action === 'press') {
        const failure = failureAfterPress(meta.element, name)
        if (failure) return fail(failure)
      }
    }

    return finish()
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
  options: {allow?: AgentAllowCallback} = {},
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
            readOnlyHint: tool.name === 'snapshot',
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
