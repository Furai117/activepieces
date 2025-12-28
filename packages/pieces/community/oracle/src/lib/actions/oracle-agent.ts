import { createAction, Property } from '@activepieces/pieces-framework';
import { oracleAuth } from '../../index';
import { createOracleClient } from '../common/client';
import { AgentType } from '../common/types';

export const oracleAgentAction = createAction({
  name: 'oracle_agent_chat',
  auth: oracleAuth,
  displayName: 'Chat with Agent',
  description: 'Send a message directly to a specific ORACLE agent',

  props: {
    agentType: Property.StaticDropdown({
      displayName: 'Agent',
      description: 'Which agent should handle this message?',
      required: true,
      options: {
        options: [
          // Automation Agents
          { label: '🤖 General Assistant', value: AgentType.AUTOMATION },
          { label: '💼 Sales Agent', value: AgentType.SALES },
          { label: '🎧 Support Agent', value: AgentType.SUPPORT },
          { label: '🔬 Research Agent', value: AgentType.RESEARCH },

          // BMAD Agents
          { label: '👨‍💻 Developer', value: AgentType.BMAD_DEVELOPER },
          { label: '🏗️ Architect', value: AgentType.BMAD_ARCHITECT },
          { label: '📋 Product Manager', value: AgentType.BMAD_PRODUCT_MANAGER },
          { label: '🏃 Scrum Master', value: AgentType.BMAD_SCRUM_MASTER },
          { label: '🎨 UX Designer', value: AgentType.BMAD_UX_DESIGNER },
          { label: '📊 Analyst', value: AgentType.BMAD_ANALYST },
          { label: '📝 Tech Writer', value: AgentType.BMAD_TECH_WRITER },
          { label: '🧪 Test Architect', value: AgentType.BMAD_TEST_ARCHITECT },
          { label: '🎮 BMAD Master', value: AgentType.BMAD_MASTER },

          // System
          { label: '👔 CEO (Oversight)', value: AgentType.CEO },

          // External
          { label: '💻 Letta Code', value: AgentType.LETTA_CODE },
        ],
      },
    }),
    message: Property.LongText({
      displayName: 'Message',
      description: 'What do you want to say to this agent?',
      required: true,
    }),
    includeMemory: Property.Checkbox({
      displayName: 'Include Memory Context',
      description: 'Retrieve relevant memories to provide context',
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

    const result = await client.chatWithAgent(
      context.propsValue.agentType as AgentType,
      context.propsValue.message,
      context.propsValue.includeMemory
    );

    return {
      agent: result.agent,
      response: result.response,
    };
  },
});
