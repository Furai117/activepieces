import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';
import { ExecutionMode, AgentType } from '../common/types';

export const oracleConductorAction = createAction({
  name: 'oracle_conductor_execute',
  auth: oracleAuth,
  displayName: 'Execute Task (Conductor)',
  description:
    'Route a task to the appropriate ORACLE agent automatically. The Conductor analyzes your task and selects the best agent and execution mode.',

  props: {
    task: Property.LongText({
      displayName: 'Task',
      description:
        'Describe what you want ORACLE to do. Be specific for best results.',
      required: true,
    }),
    context: Property.Object({
      displayName: 'Context',
      description: 'Additional context to help the agent (optional)',
      required: false,
    }),
    executionMode: Property.StaticDropdown({
      displayName: 'Execution Mode',
      description:
        'How should this task be executed? Leave as Auto for intelligent routing.',
      required: false,
      options: {
        options: [
          { label: '🤖 Auto (Conductor decides)', value: 'auto' },
          { label: '👤 Single Agent', value: ExecutionMode.SINGLE },
          {
            label: '🔗 Pipeline (sequential agents)',
            value: ExecutionMode.PIPELINE,
          },
          {
            label: '⚡ Parallel (concurrent agents)',
            value: ExecutionMode.PARALLEL,
          },
          {
            label: '🎯 MAKER (high-stakes with voting)',
            value: ExecutionMode.MAKER,
          },
        ],
      },
      defaultValue: 'auto',
    }),
    forceAgent: Property.StaticDropdown({
      displayName: 'Force Specific Agent',
      description:
        'Override auto-routing and use a specific agent (optional)',
      required: false,
      options: {
        options: [
          { label: 'Auto (let Conductor choose)', value: '' },
          // Automation
          { label: '🤖 General Assistant', value: AgentType.AUTOMATION },
          { label: '💼 Sales Agent', value: AgentType.SALES },
          { label: '🎧 Support Agent', value: AgentType.SUPPORT },
          { label: '🔬 Research Agent', value: AgentType.RESEARCH },
          // BMAD
          { label: '👨‍💻 Developer', value: AgentType.BMAD_DEVELOPER },
          { label: '🏗️ Architect', value: AgentType.BMAD_ARCHITECT },
          { label: '📋 Product Manager', value: AgentType.BMAD_PRODUCT_MANAGER },
          { label: '📊 Analyst', value: AgentType.BMAD_ANALYST },
          // Letta
          { label: '💻 Letta Code', value: AgentType.LETTA_CODE },
        ],
      },
      defaultValue: '',
    }),
    useMaker: Property.Checkbox({
      displayName: 'Use MAKER (K-Voting)',
      description:
        'Enable for high-stakes tasks. Multiple agents vote on the response for higher accuracy.',
      required: false,
      defaultValue: false,
    }),
    kThreshold: Property.Number({
      displayName: 'K Threshold',
      description: 'Number of voters for MAKER mode (default: 3)',
      required: false,
      defaultValue: 3,
    }),
    sessionId: Property.ShortText({
      displayName: 'Session ID',
      description: 'Optional session ID for conversation continuity',
      required: false,
    }),
  },

  async run(context) {
    const { apiUrl, apiKey, tenantId } = context.auth as {
      apiUrl: string;
      apiKey: string;
      tenantId?: string;
    };
    const client = createOracleClient(apiUrl, apiKey, tenantId);

    const result = await client.execute({
      task: context.propsValue.task,
      context: context.propsValue.context as Record<string, unknown> | undefined,
      force_agent_type: context.propsValue.forceAgent
        ? (context.propsValue.forceAgent as AgentType)
        : undefined,
      force_execution_mode:
        context.propsValue.executionMode !== 'auto'
          ? (context.propsValue.executionMode as ExecutionMode)
          : undefined,
      use_maker: context.propsValue.useMaker,
      k_threshold: context.propsValue.useMaker
        ? context.propsValue.kThreshold
        : undefined,
      session_id: context.propsValue.sessionId,
    });

    return {
      success: result.status === 'completed',
      execution_id: result.execution_id,
      output: result.output,
      agent_used: result.classification.primary_agent_type,
      execution_mode: result.classification.execution_mode,
      reasoning: result.classification.reasoning,
      confidence: result.classification.confidence,
      steps: result.steps,
      duration_ms: result.duration_ms,
      error: result.error,
    };
  },
});
