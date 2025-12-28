import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleLettaAction = createAction({
  name: 'oracle_letta_execute',
  auth: oracleAuth,
  displayName: 'Execute with Letta Code',
  description:
    'Route a coding task to Letta Code, the specialized AI coding assistant',

  props: {
    task: Property.LongText({
      displayName: 'Coding Task',
      description: 'What coding task should Letta perform?',
      required: true,
    }),
    context: Property.Object({
      displayName: 'Context',
      description: 'Additional context (files, requirements, etc.)',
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

    const result = await client.executeLetta(
      context.propsValue.task,
      context.propsValue.context as Record<string, unknown> | undefined
    );

    return {
      output: result.output,
      tool_calls: result.tool_calls,
    };
  },
});
