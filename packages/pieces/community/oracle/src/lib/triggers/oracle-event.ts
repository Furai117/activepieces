import {
  createTrigger,
  TriggerStrategy,
  Property,
} from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleEventTrigger = createTrigger({
  name: 'oracle_event_trigger',
  auth: oracleAuth,
  displayName: 'ORACLE Event',
  description: 'Trigger when specific events occur in the ORACLE system',

  props: {
    eventTypes: Property.StaticMultiSelectDropdown({
      displayName: 'Event Types',
      description: 'Which events should trigger this flow?',
      required: true,
      options: {
        options: [
          // Execution events
          { label: '✅ Task Completed', value: 'execution.completed' },
          { label: '❌ Task Failed', value: 'execution.failed' },
          { label: '▶️ Task Started', value: 'execution.started' },

          // Memory events
          { label: '💾 Memory Created', value: 'memory.created' },
          { label: '🔄 Memory Updated', value: 'memory.updated' },
          { label: '📊 Memify Completed', value: 'memify.completed' },

          // Agent events
          { label: '🤖 Agent Created', value: 'agent.created' },
          { label: '⚠️ Agent Error', value: 'agent.error' },

          // CEO events
          { label: '🧠 CEO Thinking', value: 'ceo.thinking' },
          { label: '📋 CEO Recommendation', value: 'ceo.recommendation' },

          // Training events
          { label: '📚 Training Example Ready', value: 'training.example.ready' },
          { label: '🎓 Training Completed', value: 'training.completed' },

          // Letta events
          { label: '💻 Letta Task Completed', value: 'letta.task.completed' },
          { label: '❌ Letta Task Failed', value: 'letta.task.failed' },

          // System events
          { label: '🔴 Health Critical', value: 'health.score.critical' },
          { label: '🟠 Health Warning', value: 'health.score.warning' },
        ],
      },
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

    const result = await client.subscribeWebhook(
      context.webhookUrl,
      context.propsValue.eventTypes as string[]
    );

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
