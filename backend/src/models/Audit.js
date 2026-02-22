import { DataTypes } from 'sequelize';
import db from '../config/db.js';
import Application from './Application.js';

const Audit = db.define('ApplicationAudit', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  application_id: { type: DataTypes.INTEGER, references: { model: Application, key: 'id' } },
  event_type: { type: DataTypes.STRING(100), allowNull: false },
  old_value: { type: DataTypes.JSONB },
  new_value: { type: DataTypes.JSONB },
  changed_by: { type: DataTypes.STRING(50), allowNull: false },
  reason: { type: DataTypes.TEXT },
}, { tableName: 'application_audit', timestamps: false, underscored: true });

Audit.belongsTo(Application, { foreignKey: 'application_id' });
Application.hasMany(Audit, { foreignKey: 'application_id', as: 'audits' });

export default Audit;
