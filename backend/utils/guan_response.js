/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */

// 统一成功响应
exports.guan_ok = (res, data, msg) => {
  res.json({ code: 0, msg: msg || 'ok', data: data === undefined ? {} : data });
};

// 统一失败响应
exports.guan_fail = (res, msg, code, data) => {
  res.json({ code: code || 1, msg: msg || '请求失败', data: data === undefined ? null : data });
};
