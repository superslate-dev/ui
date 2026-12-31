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
