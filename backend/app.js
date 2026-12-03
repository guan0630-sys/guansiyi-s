/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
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

// 接口 404
guan_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 全局错误处理
guan_app.use((guan_error, req, res, next) => {
  console.error('[guan] 服务异常：', guan_error.message);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

guan_app.listen(guan_port, () => {
  console.log(`[guan] 服务已启动：http://localhost:${guan_port}`);
});
