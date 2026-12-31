import {Skeleton} from '@superslate/ui'

export function Example() {
  return (
    <>
      <Skeleton variant="circle" width={40} height={40} />
      <Skeleton variant="text" width="80%" />
    </>
  )
}
