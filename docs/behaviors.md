# Composable Headless Behaviors (`@superslate/ui/behaviors`)

Zero-dependency interaction primitives for building bespoke UI components that standard libraries do not ship (icon pickers, kanban boards, spatial grids, command palettes, custom toolbars).

## Text & Ranking
- `fuzzyScore(query, target)` — diacritic- and case-insensitive fuzzy scoring with match highlight `ranges`.
- `rankMatches(items, query, getText)` — ranks an array of items across primary and keyword fields.
- `useTypeahead({items, getLabel, onMatch, timeout?})` — prefix typeahead keyboard handler with automatic buffer reset.

## Focus & Spatial Navigation
- `useRovingFocus({count, orientation?, loop?, isItemDisabled?})` — single Tab-stop roving `tabIndex` with Arrow/Home/End keys and automatic RTL awareness.
- `spatialMove(rects, currentIndex, direction)` — 2D layout-aware nearest-neighbor navigation for responsive grids and canvases.
- `useFocusRecovery(containerRef, fallbackRef)` — restores focus to a fallback element when the focused item is removed from DOM.

## Layers, Hotkeys & Announcements
- `useDismissableLayer({open, onDismiss, containerRef, closeOnEscape?, closeOnInteractOutside?})` — top-of-stack Escape and outside-pointer dismissal.
- `useHotkeys(bindings, enabled?)` & `formatShortcut(shortcut, platform?)` — platform-aware shortcuts like `"$mod+k"` that ignore editable inputs by default.
- `announce(message, priority?)` — singleton ARIA live-region screen-reader announcer (`'polite' | 'assertive'`).
