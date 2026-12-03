/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌单详情逻辑（信息展示、播放全部、收藏歌单、歌曲列表）
 */
(function () {
  'use strict';

  var guan_playlist_id = new URLSearchParams(window.location.search).get('id');
  var guan_songs = [];

  function guan_login_redirect() {
    window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
  }

  function guan_empty_html() {
    return '<div class="guan_empty">歌单不存在或已下架<br><br>'
      + '<a class="guan_btn" href="playlist.html">返回歌单广场</a></div>';
  }

  function guan_detail_html(guan_playlist) {
    var guan_cover = guan_playlist.cover || window.guan_base + 'images/default-cover.svg';
    return '<div class="guan_detail_head">'
      + '<img class="guan_detail_cover" src="' + window.guan_escape(guan_cover) + '" alt="' + window.guan_escape(guan_playlist.title) + '">'
      + '<div class="guan_detail_info">'
      + '<span class="guan_detail_tag">' + window.guan_escape(guan_playlist.category || '歌单') + '</span>'
      + '<h1 class="guan_detail_title">' + window.guan_escape(guan_playlist.title) + '</h1>'
      + '<div class="guan_detail_meta">'
      + '<span>创建者：' + window.guan_escape(guan_playlist.creatorName || '云音乐') + '</span>'
      + '<span>播放量：' + window.guan_format_count(guan_playlist.playCount) + '</span>'
      + '<span>歌曲数：' + guan_songs.length + ' 首</span>'
      + '<span>创建时间：' + window.guan_format_date(guan_playlist.createdAt) + '</span>'
      + '</div>'
      + '<p class="guan_detail_desc">' + window.guan_escape(guan_playlist.description || '暂无简介') + '</p>'
      + '<div class="guan_detail_actions">'
      + '<button class="guan_btn guan_btn_primary" type="button" id="guan_play_all">播放全部</button>'
      + '<button class="guan_btn" type="button" id="guan_fav_btn">收藏歌单</button>'
      + '<a class="guan_btn" href="playlist.html">返回歌单</a>'
      + '</div>'
      + '</div></div>'
      + '<div class="guan_song_list" id="guan_playlist_songs" style="margin-top:22px"></div>';
  }

  function guan_render_playlist(guan_playlist) {
    var guan_holder = document.getElementById('guan_playlist_detail');
    document.title = guan_playlist.title;
    guan_holder.innerHTML = guan_detail_html(guan_playlist);

    var guan_song_holder = document.getElementById('guan_playlist_songs');
    if (!guan_songs.length) {
      guan_song_holder.innerHTML = '<div class="guan_empty">该歌单还没有歌曲</div>';
    } else {
      guan_song_holder.innerHTML = guan_songs.map(function (guan_song, guan_index) {
        return window.guan_song_row_html(guan_song, guan_index + 1);
      }).join('');
      window.guan_bind_song_play(guan_song_holder, guan_songs);
    }

    document.getElementById('guan_play_all').addEventListener('click', function () {
      if (!guan_songs.length) {
        window.guan_toast('该歌单还没有歌曲', 'error');
        return;
      }
      window.guan_play_song(guan_songs[0]);
    });

    document.getElementById('guan_fav_btn').addEventListener('click', guan_favorite_playlist);
  }

  function guan_favorite_playlist() {
    if (!window.guan_get_token()) {
      guan_login_redirect();
      return;
    }
    var guan_btn = document.getElementById('guan_fav_btn');
    guan_btn.disabled = true;
    window.guan_request('/api/user/favorites', {
      method: 'POST',
      body: { targetType: 'playlist', targetId: guan_playlist_id }
    })
      .then(function (guan_data) {
        console.log('[guan] 歌单收藏成功：', guan_data);
        window.guan_toast('收藏成功');
        guan_btn.textContent = '已收藏';
        guan_btn.disabled = false;
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌单收藏失败：', guan_error);
        window.guan_toast(guan_error.message || '收藏失败', 'error');
        guan_btn.disabled = false;
      });
  }

  function guan_load_detail() {
    var guan_holder = document.getElementById('guan_playlist_detail');
    if (!guan_playlist_id) {
      guan_holder.innerHTML = guan_empty_html();
      return;
    }
    window.guan_request('/api/playlists/' + encodeURIComponent(guan_playlist_id))
      .then(function (guan_data) {
        console.log('[guan] 歌单详情：', guan_data);
        guan_songs = guan_data.songs || [];
        guan_render_playlist(guan_data.playlist);
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌单详情加载失败：', guan_error);
        guan_holder.innerHTML = guan_empty_html();
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('playlist');
    guan_load_detail();
  });
})();
