import type {ChangeSource, ObservedChange} from '../utils/agent-registry'
import {observe} from './observe'
import type {AgentBridge} from './bridge'

export interface HistoryEntry {
  id: string
  ref: string
  component: string
  label: string
  key: string
  value: unknown
  previous: unknown
  source: ChangeSource
  reason: string
  reverted?: boolean
  redacted?: boolean
  timestamp: number
}

export interface HistoryOptions {
  within?: Element | (() => Element | null | undefined)
  keys?: string[]
  coalesce?: boolean
  maxEntries?: number
}

export interface AgentHistory {
  entries: () => HistoryEntry[]
  canUndo: () => boolean
  canRedo: () => boolean
  undo: () => Promise<{ok: boolean; entry?: HistoryEntry; skipped?: boolean}>
  redo: () => Promise<{ok: boolean; entry?: HistoryEntry; skipped?: boolean}>
  undoSource: (source: ChangeSource) => Promise<{reverted: HistoryEntry[]; skipped: HistoryEntry[]}>
  describe: (entry: HistoryEntry) => string
  clear: () => void
  destroy: () => void
}

const DEFAULT_KEYS = ['value', 'checked', 'pressed', 'page', 'open']

function actionForKey(key: string): string {
  return `set${key[0]!.toUpperCase()}${key.slice(1)}`
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(', ') || 'none'
  if (typeof value === 'object' && value !== null) return JSON.stringify(value)
  return String(value)
}

export function describeHistoryEntry(entry: HistoryEntry): string {
  const actor = entry.source === 'agent' ? 'Agent' : entry.source === 'programmatic' ? 'App' : 'You'
  return `${actor} set ${entry.label} to ${formatValue(entry.value)}`
}

export function createHistory(agent: AgentBridge, options: HistoryOptions = {}): AgentHistory {
  const keys = options.keys ?? DEFAULT_KEYS
  const coalesce = options.coalesce ?? true
  const maxEntries = options.maxEntries ?? 200
  let log: HistoryEntry[] = []
  let cursor = 0
  let seq = 0
  let replaying = false

  const unsub = observe(
    (change: ObservedChange) => {
      if (replaying) return
      if (cursor < log.length) {
        log = log.slice(0, cursor)
      }
      const prev = log[log.length - 1]
      if (
        coalesce &&
        prev &&
        !prev.reverted &&
        prev.ref === change.ref &&
        prev.key === change.key &&
        prev.source === change.source &&
        Date.now() - prev.timestamp < 800
      ) {
        prev.value = change.value
        prev.reason = change.reason
        prev.timestamp = Date.now()
        if (change.redacted) prev.redacted = true
        return
      }
      seq += 1
      log.push({
        id: `h${seq}`,
        ref: change.ref,
        component: change.component,
        label: change.label ?? change.component,
        key: change.key,
        value: change.value,
        previous: change.previous,
        source: change.source,
        reason: change.reason,
        redacted: change.redacted,
        timestamp: Date.now(),
      })
      if (log.length > maxEntries) {
        log = log.slice(log.length - maxEntries)
      }
      cursor = log.length
    },
    {within: options.within, keys},
  )

  async function applyEntry(entry: HistoryEntry, targetValue: unknown): Promise<boolean> {
    if (entry.redacted) return false
    replaying = true
    try {
      const res = await agent.act({
        steps: [{ref: entry.ref, action: actionForKey(entry.key), args: [targetValue]}],
      })
      return res.ok
    } finally {
      replaying = false
    }
  }

  return {
    entries: () => log.slice(0, cursor).map(item => ({...item})),
    canUndo: () => cursor > 0,
    canRedo: () => cursor < log.length,
    undo: async () => {
      if (cursor <= 0) return {ok: false}
      const entry = log[cursor - 1]!
      cursor -= 1
      if (entry.redacted) {
        return {ok: false, entry, skipped: true}
      }
      const ok = await applyEntry(entry, entry.previous)
      if (ok) entry.reverted = true
      return {ok, entry}
    },
    redo: async () => {
      if (cursor >= log.length) return {ok: false}
      const entry = log[cursor]!
      cursor += 1
      if (entry.redacted) {
        return {ok: false, entry, skipped: true}
      }
      const ok = await applyEntry(entry, entry.value)
      if (ok) entry.reverted = false
      return {ok, entry}
    },
    undoSource: async (source: ChangeSource) => {
      const reverted: HistoryEntry[] = []
      const skipped: HistoryEntry[] = []
      const seenKey = new Set<string>()
      for (let i = cursor - 1; i >= 0; i -= 1) {
        const entry = log[i]!
        if (entry.source !== source || entry.reverted) continue
        const dedupe = `${entry.ref}:${entry.key}`
        if (seenKey.has(dedupe)) {
          entry.reverted = true
          reverted.push(entry)
          continue
        }
        seenKey.add(dedupe)
        if (entry.redacted) {
          skipped.push(entry)
          continue
        }
        const ok = await applyEntry(entry, entry.previous)
        if (ok) {
          entry.reverted = true
          reverted.push(entry)
        } else {
          skipped.push(entry)
        }
      }
      return {reverted, skipped}
    },
    describe: describeHistoryEntry,
    clear: () => {
      log = []
      cursor = 0
    },
    destroy: () => {
      unsub()
    },
  }
}
