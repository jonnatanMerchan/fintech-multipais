import { Sequelize } from 'sequelize'
import dotenv from 'dotenv'

dotenv.config()

const dbHost = process.env.DB_HOST || 'localhost'
const dbPort = parseInt(process.env.DB_PORT || '5432')
const dbName = process.env.DB_NAME || 'fintech_dev'
const dbUser = process.env.DB_USER || 'postgres'
const dbPassword = process.env.DB_PASSWORD || 'postgres'

const sequelize = new Sequelize({
  database: dbName,
  username: dbUser,
  password: dbPassword,
  host: dbHost,
  port: dbPort,
  dialect: 'postgres',
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
  },
})

export default sequelize
