import { DataTypes, Model } from 'sequelize'
import db from '../config/db.js'
import Application from './Application.js'

class Audit extends Model {
  public id?: number
  public application_id!: number
  public event_type!: string
  public old_value?: Record<string, any>
  public new_value?: Record<string, any>
  public changed_by!: string
  public reason?: string
}

Audit.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    application_id: {
      type: DataTypes.INTEGER,
      references: { model: Application, key: 'id' },
    },
    event_type: { type: DataTypes.STRING(100), allowNull: false },
    old_value: { type: DataTypes.JSONB },
    new_value: { type: DataTypes.JSONB },
    changed_by: { type: DataTypes.STRING(50), allowNull: false },
    reason: { type: DataTypes.TEXT },
  },
  {
    sequelize: db,
    tableName: 'application_audit',
    timestamps: false,
    underscored: true,
  }
)

Audit.belongsTo(Application, { foreignKey: 'application_id' })
Application.hasMany(Audit, { foreignKey: 'application_id', as: 'audits' })

export default Audit
