/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');

function guan_format_date(guan_date) {
  const guan_year = guan_date.getFullYear();
  const guan_month = String(guan_date.getMonth() + 1).padStart(2, '0');
  const guan_day = String(guan_date.getDate()).padStart(2, '0');
  return guan_year + '-' + guan_month + '-' + guan_day;
}

// 仪表盘总览数据
exports.guan_overview = async (req, res) => {
  try {
    const [guan_user_rows] = await guan_pool.query('SELECT COUNT(*) AS guan_total FROM guan_user');
    const [guan_song_rows] = await guan_pool.query('SELECT COUNT(*) AS guan_total, COALESCE(SUM(guan_play_count), 0) AS guan_play FROM guan_song');
    const [guan_playlist_rows] = await guan_pool.query('SELECT COUNT(*) AS guan_total FROM guan_playlist');
    const [guan_artist_rows] = await guan_pool.query('SELECT COUNT(*) AS guan_total FROM guan_artist');
    const [guan_fav_rows] = await guan_pool.query('SELECT COUNT(*) AS guan_total FROM guan_favorite');

    const [guan_trend_rows] = await guan_pool.query(
      `SELECT DATE_FORMAT(guan_played_at, '%Y-%m-%d') AS guan_date, COUNT(*) AS guan_total
       FROM guan_play_history
       WHERE guan_played_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY guan_date`
    );
    const guan_trend_map = {};
    guan_trend_rows.forEach((guan_row) => {
      guan_trend_map[guan_row.guan_date] = guan_row.guan_total;
    });

    const guan_trend = [];
    for (let guan_i = 6; guan_i >= 0; guan_i--) {
      const guan_date = new Date();
      guan_date.setDate(guan_date.getDate() - guan_i);
      const guan_key = guan_format_date(guan_date);
      guan_trend.push({ date: guan_key, count: guan_trend_map[guan_key] || 0 });
    }

    const [guan_top_rows] = await guan_pool.query(
      `SELECT s.guan_title, s.guan_play_count, ar.guan_name AS guan_artist_name
       FROM guan_song s JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
       ORDER BY s.guan_play_count DESC LIMIT 5`
    );

    guan_ok(res, {
      userCount: guan_user_rows[0].guan_total,
      songCount: guan_song_rows[0].guan_total,
      playlistCount: guan_playlist_rows[0].guan_total,
      artistCount: guan_artist_rows[0].guan_total,
      favoriteCount: guan_fav_rows[0].guan_total,
      playTotal: Number(guan_song_rows[0].guan_play),
      trend: guan_trend,
      topSongs: guan_top_rows.map((guan_row) => ({
        title: guan_row.guan_title,
        artist: guan_row.guan_artist_name,
        playCount: guan_row.guan_play_count
      }))
    });
  } catch (guan_error) {
    console.error('[guan] 仪表盘总览失败：', guan_error.message);
    guan_fail(res, '获取统计数据失败');
  }
};

// 分类统计
exports.guan_category = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query(
      `SELECT guan_category AS guan_name, COUNT(*) AS guan_value
       FROM guan_playlist GROUP BY guan_category ORDER BY guan_value DESC`
    );
    guan_ok(res, guan_rows.map((guan_row) => ({ name: guan_row.guan_name, value: guan_row.guan_value })));
  } catch (guan_error) {
    console.error('[guan] 分类统计失败：', guan_error.message);
    guan_fail(res, '获取分类统计失败');
  }
};
