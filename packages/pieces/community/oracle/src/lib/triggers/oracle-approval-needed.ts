import { createTrigger, TriggerStrategy } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleApprovalNeededTrigger = createTrigger({
  name: 'oracle_approval_needed_trigger',
  auth: oracleAuth,
  displayName: 'Approval Needed',
  description:
    'Trigger when the CEO requests human approval for an action',

  props: {},

  type: TriggerStrategy.WEBHOOK,

  async onEnable(context) {
    const { apiUrl, apiKey, tenantId } = context.auth as {
      apiUrl: string;
      apiKey: string;
      tenantId?: string;
    };
    const client = createOracleClient(apiUrl, apiKey, tenantId);

    const result = await client.subscribeWebhook(context.webhookUrl, [
      'approval.needed',
      'guidance.requested',
    ]);

    await context.store.put('subscription_id', result.subscription_id);
  },

  async onDisable(context) {
    const { apiUrl, apiKey, tenantId } = context.auth as {
      apiUrl: string;
      apiKey: string;
      tenantId?: string;
    };
    const client = createOracleClient(apiUrl, apiKey, tenantId);

    const subscriptionId = await context.store.get<string>('subscription_id');

    if (subscriptionId) {
      await client.unsubscribeWebhook(subscriptionId);
    }
  },

  async run(context) {
    return [context.payload.body];
  },
});
