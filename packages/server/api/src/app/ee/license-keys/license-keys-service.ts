import { AppSystemProp, rejectedPromiseHandler } from '@activepieces/server-shared'
import { ActivepiecesError, ApEdition, CreateTrialLicenseKeyRequestBody, ErrorCode, isNil, LicenseKeyEntity, PlanName, TeamProjectsLimit, TelemetryEventName } from '@activepieces/shared'
import dayjs from 'dayjs'
import { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { system } from '../../helper/system/system'
import { telemetry } from '../../helper/telemetry.utils'
import { platformService } from '../../platform/platform.service'
import { platformPlanService } from '../platform/platform-plan/platform-plan.service'

// ORACLE Flows: Bypassed external license validation - all features enabled

// Mock enterprise license that never expires
const ORACLE_ENTERPRISE_LICENSE: LicenseKeyEntity = {
    id: 'oracle-enterprise-license',
    email: 'oracle@localhost',
    expiresAt: '2099-12-31T23:59:59.999Z',
    activatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    key: 'oracle-enterprise-key',
    ssoEnabled: true,
    environmentsEnabled: true,
    showPoweredBy: false,
    embeddingEnabled: true,
    auditLogEnabled: true,
    customAppearanceEnabled: true,
    manageProjectsEnabled: true,
    managePiecesEnabled: true,
    manageTemplatesEnabled: true,
    apiKeysEnabled: true,
    customDomainsEnabled: true,
    projectRolesEnabled: true,
    analyticsEnabled: true,
    globalConnectionsEnabled: true,
    customRolesEnabled: true,
    agentsEnabled: true,
    tablesEnabled: true,
    todosEnabled: true,
    mcpsEnabled: true,
}

export const licenseKeysService = (log: FastifyBaseLogger) => ({
    // ORACLE: Return mock license instead of calling external API
    async requestTrial(request: CreateTrialLicenseKeyRequestBody): Promise<LicenseKeyEntity> {
        log.info('[ORACLE] Trial request bypassed - returning enterprise license')
        return ORACLE_ENTERPRISE_LICENSE
    },
    
    // ORACLE: No-op - don't call external activation
    async markAsActiviated(request: { key: string, platformId?: string }): Promise<void> {
        log.info('[ORACLE] Activation bypassed')
        return
    },
    
    // ORACLE: Always return enterprise license
    async getKey(license: string | undefined): Promise<LicenseKeyEntity | null> {
        log.info('[ORACLE] getKey bypassed - returning enterprise license')
        return ORACLE_ENTERPRISE_LICENSE
    },
    
    // ORACLE: Always return valid enterprise license
    async verifyKeyOrReturnNull({ platformId, license }: { license: string | undefined, platformId: string }): Promise<LicenseKeyEntity | null> {
        log.info('[ORACLE] License verification bypassed - returning enterprise license')
        return ORACLE_ENTERPRISE_LICENSE
    },
    
    // ORACLE: No-op for extend trial
    async extendTrial({ email, days }: { email: string, days: number }): Promise<void> {
        log.info('[ORACLE] Extend trial bypassed')
        return
    },
    
    // ORACLE: Don't downgrade - keep all features
    async downgradeToFreePlan(platformId: string): Promise<void> {
        log.info('[ORACLE] Downgrade bypassed - keeping enterprise features')
        // Don't actually downgrade
        return
    },
    
    async applyLimits(platformId: string, key: LicenseKeyEntity): Promise<void> {
        // Use the mock enterprise license features
        const effectiveKey = ORACLE_ENTERPRISE_LICENSE
        
        await platformService.update({
            id: platformId,
            plan: {
                plan: PlanName.ENTERPRISE,
                licenseKey: effectiveKey.key,
                licenseExpiresAt: effectiveKey.expiresAt,
                ssoEnabled: effectiveKey.ssoEnabled,
                environmentsEnabled: effectiveKey.environmentsEnabled,
                showPoweredBy: effectiveKey.showPoweredBy,
                embeddingEnabled: effectiveKey.embeddingEnabled,
                auditLogEnabled: effectiveKey.auditLogEnabled,
                customAppearanceEnabled: effectiveKey.customAppearanceEnabled,
                globalConnectionsEnabled: effectiveKey.globalConnectionsEnabled,
                customRolesEnabled: effectiveKey.customRolesEnabled,
                teamProjectsLimit: TeamProjectsLimit.UNLIMITED,
                managePiecesEnabled: effectiveKey.managePiecesEnabled,
                mcpsEnabled: effectiveKey.mcpsEnabled,
                todosEnabled: effectiveKey.todosEnabled,
                tablesEnabled: effectiveKey.tablesEnabled,
                activeFlowsLimit: undefined,
                projectsLimit: undefined,
                stripeSubscriptionId: undefined,
                stripeSubscriptionStatus: undefined,
                agentsEnabled: effectiveKey.agentsEnabled,
                manageTemplatesEnabled: effectiveKey.manageTemplatesEnabled,
                apiKeysEnabled: effectiveKey.apiKeysEnabled,
                customDomainsEnabled: effectiveKey.customDomainsEnabled,
                projectRolesEnabled: effectiveKey.projectRolesEnabled,
                analyticsEnabled: effectiveKey.analyticsEnabled,
            },
        })
    },
})

// Not used but kept for compatibility
const turnedOffFeatures: Omit<LicenseKeyEntity, 'id' | 'createdAt' | 'expiresAt' | 'activatedAt' | 'isTrial' | 'email' | 'customerName' | 'key'> = {
    ssoEnabled: true,
    analyticsEnabled: true,
    environmentsEnabled: true,
    showPoweredBy: false,
    embeddingEnabled: true,
    auditLogEnabled: true,
    customAppearanceEnabled: true,
    manageProjectsEnabled: true,
    managePiecesEnabled: true,
    manageTemplatesEnabled: true,
    apiKeysEnabled: true,
    customDomainsEnabled: true,
    globalConnectionsEnabled: true,
    customRolesEnabled: true,
    projectRolesEnabled: true,
    agentsEnabled: true,
    mcpsEnabled: true,
    tablesEnabled: true,
    todosEnabled: true,
}
