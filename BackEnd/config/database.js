const { Sequelize } = require('sequelize');
require('dotenv').config();

console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASS:', process.env.DB_PASS ? 'Có mật khẩu' : 'Không có mật khẩu');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      charset: 'utf8mb4'
    },

    define: {
      timestamps: false,
      freezeTableName: true
    }
  }
);

sequelize.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci").catch(() => {});

module.exports = sequelize;