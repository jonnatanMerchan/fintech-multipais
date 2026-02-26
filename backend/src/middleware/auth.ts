import { Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import logger from '../utils/logger.js'
import { IRequestWithUser } from '../types/index.js'

export const authMiddleware = (
  req: IRequestWithUser,
  res: Response,
  next: NextFunction
): void => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      res.status(401).json({ error: 'No token provided' })
      return
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!)
    req.user = decoded as any
    next()
  } catch (error) {
    logger.error('Auth error:', error)
    res.status(401).json({ error: 'Invalid token' })
  }
}
