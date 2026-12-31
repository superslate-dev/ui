# Compose an Interface

## Install or copy source

- **npm package:**
  ```bash
  npm install @superslate/ui
  ```
  Import `@superslate/ui/styles.css` once at the application entry (and optionally `@superslate/ui/themes.css` for `data-ui-theme="cobalt"` or `"stone"`).

- **Copy source (CLI):**
  ```bash
  npx @superslate/ui init --with-agent
  npx @superslate/ui add button field input select combobox dialog alert-dialog tabs switch
  ```

## Primitive inventory (35)

| Category | Primitives |
| --- | --- |
| **Overlays & disclosure** | `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Tooltip`, `Menu`, `Accordion`, `Collapsible` |
| **Selection & navigation** | `Select`, `Combobox`, `Command`, `Tabs`, `RadioGroup`, `Pagination`, `Breadcrumb` |
| **Forms & inputs** | `Field`, `Input`, `Textarea`, `Checkbox`, `Switch`, `Slider`, `NumberInput`, `PinInput`, `TagsInput`, `Button` |
| **Feedback & presentation** | `Alert`, `Toaster`/`toaster`, `Progress`, `Badge`, `Avatar`, `Card`, `EmptyState`, `Kbd`, `Separator`, `Skeleton`, `Spinner` |

## Styling conventions

- Target `data-ss-ui="<name>"`, `data-state`, `data-variant`, `data-size`, `data-invalid`, `data-disabled`, and `data-highlighted` rather than internal class names.
- Never hardcode hex colors for surfaces or text; use semantic tokens (`var(--background)`, `var(--card)`, `var(--foreground)`, `var(--muted-foreground)`, `var(--border)`, `var(--primary)`, `var(--destructive)`).
- `Field.Error` always shows its children, so render it only when there is an error.
- There is no table component. Use a plain `<table>`, and agents will read each row's text.
- Always wrap form inputs (`Input`, `Textarea`, `Select`, `Combobox`, `NumberInput`, `TagsInput`) in `Field.Root` with `Field.Label` so `id`, `aria-invalid`, and `aria-describedby` wire automatically.
