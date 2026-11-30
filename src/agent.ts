export {
  agentTools,
  createAgent,
  registerTools,
  type AgentActError,
  type AgentActResult,
  type AgentAction,
  type AgentAllowCallback,
  type AgentBridge,
  type AgentBridgeOptions,
  type AgentChange,
  type AgentComponent,
  type AgentQueryOptions,
  type AgentQueryResult,
  type AgentStep,
  type AgentToolDefinition,
  type AgentWithinResult,
} from './agent/bridge'

export {observe, type ObserveOptions} from './agent/observe'

export {
  createHistory,
  describeHistoryEntry,
  type AgentHistory,
  type HistoryEntry,
  type HistoryOptions,
} from './agent/history'

export {
  AGENT_CONFIRM_ATTR,
  AGENT_HIDDEN_ATTR,
  AGENT_SECRET_ATTR,
} from './agent/marks'

export {
  getChangeSource,
  useAgentControl,
  type AgentButtonTarget,
  type AgentControlConfig,
  type AgentControlHandle,
  type AgentOptionItem,
  type AgentRevealConfig,
  type AgentRevealSection,
  type ChangeDetails,
  type ChangeSource,
  type ObservedChange,
} from './utils/agent-registry'
