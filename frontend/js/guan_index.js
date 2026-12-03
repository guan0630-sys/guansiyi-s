/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页逻辑（轮播、推荐歌单、新歌、歌手）
 */
(function () {
  'use strict';

  var guan_song_cache = [];
  var guan_banner_timer = null;
  var guan_banner_index = 0;

  function guan_init_banner() {
    var guan_slides = document.querySelectorAll('.guan_banner_slide');
    var guan_dots = document.querySelectorAll('.guan_banner_dot');
    if (!guan_slides.length) {
      return;
    }

    function guan_show(guan_index) {
      guan_banner_index = (guan_index + guan_slides.length) % guan_slides.length;
      guan_slides.forEach(function (guan_slide, guan_i) {
        guan_slide.classList.toggle('guan_is_active', guan_i === guan_banner_index);
      });
      guan_dots.forEach(function (guan_dot, guan_i) {
        guan_dot.classList.toggle('guan_is_active', guan_i === guan_banner_index);
      });
    }

    function guan_start() {
      guan_banner_timer = setInterval(function () {
        guan_show(guan_banner_index + 1);
      }, 5000);
    }

    function guan_stop() {
      clearInterval(guan_banner_timer);
    }

    document.getElementById('guan_banner_prev').addEventListener('click', function () {
      guan_stop();
      guan_show(guan_banner_index - 1);
      guan_start();
    });
    document.getElementById('guan_banner_next').addEventListener('click', function () {
      guan_stop();
      guan_show(guan_banner_index + 1);
      guan_start();
    });
    guan_dots.forEach(function (guan_dot) {
      guan_dot.addEventListener('click', function () {
        guan_stop();
        guan_show(Number(guan_dot.dataset.index));
        guan_start();
      });
    });

    var guan_banner = document.getElementById('guan_banner');
    guan_banner.addEventListener('mouseenter', guan_stop);
    guan_banner.addEventListener('mouseleave', guan_start);
    guan_start();
  }

  function guan_render_side_auth() {
    var guan_holder = document.getElementById('guan_side_auth');
    var guan_user = window.guan_get_user();
    if (!guan_holder) {
      return;
    }
    if (window.guan_get_token() && guan_user) {
      guan_holder.innerHTML = '<p class="guan_side_text">你好，<strong>' + window.guan_escape(guan_user.nickname || guan_user.username)
        + '</strong><br>今天想听点什么？去个人中心看看收藏与播放记录吧。</p>'
        + '<div class="guan_side_actions">'
        + '<a class="guan_btn guan_btn_primary" href="profile.html">我的音乐</a>'
        + '<a class="guan_btn" href="about.html">了解项目</a>'
        + '</div>';
    }
  }

  function guan_load_playlists() {
    var guan_holder = document.getElementById('guan_home_playlists');
    window.guan_request('/api/playlists?page=1&size=10')
      .then(function (guan_data) {
        if (!guan_data.list.length) {
          guan_holder.innerHTML = '<div class="guan_empty">暂无歌单</div>';
          return;
        }
        guan_holder.innerHTML = guan_data.list.map(function (guan_playlist) {
          return window.guan_cover_card_html({
            href: 'playlist-detail.html?id=' + guan_playlist.id,
            cover: guan_playlist.cover,
            title: guan_playlist.title,
            sub: window.guan_format_count(guan_playlist.playCount) + ' 次播放 · ' + guan_playlist.songCount + ' 首'
          });
        }).join('');
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌单加载失败：', guan_error);
        guan_holder.innerHTML = '<div class="guan_empty">歌单加载失败，请确认后台服务已启动</div>';
      });
  }

  function guan_load_songs() {
    var guan_holder = document.getElementById('guan_home_songs');
    window.guan_request('/api/songs?page=1&size=8')
      .then(function (guan_data) {
        guan_song_cache = guan_data.list;
        if (!guan_data.list.length) {
          guan_holder.innerHTML = '<div class="guan_empty">暂无歌曲</div>';
          return;
        }
        guan_holder.innerHTML = guan_data.list.map(function (guan_song, guan_index) {
          return window.guan_song_row_html(guan_song, guan_index + 1);
        }).join('');
        window.guan_bind_song_play(guan_holder, guan_song_cache);
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌曲加载失败：', guan_error);
        guan_holder.innerHTML = '<div class="guan_empty">歌曲加载失败，请确认后台服务已启动</div>';
      });
  }

  function guan_load_artists() {
    var guan_holder = document.getElementById('guan_home_artists');
    window.guan_request('/api/artists?page=1&size=6')
      .then(function (guan_data) {
        if (!guan_data.list.length) {
          guan_holder.innerHTML = '<div class="guan_empty">暂无歌手</div>';
          return;
        }
        guan_holder.innerHTML = guan_data.list.map(function (guan_artist) {
          return '<a class="guan_artist_card" href="artist.html?id=' + guan_artist.id + '">'
            + '<img class="guan_artist_avatar" src="' + window.guan_escape(guan_artist.avatar) + '" alt="' + window.guan_escape(guan_artist.name) + '">'
            + '<div class="guan_artist_name">' + window.guan_escape(guan_artist.name) + '</div>'
            + '<div class="guan_artist_meta">' + window.guan_escape(guan_artist.region) + ' · ' + guan_artist.songCount + ' 首作品</div>'
            + '</a>';
        }).join('');
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌手加载失败：', guan_error);
        guan_holder.innerHTML = '<div class="guan_empty">歌手加载失败，请确认后台服务已启动</div>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('index');
    guan_render_side_auth();
    guan_init_banner();
    guan_load_playlists();
    guan_load_songs();
    guan_load_artists();
  });
})();
