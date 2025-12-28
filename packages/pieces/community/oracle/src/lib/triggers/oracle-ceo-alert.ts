import {
  createTrigger,
  TriggerStrategy,
  Property,
} from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleCeoAlertTrigger = createTrigger({
  name: 'oracle_ceo_alert_trigger',
  auth: oracleAuth,
  displayName: 'CEO Alert',
  description: 'Trigger when the CEO agent raises an alert',

  props: {
    minPriority: Property.StaticDropdown({
      displayName: 'Minimum Priority',
      description: 'Only trigger for alerts at or above this priority',
      required: false,
      options: {
        options: [
          { label: '🟢 Low (all alerts)', value: 'low' },
          { label: '🟡 Normal', value: 'normal' },
          { label: '🟠 High', value: 'high' },
          { label: '🔴 Critical only', value: 'critical' },
        ],
      },
      defaultValue: 'normal',
    }),
  },

  type: TriggerStrategy.WEBHOOK,

  async onEnable(context) {
    const { apiUrl, apiKey, tenantId } = context.auth as {
      apiUrl: string;
      apiKey: string;
      tenantId?: string;
    };
    const client = createOracleClient(apiUrl, apiKey, tenantId);

    const result = await client.subscribeWebhook(context.webhookUrl, [
      'ceo.alert',
      'ceo.recommendation',
    ]);

    await context.store.put('subscription_id', result.subscription_id);
    await context.store.put('min_priority', context.propsValue.minPriority);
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
    const minPriority =
      (await context.store.get<string>('min_priority')) || 'normal';
    const payload = context.payload.body as { priority: string };

    const priorityOrder = ['low', 'normal', 'high', 'critical'];
    const payloadPriorityIndex = priorityOrder.indexOf(
      payload.priority || 'normal'
    );
    const minPriorityIndex = priorityOrder.indexOf(minPriority);

    if (payloadPriorityIndex >= minPriorityIndex) {
      return [payload];
    }

    return [];
  },
});
