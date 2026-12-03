/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const bcrypt = require('bcryptjs');
const guan_pool = require('../config/guan_db');
const { guan_ok, guan_fail } = require('../utils/guan_response');
const { guan_sign } = require('../middleware/guan_auth');

function guan_public_user(guan_row) {
  return {
    id: guan_row.guan_id,
    username: guan_row.guan_username,
    nickname: guan_row.guan_nickname,
    avatar: guan_row.guan_avatar,
    email: guan_row.guan_email,
    role: guan_row.guan_role,
    createdAt: guan_row.guan_created_at
  };
}

// 注册
exports.guan_register = async (req, res) => {
  try {
    const guan_username = (req.body.username || '').trim();
    const guan_password = req.body.password || '';
    const guan_nickname = (req.body.nickname || guan_username).trim();
    const guan_email = (req.body.email || '').trim();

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
      guan_fail(res, '用户名已被注册');
      return;
    }

    const guan_hash = bcrypt.hashSync(guan_password, 10);
    const [guan_result] = await guan_pool.query(
      `INSERT INTO guan_user (guan_username, guan_password_hash, guan_nickname, guan_avatar, guan_email, guan_role)
       VALUES (?, ?, ?, ?, ?, 'user')`,
      [guan_username, guan_hash, guan_nickname || guan_username, '/images/avatars/user-2.svg', guan_email]
    );

    const [guan_rows] = await guan_pool.query('SELECT * FROM guan_user WHERE guan_id = ?', [guan_result.insertId]);
    const guan_user = guan_public_user(guan_rows[0]);

    guan_ok(res, { token: guan_sign(guan_rows[0]), user: guan_user }, '注册成功');
  } catch (guan_error) {
    console.error('[guan] 注册失败：', guan_error.message);
    guan_fail(res, '注册失败，请稍后重试');
  }
};

// 登录
exports.guan_login = async (req, res) => {
  try {
    const guan_username = (req.body.username || '').trim();
    const guan_password = req.body.password || '';

    if (!guan_username || !guan_password) {
      guan_fail(res, '请输入用户名和密码');
      return;
    }

    const [guan_rows] = await guan_pool.query('SELECT * FROM guan_user WHERE guan_username = ?', [guan_username]);
    if (!guan_rows.length || !bcrypt.compareSync(guan_password, guan_rows[0].guan_password_hash)) {
      guan_fail(res, '用户名或密码错误');
      return;
    }

    guan_ok(
      res,
      { token: guan_sign(guan_rows[0]), user: guan_public_user(guan_rows[0]) },
      '登录成功'
    );
  } catch (guan_error) {
    console.error('[guan] 登录失败：', guan_error.message);
    guan_fail(res, '登录失败，请稍后重试');
  }
};

// 当前用户信息
exports.guan_profile = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query('SELECT * FROM guan_user WHERE guan_id = ?', [req.guan_user.guan_id]);
    if (!guan_rows.length) {
      guan_fail(res, '用户不存在');
      return;
    }
    guan_ok(res, guan_public_user(guan_rows[0]));
  } catch (guan_error) {
    console.error('[guan] 获取用户信息失败：', guan_error.message);
    guan_fail(res, '获取用户信息失败');
  }
};

// 修改资料
exports.guan_update_profile = async (req, res) => {
  try {
    const guan_nickname = (req.body.nickname || '').trim();
    const guan_email = (req.body.email || '').trim();
    const guan_avatar = (req.body.avatar || '').trim();

    if (!guan_nickname) {
      guan_fail(res, '昵称不能为空');
      return;
    }
    if (guan_nickname.length > 20) {
      guan_fail(res, '昵称不能超过 20 个字符');
      return;
    }
    if (guan_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guan_email)) {
      guan_fail(res, '邮箱格式不正确');
      return;
    }

    const guan_fields = ['guan_nickname = ?'];
    const guan_params = [guan_nickname];
    if (guan_email) {
      guan_fields.push('guan_email = ?');
      guan_params.push(guan_email);
    }
    if (guan_avatar) {
      guan_fields.push('guan_avatar = ?');
      guan_params.push(guan_avatar);
    }
    guan_params.push(req.guan_user.guan_id);

    await guan_pool.query('UPDATE guan_user SET ' + guan_fields.join(', ') + ' WHERE guan_id = ?', guan_params);
    const [guan_rows] = await guan_pool.query('SELECT * FROM guan_user WHERE guan_id = ?', [req.guan_user.guan_id]);
    guan_ok(res, guan_public_user(guan_rows[0]), '资料已更新');
  } catch (guan_error) {
    console.error('[guan] 修改资料失败：', guan_error.message);
    guan_fail(res, '修改资料失败');
  }
};

// 收藏列表
exports.guan_favorites = async (req, res) => {
  try {
    const [guan_fav_rows] = await guan_pool.query(
      'SELECT * FROM guan_favorite WHERE guan_user_id = ? ORDER BY guan_created_at DESC',
      [req.guan_user.guan_id]
    );

    const guan_result = [];
    for (const guan_fav of guan_fav_rows) {
      if (guan_fav.guan_target_type === 'song') {
        const [guan_rows] = await guan_pool.query(
          `SELECT s.guan_id, s.guan_title, s.guan_cover, ar.guan_name AS guan_artist_name
           FROM guan_song s JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id WHERE s.guan_id = ?`,
          [guan_fav.guan_target_id]
        );
        if (guan_rows.length) {
          guan_result.push({
            favoriteId: guan_fav.guan_id,
            type: 'song',
            targetId: guan_rows[0].guan_id,
            title: guan_rows[0].guan_title,
            cover: guan_rows[0].guan_cover,
            subtitle: guan_rows[0].guan_artist_name,
            createdAt: guan_fav.guan_created_at
          });
        }
      } else {
        const [guan_rows] = await guan_pool.query(
          'SELECT guan_id, guan_title, guan_cover, guan_category FROM guan_playlist WHERE guan_id = ?',
          [guan_fav.guan_target_id]
        );
        if (guan_rows.length) {
          guan_result.push({
            favoriteId: guan_fav.guan_id,
            type: 'playlist',
            targetId: guan_rows[0].guan_id,
            title: guan_rows[0].guan_title,
            cover: guan_rows[0].guan_cover,
            subtitle: guan_rows[0].guan_category + '歌单',
            createdAt: guan_fav.guan_created_at
          });
        }
      }
    }

    guan_ok(res, guan_result);
  } catch (guan_error) {
    console.error('[guan] 收藏列表失败：', guan_error.message);
    guan_fail(res, '获取收藏列表失败');
  }
};

// 添加收藏
exports.guan_add_favorite = async (req, res) => {
  try {
    const guan_type = req.body.targetType;
    const guan_target_id = req.body.targetId;

    if (guan_type !== 'song' && guan_type !== 'playlist') {
      guan_fail(res, '收藏类型不正确');
      return;
    }
    if (!guan_target_id) {
      guan_fail(res, '收藏对象不能为空');
      return;
    }

    await guan_pool.query(
      'INSERT IGNORE INTO guan_favorite (guan_user_id, guan_target_type, guan_target_id) VALUES (?, ?, ?)',
      [req.guan_user.guan_id, guan_type, guan_target_id]
    );
    guan_ok(res, {}, '收藏成功');
  } catch (guan_error) {
    console.error('[guan] 添加收藏失败：', guan_error.message);
    guan_fail(res, '收藏失败');
  }
};

// 取消收藏
exports.guan_remove_favorite = async (req, res) => {
  try {
    const [guan_result] = await guan_pool.query(
      'DELETE FROM guan_favorite WHERE guan_id = ? AND guan_user_id = ?',
      [req.params.id, req.guan_user.guan_id]
    );
    if (!guan_result.affectedRows) {
      guan_fail(res, '收藏记录不存在');
      return;
    }
    guan_ok(res, {}, '已取消收藏');
  } catch (guan_error) {
    console.error('[guan] 取消收藏失败：', guan_error.message);
    guan_fail(res, '取消收藏失败');
  }
};

// 播放历史
exports.guan_history = async (req, res) => {
  try {
    const [guan_rows] = await guan_pool.query(
      `SELECT h.guan_id, h.guan_played_at, s.guan_id AS guan_song_id, s.guan_title, s.guan_cover,
              s.guan_duration, ar.guan_name AS guan_artist_name
       FROM guan_play_history h
       JOIN guan_song s ON s.guan_id = h.guan_song_id
       JOIN guan_artist ar ON ar.guan_id = s.guan_artist_id
       WHERE h.guan_user_id = ?
       ORDER BY h.guan_played_at DESC LIMIT 30`,
      [req.guan_user.guan_id]
    );

    guan_ok(res, guan_rows.map((guan_row) => ({
      id: guan_row.guan_id,
      songId: guan_row.guan_song_id,
      title: guan_row.guan_title,
      cover: guan_row.guan_cover,
      artistName: guan_row.guan_artist_name,
      duration: guan_row.guan_duration,
      playedAt: guan_row.guan_played_at
    })));
  } catch (guan_error) {
    console.error('[guan] 播放历史失败：', guan_error.message);
    guan_fail(res, '获取播放历史失败');
  }
};

// 记录播放
exports.guan_add_history = async (req, res) => {
  try {
    const guan_song_id = req.body.songId;
    if (!guan_song_id) {
      guan_fail(res, '歌曲不能为空');
      return;
    }
    await guan_pool.query(
      'INSERT INTO guan_play_history (guan_user_id, guan_song_id) VALUES (?, ?)',
      [req.guan_user.guan_id, guan_song_id]
    );
    guan_ok(res, {}, '已记录播放');
  } catch (guan_error) {
    console.error('[guan] 记录播放失败：', guan_error.message);
    guan_fail(res, '记录播放失败');
  }
};
