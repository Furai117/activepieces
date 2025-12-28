// ORACLE API Types

export interface OracleConfig {
  apiUrl: string;
  apiKey: string;
  tenantId?: string;
}

export enum AgentType {
  // Automation Agents
  AUTOMATION = 'automation',
  SALES = 'sales',
  SUPPORT = 'support',
  RESEARCH = 'research',

  // BMAD Agents
  BMAD_DEVELOPER = 'bmad_developer',
  BMAD_ARCHITECT = 'bmad_architect',
  BMAD_PRODUCT_MANAGER = 'bmad_product_manager',
  BMAD_SCRUM_MASTER = 'bmad_scrum_master',
  BMAD_UX_DESIGNER = 'bmad_ux_designer',
  BMAD_ANALYST = 'bmad_analyst',
  BMAD_TECH_WRITER = 'bmad_tech_writer',
  BMAD_TEST_ARCHITECT = 'bmad_test_architect',
  BMAD_MASTER = 'bmad_master',

  // MAKER Agents
  MAKER_DECOMPOSER = 'maker_decomposer',
  MAKER_EXECUTOR = 'maker_executor',
  MAKER_VALIDATOR = 'maker_validator',
  MAKER_SYNTHESIZER = 'maker_synthesizer',
  MAKER_VOTER = 'maker_voter',

  // Expert Personalities
  EXPERT_ANCHOR = 'expert_anchor',
  EXPERT_SKEPTIC = 'expert_skeptic',
  EXPERT_ANALYST = 'expert_analyst',
  EXPERT_CREATIVE = 'expert_creative',
  EXPERT_VALIDATOR = 'expert_validator',

  // System
  CEO = 'ceo',
  SYSTEM = 'system',

  // External
  LETTA_CODE = 'letta_code',
}

export enum ExecutionMode {
  SINGLE = 'single',
  PIPELINE = 'pipeline',
  PARALLEL = 'parallel',
  MAKER = 'maker',
}

export enum MemoryType {
  EPISODIC = 'episodic',
  PROCEDURAL = 'procedural',
  SEMANTIC = 'semantic',
}

export interface ExecuteRequest {
  task: string;
  context?: Record<string, unknown>;
  force_agent_type?: AgentType;
  force_execution_mode?: ExecutionMode;
  use_maker?: boolean;
  k_threshold?: number;
  session_id?: string;
}

export interface ExecutionResult {
  execution_id: string;
  status: 'completed' | 'failed' | 'partial';
  output: string;
  classification: {
    execution_mode: ExecutionMode;
    primary_agent_type: AgentType;
    supporting_agent_types: AgentType[];
    reasoning: string;
    confidence: number;
  };
  steps: StepResult[];
  duration_ms: number;
  error?: string;
}

export interface StepResult {
  step_index: number;
  step_type: string;
  agent_type: AgentType;
  output: string;
  started_at: string;
  completed_at: string;
  duration_ms: number;
}

export interface MemoryEntry {
  id: string;
  content: string;
  summary?: string;
  importance_score: number;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface MemoryQueryResult {
  query: string;
  results: MemoryEntry[];
  total: number;
}

export interface CEONotification {
  event_type: string;
  message: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  data?: Record<string, unknown>;
}

export interface CEOStatus {
  running: boolean;
  thinking: boolean;
  event_buffer_size: number;
  last_think: string | null;
  health_score: number;
}
