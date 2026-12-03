/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');

const GUAN_PLAYLIST_SELECT = `
  SELECT p.guan_id, p.guan_title, p.guan_cover, p.guan_description, p.guan_category,
         p.guan_creator_id, p.guan_play_count, p.guan_created_at,
         u.guan_nickname AS guan_creator_name,
         (SELECT COUNT(*) FROM guan_playlist_song ps WHERE ps.guan_playlist_id = p.guan_id) AS guan_song_count
  FROM guan_playlist p
  LEFT JOIN guan_user u ON u.guan_id = p.guan_creator_id`;

function guan_map_playlist(guan_row) {
  return {
    id: guan_row.guan_id,
    title: guan_row.guan_title,
    cover: guan_row.guan_cover,
    description: guan_row.guan_description,
    category: guan_row.guan_category,
    creatorId: guan_row.guan_creator_id,
    creatorName: guan_row.guan_creator_name || '云音乐',
    playCount: guan_row.guan_play_count,
    songCount: guan_row.guan_song_count,
    createdAt: guan_row.guan_created_at
  };
}

// 歌单列表
exports.guan_list = async (req, res) => {
  try {
    const guan_page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const guan_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
    const guan_category = (req.query.category || '').trim();
    const guan_keyword = (req.query.keyword || '').trim();
    const guan_where = [];
    const guan_params = [];

    if (guan_category && guan_category !== '全部') {
      guan_where.push('p.guan_category = ?');
      guan_params.push(guan_category);
    }
    if (guan_keyword) {
      guan_where.push('(p.guan_title LIKE ? OR p.guan_description LIKE ?)');
      guan_params.push('%' + guan_keyword + '%', '%' + guan_keyword + '%');
    }

    const guan_where_sql = guan_where.length ? ' WHERE ' + guan_where.join(' AND ') : '';
    const [guan_count_rows] = await guan_pool.query(
      'SELECT COUNT(*) AS guan_total FROM guan_playlist p' + guan_where_sql,
      guan_params
    );
    const [guan_rows] = await guan_pool.query(
      GUAN_PLAYLIST_SELECT + guan_where_sql + ' ORDER BY p.guan_play_count DESC LIMIT ? OFFSET ?',
      guan_params.concat([guan_size, (guan_page - 1) * guan_size])
    );

    guan_ok(res, {
      total: guan_count_rows[0].guan_total,
      list: guan_rows.map(guan_map_playlist),
      page: guan_page,
      size: guan_size
    });
  } catch (guan_error) {
    console.error('[guan] 歌单列表失败：', guan_error.message);
    guan_fail(res, '获取歌单列表失败');
  }
};

// 歌单详情（含歌曲列表）
exports.guan_detail = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query(GUAN_PLAYLIST_SELECT + ' WHERE p.guan_id = ?', [req.params.id]);
    if (!guan_rows.length) {
      guan_fail(res, '歌单不存在');
      return;
    }

    const [guan_songs] = await guan_pool.query(
      `SELECT s.guan_id, s.guan_title, s.guan_cover, s.guan_audio_url, s.guan_duration,
              s.guan_play_count, s.guan_release_date, s.guan_artist_id, s.guan_album_id,
              ar.guan_name AS guan_artist_name, al.guan_name AS guan_album_name, ps.guan_sort_order
       FROM guan_playlist_song ps
       JOIN guan_song s ON s.guan_id = ps.guan_song_id
       JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
       JOIN guan_album al ON al.guan_id = s.guan_album_id
       WHERE ps.guan_playlist_id = ?
       ORDER BY ps.guan_sort_order ASC`,
      [req.params.id]
    );

    guan_ok(res, {
      playlist: guan_map_playlist(guan_rows[0]),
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
        albumName: guan_row.guan_album_name,
        sortOrder: guan_row.guan_sort_order
      }))
    });
  } catch (guan_error) {
    console.error('[guan] 歌单详情失败：', guan_error.message);
    guan_fail(res, '获取歌单详情失败');
  }
};

// 歌单分类
exports.guan_categories = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query(
      'SELECT guan_category AS guan_category, COUNT(*) AS guan_total FROM guan_playlist GROUP BY guan_category ORDER BY guan_total DESC'
    );
    guan_ok(res, guan_rows.map((guan_row) => ({ category: guan_row.guan_category, total: guan_row.guan_total })));
  } catch (guan_error) {
    console.error('[guan] 歌单分类失败：', guan_error.message);
    guan_fail(res, '获取歌单分类失败');
  }
};
