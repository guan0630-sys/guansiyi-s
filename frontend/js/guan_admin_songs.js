/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台歌曲管理脚本（列表、搜索、分页、新增、编辑、删除）
 */
(function () {
  'use strict';

  var guan_page = 1;
  var guan_keyword = '';
  var guan_list = [];
  var guan_artists = [];
  var guan_albums = [];
  var guan_modal = document.getElementById('guan_song_modal');
  var guan_form_error = document.getElementById('guan_song_form_error');
  var guan_save_btn = document.getElementById('guan_song_save');

  if (!window.guan_admin_init('songs', '歌曲管理')) {
    return;
  }

  function guan_find_song(guan_id) {
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      if (String(guan_list[guan_i].id) === String(guan_id)) {
        return guan_list[guan_i];
      }
    }
    return null;
  }

  function guan_fill_select(guan_select, guan_items, guan_placeholder) {
    if (!guan_select) {
      return;
    }
    var guan_html = '<option value="">' + guan_placeholder + '</option>';
    for (var guan_i = 0; guan_i < guan_items.length; guan_i++) {
      guan_html += '<option value="' + window.guan_escape(guan_items[guan_i].id) + '">'
        + window.guan_escape(guan_items[guan_i].name) + '</option>';
    }
    guan_select.innerHTML = guan_html;
  }

  function guan_load_options() {
    window.guan_request('/api/artists?size=100').then(function (guan_data) {
      guan_artists = window.guan_admin_list_of(guan_data);
      guan_fill_select(document.getElementById('guan_song_artist'), guan_artists, '请选择歌手');
    }).catch(function (guan_error) {
      console.error('[guan] 获取歌手选项失败：', guan_error);
      window.guan_toast('歌手列表加载失败', 'error');
    });

    window.guan_request('/api/albums?size=200').then(function (guan_data) {
      guan_albums = window.guan_admin_list_of(guan_data);
      guan_fill_select(document.getElementById('guan_song_album'), guan_albums, '请选择专辑');
    }).catch(function (guan_error) {
      console.error('[guan] 获取专辑选项失败：', guan_error);
      window.guan_toast('专辑列表加载失败', 'error');
    });
  }

  function guan_render_table() {
    var guan_tbody = document.getElementById('guan_song_tbody');
    if (!guan_tbody) {
      return;
    }
    if (!guan_list.length) {
      guan_tbody.innerHTML = '<tr><td colspan="7"><div class="guan_empty">暂无歌曲数据</div></td></tr>';
      return;
    }

    var guan_html = '';
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      var guan_song = guan_list[guan_i];
      var guan_cover = guan_song.cover || window.guan_base + 'images/default-cover.svg';
      guan_html += '<tr>'
        + '<td><img class="guan_table_cover" src="' + window.guan_escape(guan_cover) + '" alt="封面"></td>'
        + '<td>' + window.guan_escape(guan_song.title) + '</td>'
        + '<td>' + window.guan_escape(guan_song.artistName || '未知歌手') + '</td>'
        + '<td>' + window.guan_escape(guan_song.albumName || '') + '</td>'
        + '<td>' + window.guan_format_duration(guan_song.duration) + '</td>'
        + '<td>' + window.guan_format_count(guan_song.playCount) + '</td>'
        + '<td><div class="guan_table_actions">'
        + '<button class="guan_btn guan_btn_small" type="button" data-edit="' + guan_song.id + '">编辑</button>'
        + '<button class="guan_btn guan_btn_small guan_btn_danger" type="button" data-del="' + guan_song.id + '">删除</button>'
        + '</div></td>'
        + '</tr>';
    }
    guan_tbody.innerHTML = guan_html;
  }

  function guan_load_songs(guan_target_page) {
    guan_page = guan_target_page || 1;
    window.guan_request('/api/admin/songs?page=' + guan_page + '&size=8&keyword=' + encodeURIComponent(guan_keyword))
      .then(function (guan_data) {
        console.log('[guan] 歌曲列表：', guan_data);
        guan_list = guan_data.list || [];
        guan_render_table();
        window.guan_render_pagination(
          document.getElementById('guan_song_pager'),
          guan_data.page || 1,
          guan_data.total || 0,
          guan_data.size || 8,
          guan_load_songs
        );
      })
      .catch(function (guan_error) {
        console.error('[guan] 获取歌曲列表失败：', guan_error);
        window.guan_toast(guan_error.message || '获取歌曲列表失败', 'error');
        guan_list = [];
        var guan_tbody = document.getElementById('guan_song_tbody');
        if (guan_tbody) {
          guan_tbody.innerHTML = '<tr><td colspan="7"><div class="guan_empty">歌曲列表加载失败</div></td></tr>';
        }
        document.getElementById('guan_song_pager').innerHTML = '';
      });
  }

  function guan_open_modal(guan_song) {
    guan_form_error.textContent = '';
    document.getElementById('guan_song_id').value = guan_song ? guan_song.id : '';
    document.getElementById('guan_song_modal_title').textContent = guan_song ? '编辑歌曲' : '新增歌曲';
    document.getElementById('guan_song_title').value = guan_song ? (guan_song.title || '') : '';
    document.getElementById('guan_song_artist').value = guan_song ? String(guan_song.artistId || '') : '';
    document.getElementById('guan_song_album').value = guan_song ? String(guan_song.albumId || '') : '';
    document.getElementById('guan_song_cover').value = guan_song ? (guan_song.cover || '') : '';
    document.getElementById('guan_song_audio').value = guan_song ? (guan_song.audioUrl || '') : '/audio/sample.mp3';
    document.getElementById('guan_song_duration').value = guan_song ? (guan_song.duration || '') : 240000;
    document.getElementById('guan_song_play').value = guan_song ? (guan_song.playCount || 0) : 0;
    document.getElementById('guan_song_date').value = guan_song && guan_song.releaseDate
      ? String(guan_song.releaseDate).slice(0, 10)
      : '';
    window.guan_admin_show_modal(guan_modal);
  }

  function guan_close_modal() {
    window.guan_admin_hide_modal(guan_modal);
  }

  function guan_save_song() {
    var guan_id = document.getElementById('guan_song_id').value;
    var guan_title = document.getElementById('guan_song_title').value.trim();
    var guan_artist_id = document.getElementById('guan_song_artist').value;
    var guan_album_id = document.getElementById('guan_song_album').value;
    var guan_cover = document.getElementById('guan_song_cover').value.trim();

    guan_form_error.textContent = '';
    if (!guan_title) {
      guan_form_error.textContent = '请输入歌曲名称';
      return;
    }
    if (!guan_artist_id) {
      guan_form_error.textContent = '请选择歌手';
      return;
    }
    if (!guan_album_id) {
      guan_form_error.textContent = '请选择专辑';
      return;
    }

    var guan_body = {
      title: guan_title,
      artistId: Number(guan_artist_id),
      albumId: Number(guan_album_id),
      audioUrl: document.getElementById('guan_song_audio').value.trim() || '/audio/sample.mp3',
      duration: parseInt(document.getElementById('guan_song_duration').value, 10) || 240000,
      playCount: parseInt(document.getElementById('guan_song_play').value, 10) || 0,
      releaseDate: document.getElementById('guan_song_date').value || null
    };
    if (guan_cover) {
      guan_body.cover = guan_cover;
    }

    guan_save_btn.disabled = true;
    guan_save_btn.textContent = '保存中…';

    window.guan_request(guan_id ? '/api/admin/songs/' + encodeURIComponent(guan_id) : '/api/admin/songs', {
      method: guan_id ? 'PUT' : 'POST',
      body: guan_body
    }).then(function (guan_data) {
      console.log('[guan] 保存歌曲结果：', guan_data);
      window.guan_toast(guan_id ? '修改歌曲成功' : '新增歌曲成功');
      guan_close_modal();
      guan_load_songs(guan_id ? guan_page : 1);
    }).catch(function (guan_error) {
      console.error('[guan] 保存歌曲失败：', guan_error);
      guan_form_error.textContent = guan_error.message || '保存失败';
      window.guan_toast(guan_error.message || '保存失败', 'error');
    }).then(function () {
      guan_save_btn.disabled = false;
      guan_save_btn.textContent = '保存';
    });
  }

  function guan_delete_song(guan_id) {
    var guan_song = guan_find_song(guan_id);
    if (!guan_song) {
      return;
    }
    if (!window.confirm('确定删除歌曲《' + guan_song.title + '》吗？')) {
      return;
    }
    window.guan_request('/api/admin/songs/' + encodeURIComponent(guan_id), { method: 'DELETE' })
      .then(function (guan_data) {
        console.log('[guan] 删除歌曲结果：', guan_data);
        window.guan_toast('删除歌曲成功');
        if (guan_list.length === 1 && guan_page > 1) {
          guan_page -= 1;
        }
        guan_load_songs(guan_page);
      })
      .catch(function (guan_error) {
        console.error('[guan] 删除歌曲失败：', guan_error);
        window.guan_toast(guan_error.message || '删除歌曲失败', 'error');
      });
  }

  document.getElementById('guan_song_tbody').addEventListener('click', function (guan_event) {
    var guan_edit = guan_event.target.closest('[data-edit]');
    if (guan_edit) {
      guan_open_modal(guan_find_song(guan_edit.dataset.edit));
      return;
    }
    var guan_del = guan_event.target.closest('[data-del]');
    if (guan_del) {
      guan_delete_song(guan_del.dataset.del);
    }
  });

  document.getElementById('guan_song_search').addEventListener('click', function () {
    guan_keyword = document.getElementById('guan_song_kw').value.trim();
    guan_load_songs(1);
  });

  document.getElementById('guan_song_kw').addEventListener('keydown', function (guan_event) {
    if (guan_event.key === 'Enter') {
      guan_event.preventDefault();
      guan_keyword = document.getElementById('guan_song_kw').value.trim();
      guan_load_songs(1);
    }
  });

  document.getElementById('guan_song_add').addEventListener('click', function () {
    guan_open_modal(null);
  });
  document.getElementById('guan_song_close').addEventListener('click', guan_close_modal);
  document.getElementById('guan_song_cancel').addEventListener('click', guan_close_modal);
  document.getElementById('guan_song_save').addEventListener('click', guan_save_song);
  document.getElementById('guan_song_form').addEventListener('submit', function (guan_event) {
    guan_event.preventDefault();
    guan_save_song();
  });
  window.guan_admin_bind_modal_mask(guan_modal, guan_close_modal);

  guan_load_options();
  guan_load_songs(1);
})();
