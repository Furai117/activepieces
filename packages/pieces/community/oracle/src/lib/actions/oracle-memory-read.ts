import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';
import { MemoryType } from '../common/types';

export const oracleMemoryReadAction = createAction({
  name: 'oracle_memory_read',
  auth: oracleAuth,
  displayName: 'Query Memory',
  description: "Search ORACLE's memory system for relevant information",

  props: {
    memoryType: Property.StaticDropdown({
      displayName: 'Memory Type',
      description: 'Which type of memory to search?',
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
    query: Property.LongText({
      displayName: 'Search Query',
      description: 'What are you looking for?',
      required: true,
    }),
    topK: Property.Number({
      displayName: 'Max Results',
      description: 'Maximum number of results to return',
      required: false,
      defaultValue: 5,
    }),
    filters: Property.Object({
      displayName: 'Filters',
      description: 'Optional filters (agent_id, category, etc.)',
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

    const result = await client.queryMemory(
      context.propsValue.memoryType as MemoryType,
      context.propsValue.query,
      context.propsValue.topK,
      context.propsValue.filters as Record<string, unknown> | undefined
    );

    return {
      query: result.query,
      total: result.total,
      results: result.results,
    };
  },
});
