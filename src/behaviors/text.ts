import * as React from 'react'

export interface FuzzyMatch {
  score: number
  ranges: Array<[number, number]>
}

function fold(str: string): string {
  return str
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function fuzzyScore(query: string, target: string): FuzzyMatch | null {
  const q = fold(query).trim()
  if (!q) return {score: 1, ranges: []}
  const t = fold(target)
  if (!t) return null

  let qi = 0
  let score = 0
  let consecutive = 0
  const indices: number[] = []

  for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
    if (t[ti] === q[qi]) {
      indices.push(ti)
      consecutive += 1
      let bonus = 1 + consecutive * 2
      if (ti === 0) {
        bonus += 10
      } else {
        const prev = t[ti - 1]!
        if (prev === ' ' || prev === '-' || prev === '_' || prev === '/' || prev === '.') {
          bonus += 7
        }
      }
      score += bonus
      qi += 1
    } else {
      consecutive = 0
    }
  }

  if (qi < q.length) return null

  if (t === q) score += 40
  else if (t.startsWith(q)) score += 20
  score -= (t.length - q.length) * 0.1

  const ranges: Array<[number, number]> = []
  for (const idx of indices) {
    const last = ranges[ranges.length - 1]
    if (last && last[1] === idx) {
      last[1] = idx + 1
    } else {
      ranges.push([idx, idx + 1])
    }
  }

  return {score, ranges}
}

export interface RankedMatch<T> {
  item: T
  score: number
  ranges: Array<[number, number]>
}

export function rankMatches<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string | string[],
): RankedMatch<T>[] {
  const trimmed = query.trim()
  if (!trimmed) {
    return items.map(item => ({item, score: 0, ranges: []}))
  }

  const ranked: RankedMatch<T>[] = []
  for (const item of items) {
    const raw = getText(item)
    const texts = Array.isArray(raw) ? raw : [raw]
    let best: FuzzyMatch | null = null
    for (let i = 0; i < texts.length; i += 1) {
      const m = fuzzyScore(trimmed, texts[i]!)
      if (!m) continue
      const weighted = i === 0 ? m.score : m.score * 0.85
      if (!best || weighted > best.score) {
        best = {score: weighted, ranges: i === 0 ? m.ranges : []}
      }
    }
    if (best) {
      ranked.push({item, score: best.score, ranges: best.ranges})
    }
  }

  ranked.sort((a, b) => b.score - a.score)
  return ranked
}

export interface UseTypeaheadOptions<T> {
  items: readonly T[]
  getLabel: (item: T) => string
  isDisabled?: (item: T) => boolean
  currentIndex?: number
  timeout?: number
  onMatch: (index: number, item: T) => void
}

export function useTypeahead<T>({
  items,
  getLabel,
  isDisabled,
  currentIndex = -1,
  timeout = 600,
  onMatch,
}: UseTypeaheadOptions<T>) {
  const bufferRef = React.useRef('')
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const onKeyDown = React.useCallback(
    (event: React.KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key.length !== 1) return
      if (event.key === ' ' && bufferRef.current.length === 0) return

      if (timerRef.current) clearTimeout(timerRef.current)
      bufferRef.current = `${bufferRef.current}${event.key.toLowerCase()}`
      timerRef.current = setTimeout(() => {
        bufferRef.current = ''
      }, timeout)

      const query = bufferRef.current
      const start = currentIndex >= 0 ? (currentIndex + 1) % Math.max(1, items.length) : 0

      for (let offset = 0; offset < items.length; offset += 1) {
        const idx = (start + offset) % items.length
        const item = items[idx]!
        if (isDisabled?.(item)) continue
        if (fold(getLabel(item)).startsWith(fold(query))) {
          onMatch(idx, item)
          return
        }
      }
    },
    [items, getLabel, isDisabled, currentIndex, timeout, onMatch],
  )

  return {onKeyDown}
}
