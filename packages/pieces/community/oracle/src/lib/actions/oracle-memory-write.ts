import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';
import { MemoryType } from '../common/types';

export const oracleMemoryWriteAction = createAction({
  name: 'oracle_memory_write',
  auth: oracleAuth,
  displayName: 'Write to Memory',
  description: "Store information in ORACLE's memory system",

  props: {
    memoryType: Property.StaticDropdown({
      displayName: 'Memory Type',
      description: 'Which type of memory to write to?',
      required: true,
      options: {
        options: [
          {
            label: '🧠 Semantic (Knowledge)',
            value: MemoryType.SEMANTIC,
          },
          {
            label: '📋 Procedural (Patterns)',
            value: MemoryType.PROCEDURAL,
          },
          {
            label: '📅 Episodic (Events)',
            value: MemoryType.EPISODIC,
          },
        ],
      },
    }),
    content: Property.LongText({
      displayName: 'Content',
      description: 'The information to store',
      required: true,
    }),
    summary: Property.ShortText({
      displayName: 'Summary',
      description: 'Brief summary of the content (optional)',
      required: false,
    }),
    importance: Property.Number({
      displayName: 'Importance',
      description: 'How important is this? (0.0 - 1.0)',
      required: false,
      defaultValue: 0.5,
    }),
    metadata: Property.Object({
      displayName: 'Metadata',
      description: 'Additional metadata to store',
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

    const result = await client.writeMemory(
      context.propsValue.memoryType as MemoryType,
      context.propsValue.content,
      {
        summary: context.propsValue.summary,
        importance: context.propsValue.importance,
        metadata: context.propsValue.metadata as Record<string, unknown> | undefined,
      }
    );

    return {
      success: true,
      memory_id: result.id,
      memory_type: context.propsValue.memoryType,
    };
  },
});
