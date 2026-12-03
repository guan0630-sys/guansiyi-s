/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

// 数据库连接池，凭据统一从 backend/.env 读取
const guan_pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true
});

module.exports = guan_pool;
