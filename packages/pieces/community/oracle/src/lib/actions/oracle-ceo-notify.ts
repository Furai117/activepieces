import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';

export const oracleCeoNotifyAction = createAction({
  name: 'oracle_ceo_notify',
  auth: oracleAuth,
  displayName: 'Notify CEO',
  description: 'Send a notification to the ORACLE CEO agent for oversight',

  props: {
    eventType: Property.StaticDropdown({
      displayName: 'Event Type',
      description: 'What type of event is this?',
      required: true,
      options: {
        options: [
          { label: '✅ Task Completed', value: 'task.completed' },
          { label: '❌ Task Failed', value: 'task.failed' },
          { label: '⚠️ Warning', value: 'warning' },
          { label: '🚨 Alert', value: 'alert' },
          { label: '📊 Report', value: 'report' },
          { label: '💡 Insight', value: 'insight' },
          { label: '🔔 Custom', value: 'custom' },
        ],
      },
    }),
    message: Property.LongText({
      displayName: 'Message',
      description: 'What should the CEO know?',
      required: true,
    }),
    priority: Property.StaticDropdown({
      displayName: 'Priority',
      description: 'How urgent is this?',
      required: false,
      options: {
        options: [
          { label: '🟢 Low', value: 'low' },
          { label: '🟡 Normal', value: 'normal' },
          { label: '🟠 High', value: 'high' },
          { label: '🔴 Critical', value: 'critical' },
        ],
      },
      defaultValue: 'normal',
    }),
    data: Property.Object({
      displayName: 'Additional Data',
      description: 'Extra data to include with the notification',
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

    const result = await client.notifyCEO({
      event_type: `activepieces.${context.propsValue.eventType}`,
      message: context.propsValue.message,
      priority: context.propsValue.priority as 'low' | 'normal' | 'high' | 'critical',
      data: {
        ...(context.propsValue.data as Record<string, unknown>),
        source: 'activepieces',
      },
    });

    return {
      status: result.status,
      event_type: context.propsValue.eventType,
      priority: context.propsValue.priority,
    };
  },
});
