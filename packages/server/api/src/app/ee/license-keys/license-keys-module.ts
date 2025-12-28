import { exceptionHandler } from '@activepieces/server-shared'
import { isEmpty, isNil } from '@activepieces/shared'
import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { SystemJobName } from '../../helper/system-jobs/common'
import { systemJobHandlers } from '../../helper/system-jobs/job-handlers'
import { systemJobsSchedule } from '../../helper/system-jobs/system-job'
import { platformService } from '../../platform/platform.service'
import { licenseKeysController } from './license-keys-controller'
import { licenseKeysService } from './license-keys-service'

// ORACLE Flows: License module with bypassed validation

export const licenseKeysModule: FastifyPluginAsyncTypebox = async (app) => {
    // ORACLE: Trial tracker now just ensures enterprise features are applied
    systemJobHandlers.registerJobHandler(SystemJobName.TRIAL_TRACKER, async () => {
        app.log.info('[ORACLE] Trial tracker running - ensuring enterprise features')
        const platforms = await platformService.getAll()
        for (const platform of platforms) {
            try {
                // Always apply enterprise limits, never downgrade
                const enterpriseLicense = await licenseKeysService(app.log).getKey('oracle-enterprise')
                if (enterpriseLicense) {
                    await licenseKeysService(app.log).applyLimits(platform.id, enterpriseLicense)
                }
            }
            catch (e) {
                exceptionHandler.handle(e, app.log)
            }
        }
    })
    
    await systemJobsSchedule(app.log).upsertJob({
        job: {
            name: SystemJobName.TRIAL_TRACKER,
            data: {},
        },
        schedule: {
            type: 'repeated',
            cron: '*/59 23 * * *',
        },
    })
    await app.register(licenseKeysController, { prefix: '/v1/license-keys' })
}
