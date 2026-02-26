import { Model, DataTypes } from 'sequelize'
import sequelize from '../config/db.js'

export class AuditLog extends Model {
  declare id: number
  declare application_id: number
  declare action: string // 'created', 'updated', 'status_changed'
  declare entity_type: string // 'application'
  declare old_values: Record<string, any> | null
  declare new_values: Record<string, any>
  declare user_id: string | null
  declare ip_address: string | null
  declare created_at: Date
}

AuditLog.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    application_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'credit_applications',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    entity_type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'application',
    },
    old_values: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    new_values: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    ip_address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'audit_logs',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      { fields: ['application_id'] },
    ],
  }
)

export default AuditLog
