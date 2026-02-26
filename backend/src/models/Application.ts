import { DataTypes, Model } from 'sequelize'
import db from '../config/db.js'
import { IApplication } from '../types/index.js'

class Application extends Model<IApplication> implements IApplication {
  public id?: number
  public country_code!: string
  public full_name!: string
  public document_type!: string
  public identity_document!: string
  public requested_amount!: number
  public monthly_income!: number
  public status!: string
  public risk_score?: number
  public requires_review?: boolean
  public bank_info?: Record<string, any>
  public created_by_user_id?: string
  public created_at?: Date
  public updated_at?: Date
}

Application.init(
  {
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
  },
  {
    sequelize: db,
    tableName: 'credit_applications',
    timestamps: true,
    underscored: true,
  }
)

export default Application
