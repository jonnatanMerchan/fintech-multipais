import { DataTypes, Model } from 'sequelize'
import db from '../config/db.js'
import { IUser } from '../types/index.js'

class User extends Model<IUser> implements IUser {
  public id!: string
  public email!: string
  public password_hash!: string
  public full_name!: string
  public role!: 'ADMIN' | 'ANALYST' | 'VIEWER'
  public is_active!: boolean
  public last_login_at?: Date
}

User.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    full_name: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.STRING(50), defaultValue: 'ANALYST' },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    last_login_at: { type: DataTypes.DATE },
  },
  {
    sequelize: db,
    tableName: 'users',
    timestamps: true,
    underscored: true,
  }
)

export default User
