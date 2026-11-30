/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 */

// 健康检查：确认后端服务可用
exports.guan_health = (req, res) => {
  console.log('[guan] 收到健康检查请求');
  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      service: 'guan-music-api',
      status: 'ok'
    }
  });
};
