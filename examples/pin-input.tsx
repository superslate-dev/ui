import {PinInput, toaster} from '@superslate/ui'

export function Example() {
  return (
    <PinInput
      label="Verification code"
      length={6}
      type="numeric"
      otp
      onValueComplete={() => toaster.success({title: 'Code entered'})}
    />
  )
}
