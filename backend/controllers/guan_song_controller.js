/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');

const GUAN_SONG_SELECT = `
  SELECT s.guan_id, s.guan_title, s.guan_artist_id, s.guan_album_id, s.guan_cover,
         s.guan_audio_url, s.guan_duration, s.guan_play_count, s.guan_release_date,
         ar.guan_name AS guan_artist_name, al.guan_name AS guan_album_name
  FROM guan_song s
  JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
  JOIN guan_album al ON al.guan_id = s.guan_album_id`;

function guan_map_song(guan_row) {
  return {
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
  };
}

// 列表 / 搜索共用查询
async function guan_query_songs(req, guan_keyword) {
  const guan_page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const guan_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  const guan_artist_id = req.query.artistId;
  const guan_where = [];
  const guan_params = [];

  if (guan_keyword) {
    guan_where.push('(s.guan_title LIKE ? OR ar.guan_name LIKE ? OR al.guan_name LIKE ?)');
    guan_params.push('%' + guan_keyword + '%', '%' + guan_keyword + '%', '%' + guan_keyword + '%');
  }
  if (guan_artist_id) {
    guan_where.push('s.guan_artist_id = ?');
    guan_params.push(guan_artist_id);
  }

  const guan_where_sql = guan_where.length ? ' WHERE ' + guan_where.join(' AND ') : '';
  const guan_count_sql = `
    SELECT COUNT(*) AS guan_total
    FROM guan_song s
    JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
    JOIN guan_album al ON al.guan_id = s.guan_album_id${guan_where_sql}`;

  const [guan_count_rows] = await guan_pool.query(guan_count_sql, guan_params);
  const [guan_rows] = await guan_pool.query(
    GUAN_SONG_SELECT + guan_where_sql + ' ORDER BY s.guan_play_count DESC, s.guan_id DESC LIMIT ? OFFSET ?',
    guan_params.concat([guan_size, (guan_page - 1) * guan_size])
  );

  return {
    total: guan_count_rows[0].guan_total,
    list: guan_rows.map(guan_map_song),
    page: guan_page,
    size: guan_size
  };
}

// 歌曲列表
exports.guan_list = async (req, res) => {
  try {
    const guan_data = await guan_query_songs(req, (req.query.keyword || '').trim());
    guan_ok(res, guan_data);
  } catch (guan_error) {
    console.error('[guan] 歌曲列表失败：', guan_error.message);
    guan_fail(res, '获取歌曲列表失败');
  }
};

// 歌曲搜索
exports.guan_search = async (req, res) => {
  try {
    const guan_data = await guan_query_songs(req, (req.query.kw || req.query.keyword || '').trim());
    guan_ok(res, guan_data);
  } catch (guan_error) {
    console.error('[guan] 歌曲搜索失败：', guan_error.message);
    guan_fail(res, '搜索歌曲失败');
  }
};

// 歌曲详情（附带同歌手推荐）
exports.guan_detail = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query(GUAN_SONG_SELECT + ' WHERE s.guan_id = ?', [req.params.id]);
    if (!guan_rows.length) {
      guan_fail(res, '歌曲不存在');
      return;
    }

    const guan_song = guan_map_song(guan_rows[0]);
    let [guan_related_rows] = await guan_pool.query(
      GUAN_SONG_SELECT + ' WHERE s.guan_artist_id = ? AND s.guan_id <> ? ORDER BY s.guan_play_count DESC LIMIT 4',
      [guan_song.artistId, guan_song.id]
    );

    // 同歌手作品不足时，用热门歌曲补足相关推荐
    if (!guan_related_rows.length) {
      [guan_related_rows] = await guan_pool.query(
        GUAN_SONG_SELECT + ' WHERE s.guan_id <> ? ORDER BY s.guan_play_count DESC LIMIT 4',
        [guan_song.id]
      );
    }

    guan_ok(res, { song: guan_song, related: guan_related_rows.map(guan_map_song) });
  } catch (guan_error) {
    console.error('[guan] 歌曲详情失败：', guan_error.message);
    guan_fail(res, '获取歌曲详情失败');
  }
};
