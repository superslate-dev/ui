import * as React from 'react'
import {createAgent, registerTools} from '@superslate/ui/agent'

export function AgentBridge() {
  React.useEffect(() => {
    const agent = createAgent({
      allow: step => !step.confirm || window.confirm(step.confirm),
    })
    const unregister = registerTools(agent)
    return () => {
      unregister()
      agent.destroy()
    }
  }, [])

  return null
}
