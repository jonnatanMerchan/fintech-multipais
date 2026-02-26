import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { User } from '../models/index.js'
import logger from '../utils/logger.js'

export class AuthService {
  async register(email: string, password: string, fullName: string): Promise<any> {
    try {
      const existingUser = await User.findOne({ where: { email } })
      if (existingUser) {
        throw new Error('Email already exists')
      }

      const passwordHash = await bcrypt.hash(password, 10)

      const user = await User.create({
        id: crypto.randomUUID(),
        email,
        password_hash: passwordHash,
        full_name: fullName,
        role: 'ANALYST',
        is_active: true,
        last_login_at: new Date(),
      })

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '24h' }
      )

      logger.info(`User registered: ${email}`)

      return {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
        },
        token,
      }
    } catch (error: any) {
      logger.error('Register service error:', error.message)
      throw error
    }
  }

  async login(email: string, password: string): Promise<any> {
    try {
      const user = await User.findOne({ where: { email } })
      if (!user) {
        logger.warn(`User not found: ${email}`)
        return null
      }

      const isPasswordValid = await bcrypt.compare(password, user.password_hash)
      if (!isPasswordValid) {
        logger.warn(`Invalid password for: ${email}`)
        return null
      }

      await user.update({
        last_login_at: new Date(),
      })

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '24h' }
      )

      logger.info(`User logged in: ${email}`)

      return {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
        },
        token,
      }
    } catch (error: any) {
      logger.error('Login service error:', error.message)
      throw error
    }
  }

  async isEmailAvailable(email: string): Promise<boolean> {
    try {
      const user = await User.findOne({ where: { email } })
      return !user
    } catch (error) {
      return false
    }
  }

  validateToken(token: string): any {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || 'secret')
    } catch (error) {
      return null
    }
  }
}
