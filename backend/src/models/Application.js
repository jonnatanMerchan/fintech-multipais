import { DataTypes } from 'sequelize';
import db from '../config/db.js';

const Application = db.define('CreditApplication', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  country_code: { type: DataTypes.STRING(2), allowNull: false },
  full_name: { type: DataTypes.STRING(255), allowNull: false },
  document_type: { type: DataTypes.STRING(20), allowNull: false },
  identity_document: { type: DataTypes.STRING(50), allowNull: false },
  requested_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  monthly_income: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
  status: { type: DataTypes.STRING(50), defaultValue: 'PENDING' },
  risk_score: { type: DataTypes.DECIMAL(5, 2) },
  requires_review: { type: DataTypes.BOOLEAN, defaultValue: false },
  bank_info: { type: DataTypes.JSONB },
  created_by_user_id: { type: DataTypes.STRING(50) },
}, { tableName: 'credit_applications', timestamps: true, underscored: true });

export default Application;
