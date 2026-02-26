import { Application, Audit, Job } from '../models/index.js'
import { getRules } from '../domain/rules/index.js'
import { getProvider } from '../domain/providers/index.js'
import { enqueueRiskEval } from '../queue/index.js'
import logger from '../utils/logger.js'
import { IApplication } from '../types/index.js'

export class AppService {
  async create(data: IApplication): Promise<Application> {
    try {
      const rules = getRules(data.country_code)
      const provider = getProvider(data.country_code)

      const docValidation = rules.validateDocument(data.identity_document)
      if (!docValidation.valid) {
        throw new Error(`Documento inválido: ${docValidation.reason}`)
      }

      const bankData = await provider.fetchCustomerData(data.identity_document)

      const app = await Application.create({
        country_code: data.country_code,
        full_name: data.full_name,
        document_type: data.document_type,
        identity_document: data.identity_document,
        requested_amount: data.requested_amount,
        monthly_income: data.monthly_income,
        bank_info: bankData,
        status: 'PENDING',
      })

      logger.info(`Application created: ${app.id}`)

      try {
        await enqueueRiskEval(app.id!)
        logger.info(`Risk evaluation enqueued for app: ${app.id}`)
      } catch (queueError) {
        logger.error(`Failed to enqueue risk evaluation: ${queueError}`)
      }

      return app
    } catch (error) {
      logger.error('Error creating application:', error)
      throw error
    }
  }

  async findById(id: number): Promise<Application | null> {
    return Application.findByPk(id, {
      include: [{ association: 'audits' }, { association: 'jobs' }],
    })
  }

  async findAll(filter: Record<string, any> = {}): Promise<Application[]> {
    const where: Record<string, any> = {}
    if (filter.country_code) where.country_code = filter.country_code
    if (filter.status) where.status = filter.status

    return Application.findAll({
      where,
      order: [['created_at', 'DESC']],
    })
  }

  async update(id: number, data: Partial<IApplication>): Promise<Application> {
    const app = await Application.findByPk(id)
    if (!app) throw new Error('Application not found')

    return app.update(data)
  }

  async delete(id: number): Promise<void> {
    const app = await Application.findByPk(id)
    if (!app) throw new Error('Application not found')

    await app.destroy()
  }
}
