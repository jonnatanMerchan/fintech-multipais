import { Model, DataTypes } from 'sequelize'
import sequelize from '../config/db.js'

export class WebhookLog extends Model {
  declare id: number
  declare application_id: number
  declare webhook_type: string // 'incoming' o 'outgoing'
  declare event: string // 'application_approved', 'application_rejected', etc
  declare payload: Record<string, any>
  declare status: string // 'success', 'pending', 'failed'
  declare external_reference: string | null
  declare created_at: Date
  declare updated_at: Date
}

WebhookLog.init(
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
    webhook_type: {
      type: DataTypes.ENUM('incoming', 'outgoing'),
      defaultValue: 'incoming',
    },
    event: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    payload: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('success', 'pending', 'failed'),
      defaultValue: 'pending',
    },
    external_reference: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'webhook_logs',
    timestamps: true,
    underscored: true,
  }
)

export default WebhookLog
