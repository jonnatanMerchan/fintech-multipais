import { AuthService } from '../services/AuthService.js';
import logger from '../utils/logger.js';

const authService = new AuthService();

export class AuthController {
  static async register(req, res) {
    try {
      const { email, password, full_name } = req.body;
      const user = await authService.register(email, password, full_name);
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      logger.error(error);
      res.status(400).json({ error: error.message });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json({ success: true, data: result });
    } catch (error) {
      logger.error(error);
      res.status(401).json({ error: error.message });
    }
  }
}
