import { Job } from 'bull'
import { Application } from '../../models/index.js'
import logger from '../../utils/logger.js'
import { IJobPayload } from '../../types/index.js'

let io: any = null

export const setIO = (ioInstance: any) => {
  io = ioInstance
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const processRiskEvaluation = async (job: Job<IJobPayload>): Promise<any> => {
  const { appId } = job.data
  const startTime = Date.now()

  logger.info(`🔄 Starting risk evaluation for app: ${appId}`)

  try {
    const app = await Application.findByPk(appId)
    if (!app) throw new Error(`Application ${appId} not found`)

    logger.info(`Found application: ${app.full_name}`)
    
    logger.info(`Conectando con banco...`)
    for (let i = 0; i < 7; i++) {
      await delay(500)
      if (io && io.sockets) {
        io.sockets.emit('application:updated', {
          id: appId,
          country_code: app.country_code,
          status: 'PENDING',
          stage: 'Conectando con banco...',
        })
      }
    }

    logger.info(`Analizando datos...`)
    for (let i = 0; i < 5; i++) {
      await delay(500)
      if (io && io.sockets) {
        io.sockets.emit('application:updated', {
          id: appId,
          country_code: app.country_code,
          status: 'PENDING',
          stage: 'Analizando datos financieros...',
        })
      }
    }

    logger.info(`Calculando riesgo...`)
    for (let i = 0; i < 5; i++) {
      await delay(500)
      if (io && io.sockets) {
        io.sockets.emit('application:updated', {
          id: appId,
          country_code: app.country_code,
          status: 'PENDING',
          stage: 'Calculando riesgo...',
        })
      }
    }

    const income = app.monthly_income || 1
    const debtRatio = (app.bank_info?.totalDebt || 0) / income
    const amountRatio = app.requested_amount / income
    const creditScore = app.bank_info?.creditScore || 600

    let risk = 0

    if (debtRatio > 0.8) risk += 35
    else if (debtRatio > 0.6) risk += 25
    else if (debtRatio > 0.4) risk += 15

    if (amountRatio > 10) risk += 40
    else if (amountRatio > 6) risk += 30
    else if (amountRatio > 3) risk += 15

    if (income < 500) risk += 25
    else if (income < 1000) risk += 20

    if (creditScore < 400) risk += 30
    else if (creditScore < 550) risk += 20
    else if (creditScore > 750) risk -= 10

    const variation = Math.floor(Math.random() * 21) - 10
    risk += variation

    const riskScore = Math.max(0, Math.min(100, risk))

    let status = 'APPROVED'
    if (riskScore >= 75) status = 'REJECTED'
    else if (riskScore >= 50) status = 'REVIEW_REQUIRED'

    logger.info(`Risk calculated: ${riskScore}% - Status: ${status}`)

    await app.update({
      risk_score: riskScore,
      status: status,
    })

    logger.info(`Application updated in database`)

    if (io && io.sockets) {
      io.sockets.emit('application:updated', {
        id: appId,
        country_code: app.country_code,
        status: status,
        risk_score: riskScore,
        stage: 'Evaluación completada',
      })
      logger.info(`Final update emitted`)
    }

    const duration = Date.now() - startTime
    logger.info(`Risk evaluation completed in ${duration}ms`)

    return { success: true, riskScore, status }
  } catch (error: any) {
    logger.error(`Risk evaluation failed:`, error.message)
    throw error
  }
}
