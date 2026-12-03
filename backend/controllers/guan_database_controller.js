/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 */
const mysql = require('mysql2/promise');

// 将 MySQL 原始错误转换为便于阅读的中文提示
function guan_format_error(guan_error) {
  const guan_code = guan_error.code || '';

  if (guan_code === 'ER_ACCESS_DENIED_ERROR') {
    return '用户名或密码错误，数据库拒绝访问';
  }
  if (guan_code === 'ECONNREFUSED') {
    return '无法连接数据库服务，请确认 MySQL 已启动且端口正确';
  }
  if (guan_code === 'ENOTFOUND') {
    return '数据库主机地址不存在，请检查配置';
  }
  if (guan_code === 'ETIMEDOUT' || guan_code === 'PROTOCOL_SEQUENCE_TIMEOUT') {
    return '数据库连接超时，请检查网络或 MySQL 服务状态';
  }
  if (guan_code === 'ER_NOT_SUPPORTED_AUTH_MODE') {
    return 'MySQL 认证方式不受支持，请检查账号认证插件';
  }
  return '数据库连接失败：' + (guan_error.message || '未知错误');
}

// 使用用户输入的用户名、密码测试数据库连接
exports.guan_test_connection = async (req, res) => {
  const guan_username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  const guan_password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!guan_username || !guan_password) {
    res.json({ code: 1, msg: '用户名和密码不能为空', data: {} });
    return;
  }

  const guan_host = process.env.DB_HOST || 'localhost';
  const guan_port = Number(process.env.DB_PORT) || 3306;
  const guan_db_name = process.env.DB_NAME || '';
  let guan_connection = null;

  try {
    guan_connection = await mysql.createConnection({
      host: guan_host,
      port: guan_port,
      user: guan_username,
      password: guan_password,
      connectTimeout: 8000,
      // MySQL 8 默认使用 caching_sha2_password，本地测试需允许获取公钥
      allowPublicKeyRetrieval: true
    });

    const [guan_version_rows] = await guan_connection.query('SELECT VERSION() AS guan_version');
    const [guan_db_rows] = await guan_connection.query('SHOW DATABASES LIKE ?', [guan_db_name]);
    const guan_database_exists = guan_db_rows.length > 0;
    const guan_version = guan_version_rows[0].guan_version;

    console.log('[guan] 数据库连接成功：' + guan_username + '@' + guan_host + ':' + guan_port);

    res.json({
      code: 0,
      msg: guan_database_exists
        ? '数据库连接成功，项目数据库已存在'
        : '数据库连接成功，项目数据库尚未创建',
      data: {
        mysqlVersion: guan_version,
        host: guan_host,
        port: guan_port,
        database: guan_db_name,
        databaseExists: guan_database_exists
      }
    });
  } catch (guan_error) {
    console.error('[guan] 数据库连接失败：' + (guan_error.code || '') + ' ' + guan_error.message);

    res.json({
      code: 1,
      msg: guan_format_error(guan_error),
      data: {
        errorCode: guan_error.code || ''
      }
    });
  } finally {
    if (guan_connection) {
      try {
        await guan_connection.end();
      } catch (guan_close_error) {
        console.error('[guan] 关闭数据库连接出错：' + guan_close_error.message);
      }
    }
  }
};
