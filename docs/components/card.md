# Card (`card`)

Structured surface container with header, action, content, and footer slots.

## Install

```bash
# Copy source via CLI
npx @superslate/ui add card

# Or import from npm
npm install @superslate/ui
```

## Metadata

- **Category:** core
- **State machine:** None (zero external runtime dependencies)
- **Exports:** `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`
- **Agent actions:** Presentation / non-interactive
- **Registry JSON:** https://superslate.dev/ui/r/card.json

## Props

```ts
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean
  hasAction?: boolean
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean
}
```
