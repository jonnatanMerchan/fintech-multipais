import { Application } from '../../models/Application.js';
import logger from '../../utils/logger.js';

export const processRiskEvaluation = async (job) => {
  const { appId } = job.data;

  try {
    const app = await Application.findByPk(appId);
    if (!app) throw new Error('Application not found');

    // Simple risk calculation
    const debtRatio = app.bank_info?.totalDebt / app.monthly_income || 0;
    const amountRatio = app.requested_amount / app.monthly_income;

    let risk = 0;
    if (debtRatio > 0.5) risk += 30;
    if (amountRatio > 5) risk += 40;
    if (app.monthly_income < 1000) risk += 20;

    const riskScore = Math.min(risk, 100);

    await app.update({
      risk_score: riskScore,
      status: riskScore > 70 ? 'REVIEW_REQUIRED' : 'APPROVED',
    });

    logger.info(`Risk evaluated: ${appId} - Score: ${riskScore}`);
    return { success: true, riskScore };
  } catch (error) {
    logger.error(`Risk eval failed: ${appId}`, error);
    throw error;
  }
};
