import * as React from 'react'
import {announce} from '../../behaviors/announce'
import {rankMatches} from '../../behaviors/text'
import {
  createChangeDetails,
  useAgentControl,
  type ChangeDetails,
} from '../../utils/agent-registry'
import {cn} from '../../utils/cn'
import {SearchIcon} from '../../utils/icons'
import classes from './command.module.css'

export interface CommandItem {
  value: string
  label: string
  group?: string
  keywords?: string[]
  shortcut?: string
  disabled?: boolean
  onSelect?: () => void
}

export interface CommandProps {
  items: CommandItem[]
  onSelect?: (item: CommandItem, details: ChangeDetails) => void
  placeholder?: string
  emptyText?: string
  label?: string
  'aria-label'?: string
  className?: string
}

export function Command({
  items,
  onSelect,
  placeholder = 'Type a command or search…',
  emptyText = 'No commands found.',
  label = 'Command menu',
  'aria-label': ariaLabel,
  className,
}: CommandProps) {
  const [query, setQuery] = React.useState('')
  const [activeIdx, setActiveIdx] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const listId = React.useId()

  const ranked = React.useMemo(
    () =>
      rankMatches(items, query, item => [
        item.label,
        item.value,
        ...(item.keywords ?? []),
        ...(item.group ? [item.group] : []),
      ]),
    [items, query],
  )

  const enabledIndices = React.useMemo(
    () => ranked.map((r, i) => (r.item.disabled ? -1 : i)).filter(i => i >= 0),
    [ranked],
  )

  const firstEnabledIdx = enabledIndices[0] ?? -1

  React.useEffect(() => {
    setActiveIdx(firstEnabledIdx)
  }, [query, firstEnabledIdx])

  React.useEffect(() => {
    if (!query.trim()) return
    announce(
      ranked.length === 0
        ? emptyText
        : `${ranked.length} ${ranked.length === 1 ? 'command' : 'commands'} found`,
    )
  }, [query, ranked.length, emptyText])

  const executeItem = React.useCallback(
    (item: CommandItem) => {
      if (item.disabled) return false
      const details = createChangeDetails()
      item.onSelect?.()
      onSelect?.(item, details)
      if (details.isCanceled()) return false
      return true
    },
    [onSelect],
  )

  const agent = useAgentControl({
    component: 'command',
    elementRef: rootRef,
    getLabel: () => ariaLabel ?? label,
    getState: () => ({query}),
    getItems: () =>
      items.map(i => ({value: i.value, label: i.label, disabled: i.disabled})),
    actions: {
      setQuery: (next: unknown) => {
        setQuery(String(next ?? ''))
        return true
      },
      clear: () => {
        setQuery('')
        return true
      },
      run: (target: unknown) => {
        const str = String(target ?? '').trim()
        const lower = str.toLowerCase()
        const found =
          items.find(i => !i.disabled && i.value === str) ??
          items.find(i => !i.disabled && i.label.toLowerCase() === lower) ??
          items.find(i => !i.disabled && i.label.toLowerCase().includes(lower))
        if (!found) return false
        const ok = executeItem(found)
        if (ok) agent.emit('run', found.value, undefined, 'command-run')
        return ok
      },
    },
  })

  const grouped = React.useMemo(() => {
    const map = new Map<string, Array<{item: CommandItem; flatIndex: number}>>()
    ranked.forEach((entry, flatIndex) => {
      const groupName = entry.item.group ?? ''
      const arr = map.get(groupName) ?? []
      arr.push({item: entry.item, flatIndex})
      map.set(groupName, arr)
    })
    return [...map.entries()]
  }, [ranked])

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = event => {
    if (enabledIndices.length === 0) return
    const pos = enabledIndices.indexOf(activeIdx)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = enabledIndices[(pos + 1) % enabledIndices.length]!
      setActiveIdx(next)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const prev = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]!
      setActiveIdx(prev)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIdx(enabledIndices[0]!)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIdx(enabledIndices[enabledIndices.length - 1]!)
    } else if (event.key === 'Enter' && activeIdx >= 0) {
      event.preventDefault()
      const entry = ranked[activeIdx]
      if (entry) executeItem(entry.item)
    } else if (event.key === 'Escape' && query) {
      event.preventDefault()
      setQuery('')
    }
  }

  const activeDescendant =
    activeIdx >= 0 && ranked[activeIdx] ? `${listId}-opt-${ranked[activeIdx]!.item.value}` : undefined

  return (
    <div
      ref={rootRef}
      data-ss-ui="command"
      className={cn(classes.root, className)}
    >
      <div className={classes.inputRow}>
        <SearchIcon size={15} className={classes.searchIcon} />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeDescendant}
          aria-label={ariaLabel ?? label}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={classes.input}
        />
      </div>
      <div
        id={listId}
        role="listbox"
        aria-label={ariaLabel ?? label}
        className={classes.list}
      >
        {ranked.length === 0 ? (
          <div className={classes.empty}>{emptyText}</div>
        ) : (
          grouped.map(([groupName, entries]) => (
            <div key={groupName || '__default'} role="group" aria-label={groupName || undefined} className={classes.group}>
              {groupName && <div className={classes.groupLabel}>{groupName}</div>}
              {entries.map(({item, flatIndex}) => {
                const isHighlighted = flatIndex === activeIdx
                return (
                  <div
                    key={item.value}
                    id={`${listId}-opt-${item.value}`}
                    role="option"
                    aria-selected={isHighlighted}
                    aria-disabled={item.disabled || undefined}
                    data-highlighted={isHighlighted || undefined}
                    data-disabled={item.disabled || undefined}
                    className={classes.item}
                    onMouseEnter={() => {
                      if (!item.disabled) setActiveIdx(flatIndex)
                    }}
                    onClick={() => executeItem(item)}
                  >
                    <span className={classes.itemLabel}>{item.label}</span>
                    {item.shortcut && <kbd className={classes.shortcut}>{item.shortcut}</kbd>}
                  </div>
                )
              })}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
