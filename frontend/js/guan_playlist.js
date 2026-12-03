/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌单广场逻辑（分类筛选、歌单网格、分页）
 */
(function () {
  'use strict';

  var guan_state = {
    page: 1,
    size: 10,
    category: ''
  };

  function guan_load_categories() {
    var guan_holder = document.getElementById('guan_category_tabs');
    window.guan_request('/api/playlists/categories')
      .then(function (guan_list) {
        console.log('[guan] 歌单分类：', guan_list);
        var guan_html = '<button class="guan_tab' + (guan_state.category === '' ? ' guan_is_active' : '')
          + '" type="button" data-category="">全部</button>';
        guan_list.forEach(function (guan_item) {
          guan_html += '<button class="guan_tab' + (guan_state.category === guan_item.category ? ' guan_is_active' : '')
            + '" type="button" data-category="' + window.guan_escape(guan_item.category) + '">'
            + window.guan_escape(guan_item.category) + '</button>';
        });
        guan_holder.innerHTML = guan_html;
        guan_bind_categories(guan_holder);
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌单分类加载失败：', guan_error);
        guan_holder.innerHTML = '<button class="guan_tab guan_is_active" type="button" data-category="">全部</button>';
        guan_bind_categories(guan_holder);
      });
  }

  function guan_bind_categories(guan_holder) {
    guan_holder.querySelectorAll('[data-category]').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        var guan_category = guan_btn.dataset.category || '';
        if (guan_category === guan_state.category) {
          return;
        }
        guan_state.category = guan_category;
        guan_state.page = 1;
        guan_holder.querySelectorAll('[data-category]').forEach(function (guan_tab) {
          guan_tab.classList.toggle('guan_is_active', (guan_tab.dataset.category || '') === guan_category);
        });
        guan_load_playlists();
      });
    });
  }

  function guan_load_playlists() {
    var guan_grid = document.getElementById('guan_playlist_grid');
    var guan_pager = document.getElementById('guan_playlist_pager');
    guan_grid.innerHTML = '<div class="guan_empty">正在加载歌单…</div>';
    guan_pager.innerHTML = '';

    var guan_url = '/api/playlists?page=' + guan_state.page + '&size=' + guan_state.size
      + '&category=' + encodeURIComponent(guan_state.category);

    window.guan_request(guan_url)
      .then(function (guan_data) {
        console.log('[guan] 歌单列表：', guan_data);
        if (!guan_data.list.length) {
          guan_grid.innerHTML = '<div class="guan_empty">该分类下暂无歌单</div>';
          return;
        }
        guan_grid.innerHTML = guan_data.list.map(function (guan_playlist) {
          return window.guan_cover_card_html({
            href: 'playlist-detail.html?id=' + guan_playlist.id,
            cover: guan_playlist.cover,
            title: guan_playlist.title,
            sub: window.guan_format_count(guan_playlist.playCount) + ' 次播放 · ' + guan_playlist.songCount + ' 首'
          });
        }).join('');

        window.guan_render_pagination(guan_pager, guan_data.page, guan_data.total, guan_data.size, function (guan_target) {
          guan_state.page = guan_target;
          guan_load_playlists();
          window.scrollTo(0, 0);
        });
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌单列表加载失败：', guan_error);
        guan_grid.innerHTML = '<div class="guan_empty">歌单加载失败，请确认后台服务已启动</div>';
        guan_pager.innerHTML = '';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('playlist');
    guan_load_categories();
    guan_load_playlists();
  });
})();
