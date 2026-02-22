import { Application, Audit, Job } from '../models/index.js';
import { getRules } from '../domain/rules/index.js';
import { getProvider } from '../domain/providers/index.js';
import logger from '../utils/logger.js';

export class AppService {
  async create(data) {
    try {
      const rules = getRules(data.country_code);
      const provider = getProvider(data.country_code);

      // Validate document
      const docValidation = rules.validateDocument(data.identity_document);
      if (!docValidation.valid) {
        throw new Error(`Invalid document: ${docValidation.reason}`);
      }

      // Fetch bank data
      const bankData = await provider.fetchCustomerData(data.identity_document);

      // Create application
      const app = await Application.create({
        country_code: data.country_code,
        full_name: data.full_name,
        document_type: data.document_type,
        identity_document: data.identity_document,
        requested_amount: data.requested_amount,
        monthly_income: data.monthly_income,
        bank_info: bankData,
        status: 'PENDING',
      });

      logger.info(`Application created: ${app.id}`);
      return app;
    } catch (error) {
      logger.error('Error creating application:', error);
      throw error;
    }
  }

  async findById(id) {
    return Application.findByPk(id, {
      include: [{ association: 'audits' }, { association: 'jobs' }],
    });
  }

  async findAll(filter = {}) {
    const where = {};
    if (filter.country_code) where.country_code = filter.country_code;
    if (filter.status) where.status = filter.status;

    return Application.findAll({ where, order: [['created_at', 'DESC']] });
  }

  async update(id, data) {
    const app = await Application.findByPk(id);
    if (!app) throw new Error('Application not found');

    return app.update(data);
  }

  async delete(id) {
    const app = await Application.findByPk(id);
    if (!app) throw new Error('Application not found');

    return app.destroy();
  }
}
