/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌手页逻辑（歌手列表与歌手详情）
 */
(function () {
  'use strict';

  var guan_artist_id = new URLSearchParams(window.location.search).get('id');
  var guan_state = {
    page: 1,
    size: 12
  };

  function guan_load_artists() {
    var guan_grid = document.getElementById('guan_artist_grid');
    var guan_pager = document.getElementById('guan_artist_pager');
    guan_grid.innerHTML = '<div class="guan_empty">正在加载歌手…</div>';
    guan_pager.innerHTML = '';

    window.guan_request('/api/artists?page=' + guan_state.page + '&size=' + guan_state.size)
      .then(function (guan_data) {
        console.log('[guan] 歌手列表：', guan_data);
        if (!guan_data.list.length) {
          guan_grid.innerHTML = '<div class="guan_empty">暂无歌手</div>';
          return;
        }
        guan_grid.innerHTML = guan_data.list.map(function (guan_artist) {
          return '<a class="guan_artist_card" href="artist.html?id=' + guan_artist.id + '">'
            + '<img class="guan_artist_avatar" src="' + window.guan_escape(guan_artist.avatar) + '" alt="' + window.guan_escape(guan_artist.name) + '">'
            + '<div class="guan_artist_name">' + window.guan_escape(guan_artist.name) + '</div>'
            + '<div class="guan_artist_meta">' + window.guan_escape(guan_artist.region || '未知地区')
            + ' · ' + guan_artist.songCount + ' 首作品</div>'
            + '</a>';
        }).join('');

        window.guan_render_pagination(guan_pager, guan_data.page, guan_data.total, guan_data.size, function (guan_target) {
          guan_state.page = guan_target;
          guan_load_artists();
          window.scrollTo(0, 0);
        });
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌手列表加载失败：', guan_error);
        guan_grid.innerHTML = '<div class="guan_empty">歌手加载失败，请确认后台服务已启动</div>';
        guan_pager.innerHTML = '';
      });
  }

  function guan_detail_html(guan_artist, guan_songs) {
    var guan_avatar = guan_artist.avatar || window.guan_base + 'images/default-cover.svg';
    return '<div class="guan_detail_head">'
      + '<img class="guan_detail_cover" src="' + window.guan_escape(guan_avatar) + '" alt="' + window.guan_escape(guan_artist.name) + '" style="border-radius:50%">'
      + '<div class="guan_detail_info">'
      + '<span class="guan_detail_tag">歌手</span>'
      + '<h1 class="guan_detail_title">' + window.guan_escape(guan_artist.name) + '</h1>'
      + '<div class="guan_detail_meta">'
      + '<span>地区：' + window.guan_escape(guan_artist.region || '未知地区') + '</span>'
      + '<span>作品：' + guan_songs.length + ' 首</span>'
      + '</div>'
      + '<p class="guan_detail_desc">' + window.guan_escape(guan_artist.intro || '暂无简介') + '</p>'
      + '<div class="guan_detail_actions">'
      + '<button class="guan_btn guan_btn_primary" type="button" id="guan_artist_play_all">播放全部</button>'
      + '<a class="guan_btn" href="artist.html">返回歌手列表</a>'
      + '</div>'
      + '</div></div>'
      + '<div class="guan_section">'
      + '<div class="guan_section_head">'
      + '<h2 class="guan_section_title">热门作品</h2>'
      + '</div>'
      + '<div class="guan_song_list" id="guan_artist_songs"></div>'
      + '</div>';
  }

  function guan_render_detail(guan_data) {
    var guan_artist = guan_data.artist;
    var guan_songs = guan_data.songs || [];
    var guan_holder = document.getElementById('guan_artist_detail');
    var guan_song_holder;

    document.title = guan_artist.name + ' - 网易云音乐（模仿版）';
    guan_holder.innerHTML = guan_detail_html(guan_artist, guan_songs);

    guan_song_holder = document.getElementById('guan_artist_songs');
    if (!guan_songs.length) {
      guan_song_holder.innerHTML = '<div class="guan_empty">该歌手暂无作品</div>';
    } else {
      guan_song_holder.innerHTML = guan_songs.map(function (guan_song, guan_index) {
        return window.guan_song_row_html(guan_song, guan_index + 1);
      }).join('');
      window.guan_bind_song_play(guan_song_holder, guan_songs);
    }

    document.getElementById('guan_artist_play_all').addEventListener('click', function () {
      if (!guan_songs.length) {
        window.guan_toast('该歌手暂无作品', 'error');
        return;
      }
      window.guan_play_song(guan_songs[0]);
    });
  }

  function guan_load_detail() {
    var guan_holder = document.getElementById('guan_artist_detail');
    var guan_list = document.getElementById('guan_artist_list');
    guan_list.classList.add('guan_hidden');

    window.guan_request('/api/artists/' + encodeURIComponent(guan_artist_id))
      .then(function (guan_data) {
        console.log('[guan] 歌手详情：', guan_data);
        guan_render_detail(guan_data);
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌手详情加载失败：', guan_error);
        guan_holder.innerHTML = '<div class="guan_empty">歌手不存在或已下架<br><br>'
          + '<a class="guan_btn" href="artist.html">返回歌手列表</a></div>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('artist');
    if (guan_artist_id) {
      guan_load_detail();
    } else {
      guan_load_artists();
    }
  });
})();
