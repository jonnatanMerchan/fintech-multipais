import { DataTypes } from 'sequelize';
import db from '../config/db.js';

const User = db.define('User', {
  id: { type: DataTypes.STRING(50), primaryKey: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  full_name: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.STRING(50), defaultValue: 'ANALYST' },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  last_login_at: { type: DataTypes.DATE },
}, { tableName: 'users', timestamps: true, underscored: true });

export default User;
