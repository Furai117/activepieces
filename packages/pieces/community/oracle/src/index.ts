import { PieceAuth, Property, createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';

// Actions
import { oracleConductorAction } from './lib/actions/oracle-conductor';
import { oracleAgentAction } from './lib/actions/oracle-agent';
import { oracleMemoryReadAction } from './lib/actions/oracle-memory-read';
import { oracleMemoryWriteAction } from './lib/actions/oracle-memory-write';
import { oracleMakerAction } from './lib/actions/oracle-maker';
import { oracleCeoNotifyAction } from './lib/actions/oracle-ceo-notify';
import { oracleCeoRequestGuidanceAction } from './lib/actions/oracle-ceo-request-guidance';
import { oracleLettaAction } from './lib/actions/oracle-letta';
import { oracleTrainingAction } from './lib/actions/oracle-training';

// Triggers
import { oracleEventTrigger } from './lib/triggers/oracle-event';
import { oracleCeoAlertTrigger } from './lib/triggers/oracle-ceo-alert';
import { oracleApprovalNeededTrigger } from './lib/triggers/oracle-approval-needed';

export const oracleAuth = PieceAuth.CustomAuth({
  description: 'Connect to your ORACLE AI system',
  required: true,
  props: {
    apiUrl: Property.ShortText({
      displayName: 'ORACLE API URL',
      description:
        'The URL of your ORACLE API (e.g., http://192.168.0.201:30101)',
      required: true,
      defaultValue: 'http://localhost:8000',
    }),
    apiKey: PieceAuth.SecretText({
      displayName: 'API Key',
      description: 'Your ORACLE API key',
      required: true,
    }),
    tenantId: Property.ShortText({
      displayName: 'Tenant ID',
      description: 'Your tenant ID (optional for single-tenant deployments)',
      required: false,
    }),
  },
});

export const oracle = createPiece({
  displayName: 'ORACLE AI',
  description:
    'AI-powered automation with 30 specialized agents, memory, and learning capabilities',
  auth: oracleAuth,
  minimumSupportedRelease: '0.20.0',
  logoUrl: 'https://cdn.activepieces.com/pieces/oracle.png',
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['Mathand'],

  actions: [
    oracleConductorAction,
    oracleAgentAction,
    oracleMemoryReadAction,
    oracleMemoryWriteAction,
    oracleMakerAction,
    oracleCeoNotifyAction,
    oracleCeoRequestGuidanceAction,
    oracleLettaAction,
    oracleTrainingAction,
  ],

  triggers: [
    oracleEventTrigger,
    oracleCeoAlertTrigger,
    oracleApprovalNeededTrigger,
  ],
});
