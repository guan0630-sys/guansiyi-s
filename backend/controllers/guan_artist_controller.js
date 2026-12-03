/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');

// 歌手列表
exports.guan_list = async (req, res) => {
  try {
    const guan_page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const guan_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
    const guan_keyword = (req.query.keyword || '').trim();
    const guan_params = [];
    let guan_where_sql = '';

    if (guan_keyword) {
      guan_where_sql = ' WHERE guan_name LIKE ?';
      guan_params.push('%' + guan_keyword + '%');
    }

    const [guan_count_rows] = await guan_pool.query(
      'SELECT COUNT(*) AS guan_total FROM guan_artist' + guan_where_sql,
      guan_params
    );
    const [guan_rows] = await guan_pool.query(
      `SELECT ar.guan_id, ar.guan_name, ar.guan_avatar, ar.guan_region, ar.guan_intro,
              (SELECT COUNT(*) FROM guan_song s WHERE s.guan_artist_id = ar.guan_id) AS guan_song_count
       FROM guan_artist ar` + guan_where_sql + ' ORDER BY guan_song_count DESC, ar.guan_id ASC LIMIT ? OFFSET ?',
      guan_params.concat([guan_size, (guan_page - 1) * guan_size])
    );

    guan_ok(res, {
      total: guan_count_rows[0].guan_total,
      page: guan_page,
      size: guan_size,
      list: guan_rows.map((guan_row) => ({
        id: guan_row.guan_id,
        name: guan_row.guan_name,
        avatar: guan_row.guan_avatar,
        region: guan_row.guan_region,
        intro: guan_row.guan_intro,
        songCount: guan_row.guan_song_count
      }))
    });
  } catch (guan_error) {
    console.error('[guan] 歌手列表失败：', guan_error.message);
    guan_fail(res, '获取歌手列表失败');
  }
};

// 歌手详情及作品
exports.guan_detail = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query(
      'SELECT guan_id, guan_name, guan_avatar, guan_region, guan_intro FROM guan_artist WHERE guan_id = ?',
      [req.params.id]
    );
    if (!guan_rows.length) {
      guan_fail(res, '歌手不存在');
      return;
    }

    const [guan_songs] = await guan_pool.query(
      `SELECT s.guan_id, s.guan_title, s.guan_cover, s.guan_audio_url, s.guan_duration,
              s.guan_play_count, s.guan_release_date, s.guan_artist_id, s.guan_album_id,
              ar.guan_name AS guan_artist_name, al.guan_name AS guan_album_name
       FROM guan_song s
       JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
       JOIN guan_album al ON al.guan_id = s.guan_album_id
       WHERE s.guan_artist_id = ?
       ORDER BY s.guan_play_count DESC`,
      [req.params.id]
    );

    guan_ok(res, {
      artist: {
        id: guan_rows[0].guan_id,
        name: guan_rows[0].guan_name,
        avatar: guan_rows[0].guan_avatar,
        region: guan_rows[0].guan_region,
        intro: guan_rows[0].guan_intro
      },
      songs: guan_songs.map((guan_row) => ({
        id: guan_row.guan_id,
        title: guan_row.guan_title,
        cover: guan_row.guan_cover,
        audioUrl: guan_row.guan_audio_url,
        duration: guan_row.guan_duration,
        playCount: guan_row.guan_play_count,
        releaseDate: guan_row.guan_release_date,
        artistId: guan_row.guan_artist_id,
        artistName: guan_row.guan_artist_name,
        albumId: guan_row.guan_album_id,
        albumName: guan_row.guan_album_name
      }))
    });
  } catch (guan_error) {
    console.error('[guan] 歌手详情失败：', guan_error.message);
    guan_fail(res, '获取歌手详情失败');
  }
};
