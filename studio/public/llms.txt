# @superslate/ui (v0.3.0)

> Accessible React 19 UI primitives built on Zag.js state machines, plain CSS Modules, OKLCH semantic tokens, composable headless behaviors, and a built-in runtime Agent Bridge + WebMCP adapter. Zero Tailwind required.

Use as an npm library (`npm install @superslate/ui`) or copy the code into your repo (`npx @superslate/ui add <component>`). Every component page has a complete example, the prop types, and the behavior that is easy to get wrong.

## Guides

- [Agents & WebMCP](https://superslate.dev/ui/docs/agents.md): `createAgent`, `snapshot`, `query`, `act`, `agentTools`, `registerTools` (WebMCP), `data-agent-confirm` / `data-agent-hidden` / `data-agent-secret`, `observe`, `createHistory`, and custom controls via `useAgentControl`
- [Composable Behaviors](https://superslate.dev/ui/docs/behaviors.md): `@superslate/ui/behaviors`: `fuzzyScore`, `rankMatches`, `useTypeahead`, `useRovingFocus`, `spatialMove`, `useFocusRecovery`, `useDismissableLayer`, `useHotkeys`, `formatShortcut`, `announce`
- [Testing Kit](https://superslate.dev/ui/docs/testing.md): `@superslate/ui/testing`: `checkPattern` (WAI-ARIA audit), `assertAgentReady`, keyboard/DOM test helpers

## Interactive Primitives (22)

- [Accordion](https://superslate.dev/ui/docs/components/accordion.md) (`accordion`, `@zag-js/accordion`): Vertically stacked disclosure sections powered by Zag.js. Actions: `setValue`, `expand`, `collapse`.
- [Alert Dialog](https://superslate.dev/ui/docs/components/alert-dialog.md) (`alert-dialog`, `@zag-js/dialog`): Blocking confirmation modal with role="alertdialog", focus trapping, and agent confirmation support. Actions: `setOpen`, `press`.
- [Checkbox](https://superslate.dev/ui/docs/components/checkbox.md) (`checkbox`, `@zag-js/checkbox`): Accessible checkbox supporting controlled, uncontrolled, and indeterminate states. Actions: `setChecked`.
- [Collapsible](https://superslate.dev/ui/docs/components/collapsible.md) (`collapsible`, `@zag-js/collapsible`): Single-section disclosure panel with animated indicator and automatic agent reveal. Actions: `setOpen`.
- [Combobox](https://superslate.dev/ui/docs/components/combobox.md) (`combobox`, `@zag-js/combobox`): Searchable autocomplete selector with single/multi-select, clear trigger, and Field wiring. Actions: `setValue`, `setInputValue`, `clear`, `setOpen`.
- [Command](https://superslate.dev/ui/docs/components/command.md) (`command`, behaviors): Fuzzy-ranked command palette built on @superslate/ui/behaviors with keyboard navigation and screen-reader announcements. Actions: `setQuery`, `clear`, `run`.
- [Dialog](https://superslate.dev/ui/docs/components/dialog.md) (`dialog`, `@zag-js/dialog`): Accessible modal dialog with portal rendering, backdrop, focus trap, and Escape dismissal. Actions: `setOpen`, `press`.
- [Drawer](https://superslate.dev/ui/docs/components/drawer.md) (`drawer`, `@zag-js/dialog`): Edge-anchored slide-over panel supporting right, left, and bottom sheets. Actions: `setOpen`, `press`.
- [Menu](https://superslate.dev/ui/docs/components/menu.md) (`menu`, `@zag-js/menu`): Dropdown action menu with arrow-key navigation, groups, shortcuts, row-scoped agent resolution, and destructive items. Actions: `setOpen`, `press`.
- [Number Input](https://superslate.dev/ui/docs/components/number-input.md) (`number-input`, `@zag-js/number-input`): Bounded numeric input with increment/decrement steppers, min/max clamping, and Field wiring. Actions: `setValue`, `increment`, `decrement`, `clear`.
- [Pagination](https://superslate.dev/ui/docs/components/pagination.md) (`pagination`, `@zag-js/pagination`): Page-range navigation bar with automatic ellipsis calculation and keyboard focus. Actions: `setPage`, `nextPage`, `prevPage`.
- [Pin Input](https://superslate.dev/ui/docs/components/pin-input.md) (`pin-input`, `@zag-js/pin-input`): Multi-slot OTP / verification code input with paste handling and automatic agent secret redaction. Actions: `setValue`, `clear`.
- [Popover](https://superslate.dev/ui/docs/components/popover.md) (`popover`, `@zag-js/popover`): Floating surface anchored to a trigger with arrow support and click-outside dismissal. Actions: `setOpen`, `press`.
- [Progress](https://superslate.dev/ui/docs/components/progress.md) (`progress`, `@zag-js/progress`): Determinate and indeterminate linear progress meter with semantic status variants.
- [Radio Group](https://superslate.dev/ui/docs/components/radio-group.md) (`radio-group`, `@zag-js/radio-group`): Single-choice radio group with arrow-key roving selection and option descriptions. Actions: `setValue`, `clear`.
- [Select](https://superslate.dev/ui/docs/components/select.md) (`select`, `@zag-js/select`): Custom listbox selector with single and multi-select, typeahead search, and Field wiring. Actions: `setValue`, `clear`, `setOpen`.
- [Slider](https://superslate.dev/ui/docs/components/slider.md) (`slider`, `@zag-js/slider`): Single or range value slider with keyboard stepping, min/max bounds, and formatted readout. Actions: `setValue`, `increment`, `decrement`.
- [Switch](https://superslate.dev/ui/docs/components/switch.md) (`switch`, `@zag-js/switch`): Binary toggle switch with sm, md, and lg sizes plus label and description. Actions: `setChecked`.
- [Tabs](https://superslate.dev/ui/docs/components/tabs.md) (`tabs`, `@zag-js/tabs`): Horizontal or vertical tabbed panels in line and pill styles with roving focus and automatic agent reveal. Actions: `setValue`.
- [Tags Input](https://superslate.dev/ui/docs/components/tags-input.md) (`tags-input`, `@zag-js/tags-input`): Multi-value chip input with inline editing, keyboard deletion, and max tag bounds. Actions: `setValue`, `add`, `remove`, `clear`.
- [Toast](https://superslate.dev/ui/docs/components/toast.md) (`toast`, `@zag-js/toast`): Stacking notification toasts powered by Zag.js with pause-on-hover and action buttons. Actions: `dismiss`.
- [Tooltip](https://superslate.dev/ui/docs/components/tooltip.md) (`tooltip`, `@zag-js/tooltip`): Hover and focus hint anchored to any trigger with configurable delay and arrow. Actions: `close`.

## Core Form & Presentation Primitives (14)

- [Alert](https://superslate.dev/ui/docs/components/alert.md) (`alert`): Inline feedback callout with semantic status variants and optional dismiss trigger. Actions: `dismiss`, `close`.
- [Avatar](https://superslate.dev/ui/docs/components/avatar.md) (`avatar`): User or entity thumbnail with image fallback, deterministic OKLCH initials, and status dot.
- [Badge](https://superslate.dev/ui/docs/components/badge.md) (`badge`): Compact status and category tag with semantic color tokens.
- [Breadcrumb](https://superslate.dev/ui/docs/components/breadcrumb.md) (`breadcrumb`): Semantic hierarchical trail with aria-current page indicator.
- [Button](https://superslate.dev/ui/docs/components/button.md) (`button`): Action trigger with six variants, four sizes, icon slots, loading spinner, and agent press integration. Actions: `press`.
- [Card](https://superslate.dev/ui/docs/components/card.md) (`card`): Structured surface container with header, action, content, and footer slots.
- [Empty State](https://superslate.dev/ui/docs/components/empty-state.md) (`empty-state`): Zero-data placeholder with optional icon, guidance copy, and primary action.
- [Field](https://superslate.dev/ui/docs/components/field.md) (`field`): Form field wrapper that automatically wires label, description, and error ARIA ids.
- [Input](https://superslate.dev/ui/docs/components/input.md) (`input`): Text Input and Textarea controls with prefix/suffix slots, Field integration, and automatic password redaction. Actions: `setValue`, `clear`.
- [Kbd](https://superslate.dev/ui/docs/components/kbd.md) (`kbd`): Monospace keyboard shortcut keycap.
- [Separator](https://superslate.dev/ui/docs/components/separator.md) (`separator`): Horizontal or vertical hairline divider with optional semantic separator role.
- [Skeleton](https://superslate.dev/ui/docs/components/skeleton.md) (`skeleton`): Pulsing loading placeholder in rect, text, and circle variants.
- [Spinner](https://superslate.dev/ui/docs/components/spinner.md) (`spinner`): Accessible status spinner with screen-reader label.
- [Table](https://superslate.dev/ui/docs/components/table.md) (`table`): Semantic data table with sortable headers, sticky header, row selection styling, and keyboard-scrollable overflow. Actions: `setValue`, `press`.

## Machine-Readable Registry & Skill

- Registry JSON: https://superslate.dev/ui/r/registry.json
- Agent Skill: `npx skills add superslate-dev/ui --skill superslate-ui`
