import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';
import { ExecutionMode } from '../common/types';

export const oracleMakerAction = createAction({
  name: 'oracle_maker_execute',
  auth: oracleAuth,
  displayName: 'MAKER Execution (High-Stakes)',
  description:
    'Execute a complex task using the MAKER system with decomposition, K-threshold voting, and validation. Best for critical decisions that need high accuracy.',

  props: {
    task: Property.LongText({
      displayName: 'Task',
      description: 'The high-stakes task to execute',
      required: true,
    }),
    context: Property.Object({
      displayName: 'Context',
      description: 'Additional context for the task',
      required: false,
    }),
    kThreshold: Property.StaticDropdown({
      displayName: 'K Threshold (Voters)',
      description:
        'How many agents should vote? Higher = more reliable but slower',
      required: true,
      options: {
        options: [
          { label: '3 voters (fast)', value: 3 },
          { label: '5 voters (balanced)', value: 5 },
          { label: '7 voters (thorough)', value: 7 },
        ],
      },
      defaultValue: 3,
    }),
    requireValidation: Property.Checkbox({
      displayName: 'Require Validation',
      description: 'Validate results if confidence is below 0.8',
      required: false,
      defaultValue: true,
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
      force_execution_mode: ExecutionMode.MAKER,
      use_maker: true,
      k_threshold: context.propsValue.kThreshold as number,
    });

    return {
      success: result.status === 'completed',
      execution_id: result.execution_id,
      output: result.output,

      // MAKER-specific info
      decomposition_steps: result.steps.filter((s) => s.step_type === 'decompose'),
      execution_steps: result.steps.filter((s) => s.step_type === 'execute'),
      validation_steps: result.steps.filter((s) => s.step_type === 'validate'),
      synthesis_step: result.steps.find((s) => s.step_type === 'synthesize'),

      confidence: result.classification.confidence,
      duration_ms: result.duration_ms,
      error: result.error,
    };
  },
});
