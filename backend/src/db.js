require('dotenv').config();
const { Sequelize } = require('sequelize');

// MySQL no Docker Compose; SQLite no desenvolvimento local sem Docker.
const dialect = process.env.DB_DIALECT || 'sqlite';

const sequelize = dialect === 'mysql'
  ? new Sequelize(
      process.env.DB_NAME || 'gestao_familiar',
      process.env.DB_USER || 'gestao',
      process.env.DB_PASSWORD || 'gestao123',
      { host: process.env.DB_HOST || 'db', port: process.env.DB_PORT || 3306, dialect: 'mysql', logging: false }
    )
  : new Sequelize({ dialect: 'sqlite', storage: './data.sqlite', logging: false });

module.exports = { sequelize, dialect };
