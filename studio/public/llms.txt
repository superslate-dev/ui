# @superslate/ui (v0.2.0)

> Accessible React 19 UI primitives built on Zag.js state machines, plain CSS Modules, OKLCH semantic tokens, composable headless behaviors, and a built-in runtime Agent Bridge + WebMCP adapter. Zero Tailwind required.

Use as an npm library (`npm install @superslate/ui`) or copy source directly into your repo (`npx @superslate/ui add <component>`).

## Guides

- [Agents & WebMCP](/ui/docs/agents.md): `createAgent`, `snapshot`, `query`, `act`, `agentTools`, `registerTools` (WebMCP), `data-agent-confirm` / `data-agent-hidden` / `data-agent-secret`, `observe`, `createHistory`, and custom controls via `useAgentControl`
- [Composable Behaviors](/ui/docs/behaviors.md): `@superslate/ui/behaviors` — `fuzzyScore`, `rankMatches`, `useTypeahead`, `useRovingFocus`, `spatialMove`, `useFocusRecovery`, `useDismissableLayer`, `useHotkeys`, `formatShortcut`, `announce`
- [Testing Kit](/ui/docs/testing.md): `@superslate/ui/testing` — `checkPattern` (WAI-ARIA audit), `assertAgentReady`, keyboard/DOM test helpers

## Interactive Primitives (22)

- [Accordion](/ui/docs/components/accordion.md) (`accordion`, `@zag-js/accordion`): Vertically stacked disclosure sections powered by Zag.js. Actions: `setValue`, `expand`, `collapse`.
- [Alert Dialog](/ui/docs/components/alert-dialog.md) (`alert-dialog`, `@zag-js/dialog`): Blocking confirmation modal with role="alertdialog", focus trapping, and agent confirmation support. Actions: `setOpen`, `press`.
- [Checkbox](/ui/docs/components/checkbox.md) (`checkbox`, `@zag-js/checkbox`): Accessible checkbox supporting controlled, uncontrolled, and indeterminate states. Actions: `setChecked`.
- [Collapsible](/ui/docs/components/collapsible.md) (`collapsible`, `@zag-js/collapsible`): Single-section disclosure panel with animated indicator and automatic agent reveal. Actions: `setOpen`.
- [Combobox](/ui/docs/components/combobox.md) (`combobox`, `@zag-js/combobox`): Searchable autocomplete selector with single/multi-select, clear trigger, and Field wiring. Actions: `setValue`, `setInputValue`, `clear`, `setOpen`.
- [Command](/ui/docs/components/command.md) (`command`, behaviors): Fuzzy-ranked command palette built on @superslate/ui/behaviors with keyboard navigation and screen-reader announcements. Actions: `setQuery`, `clear`, `run`.
- [Dialog](/ui/docs/components/dialog.md) (`dialog`, `@zag-js/dialog`): Accessible modal dialog with portal rendering, backdrop, focus trap, and Escape dismissal. Actions: `setOpen`, `press`.
- [Drawer](/ui/docs/components/drawer.md) (`drawer`, `@zag-js/dialog`): Edge-anchored slide-over panel supporting right, left, and bottom sheets. Actions: `setOpen`, `press`.
- [Menu](/ui/docs/components/menu.md) (`menu`, `@zag-js/menu`): Dropdown action menu with arrow-key navigation, groups, shortcuts, row-scoped agent resolution, and destructive items. Actions: `setOpen`, `press`.
- [Number Input](/ui/docs/components/number-input.md) (`number-input`, `@zag-js/number-input`): Bounded numeric input with increment/decrement steppers, min/max clamping, and Field wiring. Actions: `setValue`, `increment`, `decrement`, `clear`.
- [Pagination](/ui/docs/components/pagination.md) (`pagination`, `@zag-js/pagination`): Page-range navigation bar with automatic ellipsis calculation and keyboard focus. Actions: `setPage`, `nextPage`, `prevPage`.
- [Pin Input](/ui/docs/components/pin-input.md) (`pin-input`, `@zag-js/pin-input`): Multi-slot OTP / verification code input with paste handling and automatic agent secret redaction. Actions: `setValue`, `clear`.
- [Popover](/ui/docs/components/popover.md) (`popover`, `@zag-js/popover`): Floating surface anchored to a trigger with arrow support and click-outside dismissal. Actions: `setOpen`, `press`.
- [Progress](/ui/docs/components/progress.md) (`progress`, `@zag-js/progress`): Determinate and indeterminate linear progress meter with semantic status variants.
- [Radio Group](/ui/docs/components/radio-group.md) (`radio-group`, `@zag-js/radio-group`): Single-choice radio group with arrow-key roving selection and option descriptions. Actions: `setValue`, `clear`.
- [Select](/ui/docs/components/select.md) (`select`, `@zag-js/select`): Custom listbox selector with single and multi-select, typeahead search, and Field wiring. Actions: `setValue`, `clear`, `setOpen`.
- [Slider](/ui/docs/components/slider.md) (`slider`, `@zag-js/slider`): Single or range value slider with keyboard stepping, min/max bounds, and formatted readout. Actions: `setValue`, `increment`, `decrement`.
- [Switch](/ui/docs/components/switch.md) (`switch`, `@zag-js/switch`): Binary toggle switch with sm, md, and lg sizes plus label and description. Actions: `setChecked`.
- [Tabs](/ui/docs/components/tabs.md) (`tabs`, `@zag-js/tabs`): Horizontal or vertical tabbed panels in line and pill styles with roving focus and automatic agent reveal. Actions: `setValue`.
- [Tags Input](/ui/docs/components/tags-input.md) (`tags-input`, `@zag-js/tags-input`): Multi-value chip input with inline editing, keyboard deletion, and max tag bounds. Actions: `setValue`, `add`, `remove`, `clear`.
- [Toast](/ui/docs/components/toast.md) (`toast`, `@zag-js/toast`): Stacking notification toasts powered by Zag.js with pause-on-hover and action buttons. Actions: `dismiss`.
- [Tooltip](/ui/docs/components/tooltip.md) (`tooltip`, `@zag-js/tooltip`): Hover and focus hint anchored to any trigger with configurable delay and arrow. Actions: `close`.

## Core Form & Presentation Primitives (13)

- [Alert](/ui/docs/components/alert.md) (`alert`): Inline feedback callout with semantic status variants and optional dismiss trigger. Actions: `dismiss`, `close`.
- [Avatar](/ui/docs/components/avatar.md) (`avatar`): User or entity thumbnail with image fallback, deterministic OKLCH initials, and status dot.
- [Badge](/ui/docs/components/badge.md) (`badge`): Compact status and category tag with semantic color tokens.
- [Breadcrumb](/ui/docs/components/breadcrumb.md) (`breadcrumb`): Semantic hierarchical trail with aria-current page indicator.
- [Button](/ui/docs/components/button.md) (`button`): Action trigger with six variants, four sizes, icon slots, loading spinner, and agent press integration. Actions: `press`.
- [Card](/ui/docs/components/card.md) (`card`): Structured surface container with header, action, content, and footer slots.
- [Empty State](/ui/docs/components/empty-state.md) (`empty-state`): Zero-data placeholder with optional icon, guidance copy, and primary action.
- [Field](/ui/docs/components/field.md) (`field`): Form field wrapper that automatically wires label, description, and error ARIA ids.
- [Input](/ui/docs/components/input.md) (`input`): Text Input and Textarea controls with prefix/suffix slots, Field integration, and automatic password redaction. Actions: `setValue`, `clear`.
- [Kbd](/ui/docs/components/kbd.md) (`kbd`): Monospace keyboard shortcut keycap.
- [Separator](/ui/docs/components/separator.md) (`separator`): Horizontal or vertical hairline divider with optional semantic separator role.
- [Skeleton](/ui/docs/components/skeleton.md) (`skeleton`): Pulsing loading placeholder in rect, text, and circle variants.
- [Spinner](/ui/docs/components/spinner.md) (`spinner`): Accessible status spinner with screen-reader label.

## Machine-Readable Registry & Skill

- Registry JSON: https://superslate.dev/ui/r/registry.json
- Agent Skill: `npx skills add superslate-dev/ui --skill superslate-ui`
