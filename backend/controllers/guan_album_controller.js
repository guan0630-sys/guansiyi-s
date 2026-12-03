/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');

// 专辑列表（用于后台歌曲表单选择专辑）
exports.guan_list = async (req, res) => {
  try {
    const guan_size = Math.min(200, Math.max(1, parseInt(req.query.size, 10) || 100));
    const [guan_rows] = await guan_pool.query(
      `SELECT al.guan_id, al.guan_name, al.guan_cover, al.guan_artist_id,
              ar.guan_name AS guan_artist_name
       FROM guan_album al
       JOIN guan_artist ar ON ar.guan_id = al.guan_artist_id
       ORDER BY al.guan_id DESC LIMIT ?`,
      [guan_size]
    );
    guan_ok(res, guan_rows.map((guan_row) => ({
      id: guan_row.guan_id,
      name: guan_row.guan_name,
      cover: guan_row.guan_cover,
      artistId: guan_row.guan_artist_id,
      artistName: guan_row.guan_artist_name
    })));
  } catch (guan_error) {
    console.error('[guan] 专辑列表失败：', guan_error.message);
    guan_fail(res, '获取专辑列表失败');
  }
};
