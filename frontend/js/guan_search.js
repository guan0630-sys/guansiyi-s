/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页逻辑（单曲/歌单搜索、分页、搜索历史）
 */
(function () {
  'use strict';

  var GUAN_HISTORY_KEY = 'guan_search_history';
  var GUAN_HISTORY_MAX = 8;

  var guan_state = {
    kw: '',
    type: 'song',
    page: 1,
    size: 10
  };

  function guan_get_history() {
    try {
      var guan_list = JSON.parse(localStorage.getItem(GUAN_HISTORY_KEY) || '[]');
      return Array.isArray(guan_list) ? guan_list : [];
    } catch (guan_error) {
      console.error('[guan] 搜索历史读取失败：', guan_error);
      return [];
    }
  }

  function guan_save_history(guan_kw) {
    var guan_list = guan_get_history().filter(function (guan_item) {
      return guan_item !== guan_kw;
    });
    guan_list.unshift(guan_kw);
    if (guan_list.length > GUAN_HISTORY_MAX) {
      guan_list = guan_list.slice(0, GUAN_HISTORY_MAX);
    }
    localStorage.setItem(GUAN_HISTORY_KEY, JSON.stringify(guan_list));
    guan_render_history();
  }

  function guan_render_history() {
    var guan_holder = document.getElementById('guan_search_history');
    var guan_list = guan_get_history();
    if (!guan_list.length) {
      guan_holder.innerHTML = '';
      guan_holder.classList.add('guan_hidden');
      return;
    }
    guan_holder.innerHTML = guan_list.map(function (guan_kw) {
      return '<button class="guan_tab" type="button" data-kw="' + window.guan_escape(guan_kw) + '">'
        + window.guan_escape(guan_kw) + '</button>';
    }).join('');
    guan_holder.classList.remove('guan_hidden');
    guan_holder.querySelectorAll('[data-kw]').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        var guan_kw = guan_btn.dataset.kw;
        document.getElementById('guan_search_kw').value = guan_kw;
        guan_do_search(guan_kw);
      });
    });
  }

  function guan_render_tabs() {
    var guan_holder = document.getElementById('guan_search_tabs');
    guan_holder.querySelectorAll('[data-type]').forEach(function (guan_btn) {
      guan_btn.classList.toggle('guan_is_active', guan_btn.dataset.type === guan_state.type);
    });
  }

  function guan_render_songs(guan_list) {
    var guan_holder = document.getElementById('guan_search_result');
    if (!guan_list.length) {
      guan_holder.innerHTML = '<div class="guan_empty">没有找到相关歌曲</div>';
      return;
    }
    guan_holder.innerHTML = '<div class="guan_song_list">' + guan_list.map(function (guan_song, guan_index) {
      return window.guan_song_row_html(guan_song, guan_index + 1);
    }).join('') + '</div>';
    window.guan_bind_song_play(guan_holder, guan_list);
  }

  function guan_render_playlists(guan_list) {
    var guan_holder = document.getElementById('guan_search_result');
    if (!guan_list.length) {
      guan_holder.innerHTML = '<div class="guan_empty">没有找到相关歌单</div>';
      return;
    }
    guan_holder.innerHTML = '<div class="guan_grid">' + guan_list.map(function (guan_playlist) {
      return window.guan_cover_card_html({
        href: 'playlist-detail.html?id=' + guan_playlist.id,
        cover: guan_playlist.cover,
        title: guan_playlist.title,
        sub: window.guan_format_count(guan_playlist.playCount) + ' 次播放 · ' + guan_playlist.songCount + ' 首'
      });
    }).join('') + '</div>';
  }

  function guan_load_results() {
    var guan_holder = document.getElementById('guan_search_result');
    var guan_count = document.getElementById('guan_result_count');
    var guan_pager = document.getElementById('guan_search_pager');

    if (!guan_state.kw) {
      guan_holder.innerHTML = '<div class="guan_empty">输入关键词开始搜索</div>';
      guan_count.textContent = '';
      guan_pager.innerHTML = '';
      return;
    }

    guan_holder.innerHTML = '<div class="guan_empty">正在搜索…</div>';
    guan_count.textContent = '';
    guan_pager.innerHTML = '';

    var guan_url = guan_state.type === 'song'
      ? '/api/songs/search?kw=' + encodeURIComponent(guan_state.kw)
      : '/api/playlists?keyword=' + encodeURIComponent(guan_state.kw);
    guan_url += '&page=' + guan_state.page + '&size=' + guan_state.size;

    window.guan_request(guan_url)
      .then(function (guan_data) {
        console.log('[guan] 搜索结果：', guan_data);
        guan_count.textContent = guan_state.type === 'song'
          ? '共 ' + guan_data.total + ' 首歌曲'
          : '共 ' + guan_data.total + ' 个歌单';

        if (guan_state.type === 'song') {
          guan_render_songs(guan_data.list);
        } else {
          guan_render_playlists(guan_data.list);
        }

        if (guan_data.total > 0) {
          window.guan_render_pagination(guan_pager, guan_data.page, guan_data.total, guan_data.size, function (guan_target) {
            guan_state.page = guan_target;
            guan_load_results();
          });
        }
      })
      .catch(function (guan_error) {
        console.error('[guan] 搜索失败：', guan_error);
        guan_holder.innerHTML = '<div class="guan_empty">搜索失败，请稍后重试</div>';
      });
  }

  function guan_do_search(guan_kw) {
    guan_state.kw = guan_kw;
    guan_state.page = 1;
    guan_save_history(guan_kw);
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', window.location.pathname + '?kw=' + encodeURIComponent(guan_kw));
    }
    guan_load_results();
  }

  function guan_bind_events() {
    document.getElementById('guan_search_form').addEventListener('submit', function (guan_event) {
      guan_event.preventDefault();
      var guan_kw = document.getElementById('guan_search_kw').value.trim();
      if (!guan_kw) {
        window.guan_toast('请输入搜索关键词', 'error');
        return;
      }
      guan_do_search(guan_kw);
    });

    document.getElementById('guan_search_tabs').querySelectorAll('[data-type]').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        if (guan_btn.dataset.type === guan_state.type) {
          return;
        }
        guan_state.type = guan_btn.dataset.type;
        guan_state.page = 1;
        guan_render_tabs();
        guan_load_results();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('');

    var guan_kw = new URLSearchParams(window.location.search).get('kw') || '';
    document.getElementById('guan_search_kw').value = guan_kw;
    guan_bind_events();
    guan_render_history();

    if (guan_kw) {
      guan_state.kw = guan_kw;
      guan_state.page = 1;
      guan_save_history(guan_kw);
      guan_load_results();
    }
  });
})();
