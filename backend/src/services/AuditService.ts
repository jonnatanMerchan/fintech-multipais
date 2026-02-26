import { AuditLog } from '../models/index.js'
import logger from '../utils/logger.js'

export class AuditService {
  async logAction(
    appId: number,
    action: string,
    newValues: Record<string, any>,
    oldValues?: Record<string, any>,
    userId?: string,
    ipAddress?: string
  ): Promise<AuditLog> {
    try {
      const log = await AuditLog.create({
        application_id: appId,
        action,
        entity_type: 'application',
        new_values: newValues,
        old_values: oldValues || null,
        user_id: userId,
        ip_address: ipAddress,
      })

      logger.info(`📝 Audit logged: ${action} for app ${appId}`)
      return log
    } catch (error) {
      logger.error('Audit log error:', error)
      throw error
    }
  }

  async getApplicationHistory(appId: number): Promise<AuditLog[]> {
    try {
      return await AuditLog.findAll({
        where: { application_id: appId },
        order: [['created_at', 'DESC']],
      })
    } catch (error) {
      logger.error(`Error fetching audit history for app ${appId}:`, error)
      throw error
    }
  }
}
