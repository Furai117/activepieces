import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleTrainingAction = createAction({
  name: 'oracle_training_record',
  auth: oracleAuth,
  displayName: 'Record Training Example',
  description:
    'Record a high-quality interaction as a training example for model improvement',

  props: {
    task: Property.LongText({
      displayName: 'Task/Input',
      description: 'The original task or input',
      required: true,
    }),
    response: Property.LongText({
      displayName: 'Response/Output',
      description: 'The successful response',
      required: true,
    }),
    outcome: Property.StaticDropdown({
      displayName: 'Outcome',
      description: 'How successful was this interaction?',
      required: false,
      options: {
        options: [
          { label: '✅ Success', value: 'success' },
          { label: '⚠️ Partial Success', value: 'partial' },
          { label: '❌ Failure (for negative examples)', value: 'failure' },
        ],
      },
      defaultValue: 'success',
    }),
    thinking: Property.LongText({
      displayName: 'Reasoning Process',
      description:
        'Optional: The reasoning behind the response (for training thinking)',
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

    const result = await client.recordTrainingExample(
      context.propsValue.task,
      context.propsValue.response,
      context.propsValue.outcome as 'success' | 'partial' | 'failure',
      context.propsValue.thinking
    );

    return {
      success: true,
      example_id: result.id,
    };
  },
});
