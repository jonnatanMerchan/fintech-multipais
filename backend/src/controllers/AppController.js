import { AppService } from '../services/AppService.js';
import logger from '../utils/logger.js';

const appService = new AppService();

export class AppController {
  static async create(req, res) {
    try {
      const app = await appService.create(req.body);
      res.status(201).json({ success: true, data: app });
    } catch (error) {
      logger.error(error);
      res.status(400).json({ error: error.message });
    }
  }

  static async getById(req, res) {
    try {
      const app = await appService.findById(req.params.id);
      if (!app) return res.status(404).json({ error: 'Not found' });
      res.json({ success: true, data: app });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async list(req, res) {
    try {
      const apps = await appService.findAll(req.query);
      res.json({ success: true, data: apps });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async update(req, res) {
    try {
      const app = await appService.update(req.params.id, req.body);
      res.json({ success: true, data: app });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async delete(req, res) {
    try {
      await appService.delete(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
