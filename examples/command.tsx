import {Command, toaster} from '@superslate/ui'

const COMMANDS = [
  {value: 'deploy', label: 'Deploy to production', group: 'Release', keywords: ['ship']},
  {value: 'logs', label: 'Open logs', group: 'Debug', shortcut: '⌘L'},
]

export function Example() {
  return (
    <Command
      label="Workspace commands"
      items={COMMANDS}
      onSelect={item => toaster.info({title: `Running ${item.label}`})}
    />
  )
}
