import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleCeoRequestGuidanceAction = createAction({
  name: 'oracle_ceo_request_guidance',
  auth: oracleAuth,
  displayName: 'Request CEO Guidance',
  description:
    'Ask the CEO agent for guidance on a decision. Creates a pending approval for human review.',

  props: {
    question: Property.LongText({
      displayName: 'Question',
      description: 'What do you need guidance on?',
      required: true,
    }),
    context: Property.LongText({
      displayName: 'Context',
      description: 'Background information for the decision',
      required: true,
    }),
    options: Property.Array({
      displayName: 'Options',
      description: 'Possible options being considered (optional)',
      required: false,
      properties: {
        option: Property.ShortText({
          displayName: 'Option',
          required: true,
        }),
      },
    }),
  },

  async run(context) {
    const { apiUrl, apiKey, tenantId } = context.auth as {
      apiUrl: string;
      apiKey: string;
      tenantId?: string;
    };
    const client = createOracleClient(apiUrl, apiKey, tenantId);

    const options =
      context.propsValue.options?.map(
        (o: { option: string }) => o.option
      ) || [];

    const result = await client.requestGuidance(
      context.propsValue.question,
      context.propsValue.context,
      options
    );

    return {
      request_id: result.request_id,
      status: 'pending',
      message: 'Guidance request submitted. Check back for response.',
    };
  },
});
