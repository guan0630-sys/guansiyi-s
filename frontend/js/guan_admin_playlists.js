/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台歌单管理脚本（列表、搜索、分页、新增、编辑、删除）
 */
(function () {
  'use strict';

  var guan_page = 1;
  var guan_keyword = '';
  var guan_list = [];
  var guan_modal = document.getElementById('guan_playlist_modal');
  var guan_form_error = document.getElementById('guan_playlist_form_error');
  var guan_save_btn = document.getElementById('guan_playlist_save');

  if (!window.guan_admin_init('playlists', '歌单管理')) {
    return;
  }

  function guan_find_playlist(guan_id) {
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      if (String(guan_list[guan_i].id) === String(guan_id)) {
        return guan_list[guan_i];
      }
    }
    return null;
  }

  function guan_render_table() {
    var guan_tbody = document.getElementById('guan_playlist_tbody');
    if (!guan_tbody) {
      return;
    }
    if (!guan_list.length) {
      guan_tbody.innerHTML = '<tr><td colspan="7"><div class="guan_empty">暂无歌单数据</div></td></tr>';
      return;
    }

    var guan_html = '';
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      var guan_playlist = guan_list[guan_i];
      var guan_cover = guan_playlist.cover || window.guan_base + 'images/default-cover.svg';
      guan_html += '<tr>'
        + '<td><img class="guan_table_cover" src="' + window.guan_escape(guan_cover) + '" alt="封面"></td>'
        + '<td>' + window.guan_escape(guan_playlist.title) + '</td>'
        + '<td>' + window.guan_escape(guan_playlist.category || '未分类') + '</td>'
        + '<td>' + (Number(guan_playlist.songCount) || 0) + '</td>'
        + '<td>' + window.guan_format_count(guan_playlist.playCount) + '</td>'
        + '<td>' + window.guan_escape(guan_playlist.creatorName || '云音乐') + '</td>'
        + '<td><div class="guan_table_actions">'
        + '<button class="guan_btn guan_btn_small" type="button" data-edit="' + guan_playlist.id + '">编辑</button>'
        + '<button class="guan_btn guan_btn_small guan_btn_danger" type="button" data-del="' + guan_playlist.id + '">删除</button>'
        + '</div></td>'
        + '</tr>';
    }
    guan_tbody.innerHTML = guan_html;
  }

  function guan_load_playlists(guan_target_page) {
    guan_page = guan_target_page || 1;
    window.guan_request('/api/admin/playlists?page=' + guan_page + '&size=8&keyword=' + encodeURIComponent(guan_keyword))
      .then(function (guan_data) {
        console.log('[guan] 歌单列表：', guan_data);
        guan_list = guan_data.list || [];
        guan_render_table();
        window.guan_render_pagination(
          document.getElementById('guan_playlist_pager'),
          guan_data.page || 1,
          guan_data.total || 0,
          guan_data.size || 8,
          guan_load_playlists
        );
      })
      .catch(function (guan_error) {
        console.error('[guan] 获取歌单列表失败：', guan_error);
        window.guan_toast(guan_error.message || '获取歌单列表失败', 'error');
        guan_list = [];
        var guan_tbody = document.getElementById('guan_playlist_tbody');
        if (guan_tbody) {
          guan_tbody.innerHTML = '<tr><td colspan="7"><div class="guan_empty">歌单列表加载失败</div></td></tr>';
        }
        document.getElementById('guan_playlist_pager').innerHTML = '';
      });
  }

  function guan_fill_form(guan_playlist) {
    document.getElementById('guan_playlist_id').value = guan_playlist ? guan_playlist.id : '';
    document.getElementById('guan_playlist_modal_title').textContent = guan_playlist ? '编辑歌单' : '新增歌单';
    document.getElementById('guan_playlist_title').value = guan_playlist ? (guan_playlist.title || '') : '';
    document.getElementById('guan_playlist_category').value = guan_playlist ? (guan_playlist.category || '') : '';
    document.getElementById('guan_playlist_cover').value = guan_playlist ? (guan_playlist.cover || '') : '';
    document.getElementById('guan_playlist_play').value = guan_playlist ? (guan_playlist.playCount || 0) : 0;
    document.getElementById('guan_playlist_desc').value = '';
  }

  function guan_open_edit(guan_id) {
    var guan_playlist = guan_find_playlist(guan_id);
    if (!guan_playlist) {
      return;
    }
    guan_form_error.textContent = '';
    guan_fill_form(guan_playlist);
    window.guan_admin_show_modal(guan_modal);

    // 列表接口不含简介，编辑时补充获取歌单详情
    window.guan_request('/api/playlists/' + encodeURIComponent(guan_id)).then(function (guan_data) {
      if (document.getElementById('guan_playlist_id').value === String(guan_id) && guan_data && guan_data.playlist) {
        document.getElementById('guan_playlist_desc').value = guan_data.playlist.description || '';
      }
    }).catch(function (guan_error) {
      console.error('[guan] 获取歌单详情失败：', guan_error);
    });
  }

  function guan_close_modal() {
    window.guan_admin_hide_modal(guan_modal);
  }

  function guan_save_playlist() {
    var guan_id = document.getElementById('guan_playlist_id').value;
    var guan_title = document.getElementById('guan_playlist_title').value.trim();
    var guan_cover = document.getElementById('guan_playlist_cover').value.trim();

    guan_form_error.textContent = '';
    if (!guan_title) {
      guan_form_error.textContent = '请输入歌单名称';
      return;
    }

    var guan_body = {
      title: guan_title,
      category: document.getElementById('guan_playlist_category').value.trim() || '精选',
      description: document.getElementById('guan_playlist_desc').value.trim(),
      playCount: parseInt(document.getElementById('guan_playlist_play').value, 10) || 0
    };
    if (guan_cover) {
      guan_body.cover = guan_cover;
    }

    guan_save_btn.disabled = true;
    guan_save_btn.textContent = '保存中…';

    window.guan_request(guan_id ? '/api/admin/playlists/' + encodeURIComponent(guan_id) : '/api/admin/playlists', {
      method: guan_id ? 'PUT' : 'POST',
      body: guan_body
    }).then(function (guan_data) {
      console.log('[guan] 保存歌单结果：', guan_data);
      window.guan_toast(guan_id ? '修改歌单成功' : '新增歌单成功');
      guan_close_modal();
      guan_load_playlists(guan_id ? guan_page : 1);
    }).catch(function (guan_error) {
      console.error('[guan] 保存歌单失败：', guan_error);
      guan_form_error.textContent = guan_error.message || '保存失败';
      window.guan_toast(guan_error.message || '保存失败', 'error');
    }).then(function () {
      guan_save_btn.disabled = false;
      guan_save_btn.textContent = '保存';
    });
  }

  function guan_delete_playlist(guan_id) {
    var guan_playlist = guan_find_playlist(guan_id);
    if (!guan_playlist) {
      return;
    }
    if (!window.confirm('确定删除歌单《' + guan_playlist.title + '》吗？')) {
      return;
    }
    window.guan_request('/api/admin/playlists/' + encodeURIComponent(guan_id), { method: 'DELETE' })
      .then(function (guan_data) {
        console.log('[guan] 删除歌单结果：', guan_data);
        window.guan_toast('删除歌单成功');
        if (guan_list.length === 1 && guan_page > 1) {
          guan_page -= 1;
        }
        guan_load_playlists(guan_page);
      })
      .catch(function (guan_error) {
        console.error('[guan] 删除歌单失败：', guan_error);
        window.guan_toast(guan_error.message || '删除歌单失败', 'error');
      });
  }

  document.getElementById('guan_playlist_tbody').addEventListener('click', function (guan_event) {
    var guan_edit = guan_event.target.closest('[data-edit]');
    if (guan_edit) {
      guan_open_edit(guan_edit.dataset.edit);
      return;
    }
    var guan_del = guan_event.target.closest('[data-del]');
    if (guan_del) {
      guan_delete_playlist(guan_del.dataset.del);
    }
  });

  document.getElementById('guan_playlist_search').addEventListener('click', function () {
    guan_keyword = document.getElementById('guan_playlist_kw').value.trim();
    guan_load_playlists(1);
  });

  document.getElementById('guan_playlist_kw').addEventListener('keydown', function (guan_event) {
    if (guan_event.key === 'Enter') {
      guan_event.preventDefault();
      guan_keyword = document.getElementById('guan_playlist_kw').value.trim();
      guan_load_playlists(1);
    }
  });

  document.getElementById('guan_playlist_add').addEventListener('click', function () {
    guan_form_error.textContent = '';
    guan_fill_form(null);
    window.guan_admin_show_modal(guan_modal);
  });
  document.getElementById('guan_playlist_close').addEventListener('click', guan_close_modal);
  document.getElementById('guan_playlist_cancel').addEventListener('click', guan_close_modal);
  document.getElementById('guan_playlist_save').addEventListener('click', guan_save_playlist);
  document.getElementById('guan_playlist_form').addEventListener('submit', function (guan_event) {
    guan_event.preventDefault();
    guan_save_playlist();
  });
  window.guan_admin_bind_modal_mask(guan_modal, guan_close_modal);

  guan_load_playlists(1);
})();
