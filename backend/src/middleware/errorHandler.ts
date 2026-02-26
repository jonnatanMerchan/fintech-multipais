import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger.js'

interface CustomError extends Error {
  status?: number
}

export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.error(err)

  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  })
}
