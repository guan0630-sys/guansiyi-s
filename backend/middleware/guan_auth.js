/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const jwt = require('jsonwebtoken');

const GUAN_JWT_SECRET = process.env.JWT_SECRET || 'guan_music_jwt_secret_2026';
const GUAN_JWT_EXPIRES = '7d';

// 签发 token
exports.guan_sign = (guan_user) => {
  return jwt.sign(
    { guan_id: guan_user.guan_id, guan_username: guan_user.guan_username, guan_role: guan_user.guan_role },
    GUAN_JWT_SECRET,
    { expiresIn: GUAN_JWT_EXPIRES }
  );
};

// 解析请求头中的 token
function guan_read_token(req) {
  const guan_header = req.headers.authorization || '';
  if (!guan_header.startsWith('Bearer ')) {
    return null;
  }
  try {
    return jwt.verify(guan_header.slice(7), GUAN_JWT_SECRET);
  } catch (guan_error) {
    return null;
  }
}

// 登录校验
exports.guan_require_login = (req, res, next) => {
  const guan_payload = guan_read_token(req);
  if (!guan_payload) {
    res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
    return;
  }
  req.guan_user = guan_payload;
  next();
};

// 管理员校验
exports.guan_require_admin = (req, res, next) => {
  const guan_payload = guan_read_token(req);
  if (!guan_payload) {
    res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
    return;
  }
  if (guan_payload.guan_role !== 'admin') {
    res.status(403).json({ code: 403, msg: '没有管理员权限', data: null });
    return;
  }
  req.guan_user = guan_payload;
  next();
};
