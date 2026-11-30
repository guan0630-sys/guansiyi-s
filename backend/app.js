/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const guan_api_router = require('./routes/guan_api');

const guan_app = express();
const guan_port = 3318;

// 支持所有跨域访问
guan_app.use(cors());
guan_app.use(express.json());
guan_app.use(express.urlencoded({ extended: true }));

// 所有接口以 /api 为前缀
guan_app.use('/api', guan_api_router);

// 托管前端目录
guan_app.use(express.static(path.join(__dirname, '..', 'frontend')));

guan_app.listen(guan_port, () => {
  console.log(`[guan] 服务已启动：http://localhost:${guan_port}`);
});
