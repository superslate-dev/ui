export {
  fuzzyScore,
  rankMatches,
  useTypeahead,
  type FuzzyMatch,
  type RankedMatch,
  type UseTypeaheadOptions,
} from './behaviors/text'

export {
  spatialMove,
  useFocusRecovery,
  useRovingFocus,
  type RovingOrientation,
  type SpatialDirection,
  type SpatialRect,
  type UseRovingFocusOptions,
} from './behaviors/focus'

export {
  formatShortcut,
  useDismissableLayer,
  useHotkeys,
  type HotkeyBinding,
  type UseDismissableLayerOptions,
} from './behaviors/layer'

export {
  announce,
  clearAnnouncements,
  getRecentAnnouncements,
  type AnnouncePriority,
} from './behaviors/announce'
