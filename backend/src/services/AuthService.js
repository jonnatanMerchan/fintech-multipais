import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import { v4 as uuid } from 'uuid';
import logger from '../utils/logger.js';

export class AuthService {
  async register(email, password, fullName) {
    try {
      const existing = await User.findOne({ where: { email } });
      if (existing) throw new Error('User already exists');

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        id: uuid(),
        email,
        password_hash: passwordHash,
        full_name: fullName,
      });

      logger.info(`User registered: ${user.id}`);
      return user;
    } catch (error) {
      logger.error('Register error:', error);
      throw error;
    }
  }

  async login(email, password) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) throw new Error('User not found');

      const validPassword = await bcrypt.compare(password, user.password_hash);
      if (!validPassword) throw new Error('Invalid password');

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      await user.update({ last_login_at: new Date() });

      return { user, token };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      logger.error('Token verification error:', error);
      return null;
    }
  }
}
