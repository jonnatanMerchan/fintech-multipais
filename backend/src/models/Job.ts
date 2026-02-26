import { DataTypes, Model } from 'sequelize'
import db from '../config/db.js'
import Application from './Application.js'

class Job extends Model {
  public id?: number
  public application_id!: number
  public job_type!: string
  public status!: string
  public payload!: Record<string, any>
  public result?: Record<string, any>
  public error_message?: string
  public attempts!: number
  public max_attempts!: number
  public next_retry_at?: Date
  public completed_at?: Date
}

Job.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    application_id: {
      type: DataTypes.INTEGER,
      references: { model: Application, key: 'id' },
    },
    job_type: { type: DataTypes.STRING(100), allowNull: false },
    status: { type: DataTypes.STRING(50), defaultValue: 'PENDING' },
    payload: { type: DataTypes.JSONB, allowNull: false },
    result: { type: DataTypes.JSONB },
    error_message: { type: DataTypes.TEXT },
    attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
    max_attempts: { type: DataTypes.INTEGER, defaultValue: 3 },
    next_retry_at: { type: DataTypes.DATE },
    completed_at: { type: DataTypes.DATE },
  },
  {
    sequelize: db,
    tableName: 'application_jobs',
    timestamps: false,
    underscored: true,
  }
)

Job.belongsTo(Application, { foreignKey: 'application_id' })
Application.hasMany(Job, { foreignKey: 'application_id', as: 'jobs' })

export default Job
