/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 */
const express = require('express');
const guan_auth = require('../middleware/guan_auth');

const guan_index_controller = require('../controllers/guan_index_controller');
const guan_database_controller = require('../controllers/guan_database_controller');
const guan_song_controller = require('../controllers/guan_song_controller');
const guan_playlist_controller = require('../controllers/guan_playlist_controller');
const guan_artist_controller = require('../controllers/guan_artist_controller');
const guan_album_controller = require('../controllers/guan_album_controller');
const guan_user_controller = require('../controllers/guan_user_controller');
const guan_admin_controller = require('../controllers/guan_admin_controller');
const guan_stats_controller = require('../controllers/guan_stats_controller');
const guan_ai_controller = require('../controllers/guan_ai_controller');

const guan_router = express.Router();

// 基础
guan_router.get('/health', guan_index_controller.guan_health);
guan_router.post('/database/test', guan_database_controller.guan_test_connection);

// 公共数据
guan_router.get('/songs', guan_song_controller.guan_list);
guan_router.get('/songs/search', guan_song_controller.guan_search);
guan_router.get('/songs/:id', guan_song_controller.guan_detail);
guan_router.get('/playlists', guan_playlist_controller.guan_list);
guan_router.get('/playlists/categories', guan_playlist_controller.guan_categories);
guan_router.get('/playlists/:id', guan_playlist_controller.guan_detail);
guan_router.get('/artists', guan_artist_controller.guan_list);
guan_router.get('/artists/:id', guan_artist_controller.guan_detail);
guan_router.get('/albums', guan_album_controller.guan_list);

// 用户与鉴权
guan_router.post('/user/register', guan_user_controller.guan_register);
guan_router.post('/user/login', guan_user_controller.guan_login);
guan_router.get('/user/profile', guan_auth.guan_require_login, guan_user_controller.guan_profile);
guan_router.put('/user/profile', guan_auth.guan_require_login, guan_user_controller.guan_update_profile);
guan_router.get('/user/favorites', guan_auth.guan_require_login, guan_user_controller.guan_favorites);
guan_router.post('/user/favorites', guan_auth.guan_require_login, guan_user_controller.guan_add_favorite);
guan_router.delete('/user/favorites/:id', guan_auth.guan_require_login, guan_user_controller.guan_remove_favorite);
guan_router.get('/user/history', guan_auth.guan_require_login, guan_user_controller.guan_history);
guan_router.post('/user/history', guan_auth.guan_require_login, guan_user_controller.guan_add_history);

// AI
guan_router.post('/ai/review', guan_auth.guan_require_login, guan_ai_controller.guan_review);

// 后台管理
guan_router.get('/admin/songs', guan_auth.guan_require_admin, guan_admin_controller.guan_songs);
guan_router.post('/admin/songs', guan_auth.guan_require_admin, guan_admin_controller.guan_create_song);
guan_router.put('/admin/songs/:id', guan_auth.guan_require_admin, guan_admin_controller.guan_update_song);
guan_router.delete('/admin/songs/:id', guan_auth.guan_require_admin, guan_admin_controller.guan_delete_song);
guan_router.get('/admin/playlists', guan_auth.guan_require_admin, guan_admin_controller.guan_playlists);
guan_router.post('/admin/playlists', guan_auth.guan_require_admin, guan_admin_controller.guan_create_playlist);
guan_router.put('/admin/playlists/:id', guan_auth.guan_require_admin, guan_admin_controller.guan_update_playlist);
guan_router.delete('/admin/playlists/:id', guan_auth.guan_require_admin, guan_admin_controller.guan_delete_playlist);
guan_router.get('/admin/users', guan_auth.guan_require_admin, guan_admin_controller.guan_users);
guan_router.post('/admin/users', guan_auth.guan_require_admin, guan_admin_controller.guan_create_user);
guan_router.put('/admin/users/:id', guan_auth.guan_require_admin, guan_admin_controller.guan_update_user);
guan_router.delete('/admin/users/:id', guan_auth.guan_require_admin, guan_admin_controller.guan_delete_user);
guan_router.get('/admin/stats/overview', guan_auth.guan_require_admin, guan_stats_controller.guan_overview);
guan_router.get('/admin/stats/category', guan_auth.guan_require_admin, guan_stats_controller.guan_category);

module.exports = guan_router;
