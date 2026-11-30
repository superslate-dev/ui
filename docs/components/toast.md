# Toast (`toast`)

Stacking notification toasts powered by Zag.js with pause-on-hover and action buttons.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add toast

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** interactive
- **State machine:** @zag-js/toast
- **Exports:** `Toaster`
- **Agent actions:** `dismiss`
- **Registry JSON:** https://superslate.dev/ui/r/toast.json

## Props

```ts
export interface ToasterProps {
  store?: ToastStore
  label?: string
  className?: string
}
```
