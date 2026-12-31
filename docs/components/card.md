# Card (`card`)

Structured surface container with header, action, content, and footer slots.

## Example

```tsx
import {Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '@superslate/ui'

export function Example() {
  return (
    <Card>
      <CardHeader bordered>
        <CardTitle>Usage</CardTitle>
        <CardDescription>Resets on the 1st</CardDescription>
      </CardHeader>
      <CardContent>9,812 of 10,000 credits used.</CardContent>
      <CardFooter bordered>
        <Button size="sm">Add credits</Button>
      </CardFooter>
    </Card>
  )
}
```

## Good to know

- Card parts are separate exports (`CardHeader`, `CardTitle`). There is no `Card.Header`.

## Install

- **npm:** `npm install @superslate/ui`, then import from `@superslate/ui` as above.
- **Copy the code:** `npx @superslate/ui add card`, then import from `<uiDir>/components/card/Card`.

## Reference

- **Exports:** `Card`, `CardAction`, `CardContent`, `CardDescription`, `CardFooter`, `CardHeader`, `CardTitle`
- **Agent actions:** none
- **State machine:** none
- **Registry JSON:** https://superslate.dev/ui/r/card.json

## Types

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
