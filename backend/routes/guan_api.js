/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const guan_index_controller = require('../controllers/guan_index_controller');

const guan_router = express.Router();

guan_router.get('/health', guan_index_controller.guan_health);

module.exports = guan_router;
