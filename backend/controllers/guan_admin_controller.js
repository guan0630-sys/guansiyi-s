/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const guan_pool = require('../config/guan_db');
const bcrypt = require('bcryptjs');
const { guan_ok, guan_fail } = require('../utils/guan_response');

const GUAN_ADMIN_SONG_SELECT = `
  SELECT s.guan_id, s.guan_title, s.guan_artist_id, s.guan_album_id, s.guan_cover,
         s.guan_audio_url, s.guan_duration, s.guan_play_count, s.guan_release_date,
         ar.guan_name AS guan_artist_name, al.guan_name AS guan_album_name
  FROM guan_song s
  JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
  JOIN guan_album al ON al.guan_id = s.guan_album_id`;

function guan_song_row(guan_row) {
  return {
    id: guan_row.guan_id,
    title: guan_row.guan_title,
    artistId: guan_row.guan_artist_id,
    artistName: guan_row.guan_artist_name,
    albumId: guan_row.guan_album_id,
    albumName: guan_row.guan_album_name,
    cover: guan_row.guan_cover,
    audioUrl: guan_row.guan_audio_url,
    duration: guan_row.guan_duration,
    playCount: guan_row.guan_play_count,
    releaseDate: guan_row.guan_release_date
  };
}

// 后台歌曲列表
exports.guan_songs = async (req, res) => {
  try {
    const guan_page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const guan_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
    const guan_keyword = (req.query.keyword || '').trim();
    const guan_where = [];
    const guan_params = [];

    if (guan_keyword) {
      guan_where.push('(s.guan_title LIKE ? OR ar.guan_name LIKE ? OR al.guan_name LIKE ?)');
      guan_params.push('%' + guan_keyword + '%', '%' + guan_keyword + '%', '%' + guan_keyword + '%');
    }
    const guan_where_sql = guan_where.length ? ' WHERE ' + guan_where.join(' AND ') : '';

    const [guan_count_rows] = await guan_pool.query(
      `SELECT COUNT(*) AS guan_total FROM guan_song s
       JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
       JOIN guan_album al ON al.guan_id = s.guan_album_id${guan_where_sql}`,
      guan_params
    );
    const [guan_rows] = await guan_pool.query(
      GUAN_ADMIN_SONG_SELECT + guan_where_sql + ' ORDER BY s.guan_id DESC LIMIT ? OFFSET ?',
      guan_params.concat([guan_size, (guan_page - 1) * guan_size])
    );

    guan_ok(res, {
      total: guan_count_rows[0].guan_total,
      page: guan_page,
      size: guan_size,
      list: guan_rows.map(guan_song_row)
    });
  } catch (guan_error) {
    console.error('[guan] 后台歌曲列表失败：', guan_error.message);
    guan_fail(res, '获取歌曲列表失败');
  }
};

// 新增歌曲
exports.guan_create_song = async (req, res) => {
  try {
    const guan_title = (req.body.title || '').trim();
    const guan_artist_id = req.body.artistId;
    const guan_album_id = req.body.albumId;

    if (!guan_title || !guan_artist_id || !guan_album_id) {
      guan_fail(res, '歌曲名、歌手、专辑不能为空');
      return;
    }

    const guan_id = Date.now();
    await guan_pool.query(
      `INSERT INTO guan_song
        (guan_id, guan_title, guan_artist_id, guan_album_id, guan_cover, guan_audio_url, guan_duration, guan_play_count, guan_release_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        guan_id, guan_title, guan_artist_id, guan_album_id,
        req.body.cover || '/images/covers/playlist-18428485896.jpg',
        req.body.audioUrl || '/audio/sample.mp3',
        parseInt(req.body.duration, 10) || 240000,
        parseInt(req.body.playCount, 10) || 0,
        req.body.releaseDate || null
      ]
    );
    guan_ok(res, { id: guan_id }, '新增歌曲成功');
  } catch (guan_error) {
    console.error('[guan] 新增歌曲失败：', guan_error.message);
    guan_fail(res, '新增歌曲失败，请检查歌手与专辑是否存在');
  }
};

// 修改歌曲
exports.guan_update_song = async (req, res) => {
  try {
    const guan_map = {
      title: 'guan_title',
      artistId: 'guan_artist_id',
      albumId: 'guan_album_id',
      cover: 'guan_cover',
      audioUrl: 'guan_audio_url',
      duration: 'guan_duration',
      playCount: 'guan_play_count',
      releaseDate: 'guan_release_date'
    };
    const guan_fields = [];
    const guan_params = [];

    Object.keys(guan_map).forEach((guan_key) => {
      if (req.body[guan_key] !== undefined) {
        guan_fields.push(guan_map[guan_key] + ' = ?');
        guan_params.push(req.body[guan_key]);
      }
    });

    if (!guan_fields.length) {
      guan_fail(res, '没有需要修改的内容');
      return;
    }
    guan_params.push(req.params.id);

    const [guan_result] = await guan_pool.query(
      'UPDATE guan_song SET ' + guan_fields.join(', ') + ' WHERE guan_id = ?',
      guan_params
    );
    if (!guan_result.affectedRows) {
      guan_fail(res, '歌曲不存在');
      return;
    }
    guan_ok(res, {}, '修改歌曲成功');
  } catch (guan_error) {
    console.error('[guan] 修改歌曲失败：', guan_error.message);
    guan_fail(res, '修改歌曲失败');
  }
};

// 删除歌曲
exports.guan_delete_song = async (req, res) => {
  try {
    const [guan_result] = await guan_pool.query('DELETE FROM guan_song WHERE guan_id = ?', [req.params.id]);
    if (!guan_result.affectedRows) {
      guan_fail(res, '歌曲不存在');
      return;
    }
    guan_ok(res, {}, '删除歌曲成功');
  } catch (guan_error) {
    console.error('[guan] 删除歌曲失败：', guan_error.message);
    guan_fail(res, '删除歌曲失败');
  }
};

// 后台歌单列表
exports.guan_playlists = async (req, res) => {
  try {
    const guan_page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const guan_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
    const guan_keyword = (req.query.keyword || '').trim();
    const guan_params = [];
    let guan_where_sql = '';

    if (guan_keyword) {
      guan_where_sql = ' WHERE (p.guan_title LIKE ? OR p.guan_category LIKE ?)';
      guan_params.push('%' + guan_keyword + '%', '%' + guan_keyword + '%');
    }

    const [guan_count_rows] = await guan_pool.query(
      'SELECT COUNT(*) AS guan_total FROM guan_playlist p' + guan_where_sql,
      guan_params
    );
    const [guan_rows] = await guan_pool.query(
      `SELECT p.guan_id, p.guan_title, p.guan_cover, p.guan_category, p.guan_creator_id,
              p.guan_play_count, u.guan_nickname AS guan_creator_name,
              (SELECT COUNT(*) FROM guan_playlist_song ps WHERE ps.guan_playlist_id = p.guan_id) AS guan_song_count
       FROM guan_playlist p LEFT JOIN guan_user u ON u.guan_id = p.guan_creator_id` +
        guan_where_sql + ' ORDER BY p.guan_id DESC LIMIT ? OFFSET ?',
      guan_params.concat([guan_size, (guan_page - 1) * guan_size])
    );

    guan_ok(res, {
      total: guan_count_rows[0].guan_total,
      page: guan_page,
      size: guan_size,
      list: guan_rows.map((guan_row) => ({
        id: guan_row.guan_id,
        title: guan_row.guan_title,
        cover: guan_row.guan_cover,
        category: guan_row.guan_category,
        creatorId: guan_row.guan_creator_id,
        creatorName: guan_row.guan_creator_name,
        playCount: guan_row.guan_play_count,
        songCount: guan_row.guan_song_count
      }))
    });
  } catch (guan_error) {
    console.error('[guan] 后台歌单列表失败：', guan_error.message);
    guan_fail(res, '获取歌单列表失败');
  }
};

// 新增歌单
exports.guan_create_playlist = async (req, res) => {
  try {
    const guan_title = (req.body.title || '').trim();
    if (!guan_title) {
      guan_fail(res, '歌单名称不能为空');
      return;
    }

    const guan_id = Date.now();
    await guan_pool.query(
      `INSERT INTO guan_playlist
        (guan_id, guan_title, guan_cover, guan_description, guan_category, guan_creator_id, guan_play_count)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        guan_id,
        guan_title,
        req.body.cover || '/images/covers/playlist-18359211192.jpg',
        req.body.description || '',
        req.body.category || '精选',
        req.body.creatorId || 1,
        parseInt(req.body.playCount, 10) || 0
      ]
    );
    guan_ok(res, { id: guan_id }, '新增歌单成功');
  } catch (guan_error) {
    console.error('[guan] 新增歌单失败：', guan_error.message);
    guan_fail(res, '新增歌单失败');
  }
};

// 修改歌单
exports.guan_update_playlist = async (req, res) => {
  try {
    const guan_map = {
      title: 'guan_title',
      cover: 'guan_cover',
      description: 'guan_description',
      category: 'guan_category',
      creatorId: 'guan_creator_id',
      playCount: 'guan_play_count'
    };
    const guan_fields = [];
    const guan_params = [];

    Object.keys(guan_map).forEach((guan_key) => {
      if (req.body[guan_key] !== undefined) {
        guan_fields.push(guan_map[guan_key] + ' = ?');
        guan_params.push(req.body[guan_key]);
      }
    });

    if (!guan_fields.length) {
      guan_fail(res, '没有需要修改的内容');
      return;
    }
    guan_params.push(req.params.id);

    const [guan_result] = await guan_pool.query(
      'UPDATE guan_playlist SET ' + guan_fields.join(', ') + ' WHERE guan_id = ?',
      guan_params
    );
    if (!guan_result.affectedRows) {
      guan_fail(res, '歌单不存在');
      return;
    }
    guan_ok(res, {}, '修改歌单成功');
  } catch (guan_error) {
    console.error('[guan] 修改歌单失败：', guan_error.message);
    guan_fail(res, '修改歌单失败');
  }
};

// 删除歌单
exports.guan_delete_playlist = async (req, res) => {
  try {
    const [guan_result] = await guan_pool.query('DELETE FROM guan_playlist WHERE guan_id = ?', [req.params.id]);
    if (!guan_result.affectedRows) {
      guan_fail(res, '歌单不存在');
      return;
    }
    guan_ok(res, {}, '删除歌单成功');
  } catch (guan_error) {
    console.error('[guan] 删除歌单失败：', guan_error.message);
    guan_fail(res, '删除歌单失败');
  }
};

// 后台用户列表
exports.guan_users = async (req, res) => {
  try {
    const guan_page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const guan_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
    const guan_keyword = (req.query.keyword || '').trim();
    const guan_params = [];
    let guan_where_sql = '';

    if (guan_keyword) {
      guan_where_sql = ' WHERE (guan_username LIKE ? OR guan_nickname LIKE ? OR guan_email LIKE ?)';
      guan_params.push('%' + guan_keyword + '%', '%' + guan_keyword + '%', '%' + guan_keyword + '%');
    }

    const [guan_count_rows] = await guan_pool.query(
      'SELECT COUNT(*) AS guan_total FROM guan_user' + guan_where_sql,
      guan_params
    );
    const [guan_rows] = await guan_pool.query(
      `SELECT guan_id, guan_username, guan_nickname, guan_avatar, guan_email, guan_role, guan_created_at
       FROM guan_user` + guan_where_sql + ' ORDER BY guan_id ASC LIMIT ? OFFSET ?',
      guan_params.concat([guan_size, (guan_page - 1) * guan_size])
    );

    guan_ok(res, {
      total: guan_count_rows[0].guan_total,
      page: guan_page,
      size: guan_size,
      list: guan_rows.map((guan_row) => ({
        id: guan_row.guan_id,
        username: guan_row.guan_username,
        nickname: guan_row.guan_nickname,
        avatar: guan_row.guan_avatar,
        email: guan_row.guan_email,
        role: guan_row.guan_role,
        createdAt: guan_row.guan_created_at
      }))
    });
  } catch (guan_error) {
    console.error('[guan] 后台用户列表失败：', guan_error.message);
    guan_fail(res, '获取用户列表失败');
  }
};

// 新增用户
exports.guan_create_user = async (req, res) => {
  try {
    const guan_username = (req.body.username || '').trim();
    const guan_password = req.body.password || '';
    const guan_nickname = (req.body.nickname || guan_username).trim();
    const guan_email = (req.body.email || '').trim();
    const guan_role = req.body.role === 'admin' ? 'admin' : 'user';

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(guan_username)) {
      guan_fail(res, '用户名需为 3-20 位字母、数字或下划线');
      return;
    }
    if (guan_password.length < 6 || guan_password.length > 30) {
      guan_fail(res, '密码长度需为 6-30 位');
      return;
    }
    if (guan_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guan_email)) {
      guan_fail(res, '邮箱格式不正确');
      return;
    }

    const [guan_exists] = await guan_pool.query('SELECT guan_id FROM guan_user WHERE guan_username = ?', [guan_username]);
    if (guan_exists.length) {
      guan_fail(res, '用户名已存在');
      return;
    }

    const [guan_result] = await guan_pool.query(
      `INSERT INTO guan_user (guan_username, guan_password_hash, guan_nickname, guan_avatar, guan_email, guan_role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [guan_username, bcrypt.hashSync(guan_password, 10), guan_nickname, '/images/avatars/user-2.svg', guan_email, guan_role]
    );
    guan_ok(res, { id: guan_result.insertId }, '新增用户成功');
  } catch (guan_error) {
    console.error('[guan] 新增用户失败：', guan_error.message);
    guan_fail(res, '新增用户失败');
  }
};

// 修改用户
exports.guan_update_user = async (req, res) => {
  try {
    const guan_fields = [];
    const guan_params = [];

    if (req.body.nickname !== undefined) {
      guan_fields.push('guan_nickname = ?');
      guan_params.push(String(req.body.nickname).trim());
    }
    if (req.body.email !== undefined) {
      guan_fields.push('guan_email = ?');
      guan_params.push(String(req.body.email).trim());
    }
    if (req.body.role !== undefined) {
      if (req.body.role !== 'user' && req.body.role !== 'admin') {
        guan_fail(res, '角色只能是 user 或 admin');
        return;
      }
      guan_fields.push('guan_role = ?');
      guan_params.push(req.body.role);
    }

    if (!guan_fields.length) {
      guan_fail(res, '没有需要修改的内容');
      return;
    }
    guan_params.push(req.params.id);

    const [guan_result] = await guan_pool.query(
      'UPDATE guan_user SET ' + guan_fields.join(', ') + ' WHERE guan_id = ?',
      guan_params
    );
    if (!guan_result.affectedRows) {
      guan_fail(res, '用户不存在');
      return;
    }
    guan_ok(res, {}, '修改用户成功');
  } catch (guan_error) {
    console.error('[guan] 修改用户失败：', guan_error.message);
    guan_fail(res, '修改用户失败');
  }
};

// 删除用户
exports.guan_delete_user = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.guan_user.guan_id)) {
      guan_fail(res, '不能删除当前登录账号');
      return;
    }
    const [guan_result] = await guan_pool.query('DELETE FROM guan_user WHERE guan_id = ?', [req.params.id]);
    if (!guan_result.affectedRows) {
      guan_fail(res, '用户不存在');
      return;
    }
    guan_ok(res, {}, '删除用户成功');
  } catch (guan_error) {
    console.error('[guan] 删除用户失败：', guan_error.message);
    guan_fail(res, '删除用户失败，该用户可能有关联歌单');
  }
};
