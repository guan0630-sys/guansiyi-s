/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心逻辑（资料、收藏、播放历史、账号设置）
 */
(function () {
  'use strict';

  var guan_profile = null;
  var guan_favorites = [];
  var guan_history = [];

  function guan_avatar_src(guan_url) {
    return guan_url || 'images/avatars/user-2.svg';
  }

  function guan_format_time(guan_value) {
    if (!guan_value) {
      return '未知时间';
    }
    return String(guan_value).replace('T', ' ').slice(0, 16);
  }

  function guan_switch_panel(guan_key) {
    document.querySelectorAll('.guan_profile_tab').forEach(function (guan_tab) {
      guan_tab.classList.toggle('guan_is_active', guan_tab.dataset.tab === guan_key);
    });
    document.querySelectorAll('.guan_panel').forEach(function (guan_panel) {
      guan_panel.classList.toggle('guan_hidden', guan_panel.dataset.panel !== guan_key);
    });
  }

  function guan_render_head() {
    var guan_holder = document.getElementById('guan_profile_head');
    if (!guan_profile) {
      return;
    }

    guan_holder.innerHTML = '<img class="guan_profile_avatar" src="' + window.guan_escape(guan_avatar_src(guan_profile.avatar)) + '" alt="用户头像">'
      + '<div style="flex:1;min-width:0;">'
      + '<div class="guan_profile_name">' + window.guan_escape(guan_profile.nickname || guan_profile.username) + '</div>'
      + '<div class="guan_profile_meta">用户名：' + window.guan_escape(guan_profile.username)
      + ' &nbsp;·&nbsp; 邮箱：' + window.guan_escape(guan_profile.email || '未填写') + '</div>'
      + '<div class="guan_profile_meta">注册时间：' + window.guan_escape(window.guan_format_date(guan_profile.createdAt)) + '</div>'
      + '<div class="guan_profile_stats">'
      + '<div class="guan_profile_stat"><strong>' + guan_favorites.length + '</strong><span>我的收藏</span></div>'
      + '<div class="guan_profile_stat"><strong>' + guan_history.length + '</strong><span>播放历史</span></div>'
      + '</div>'
      + '</div>'
      + '<button class="guan_btn guan_btn_small" id="guan_profile_logout" type="button" style="margin-left:auto;">退出登录</button>';

    document.getElementById('guan_profile_logout').addEventListener('click', function () {
      window.guan_clear_auth();
      window.guan_toast('已退出登录');
      setTimeout(function () {
        window.location.href = 'index.html';
      }, 300);
    });
  }

  function guan_render_favorites() {
    var guan_holder = document.getElementById('guan_panel_favorites');
    if (!guan_favorites.length) {
      guan_holder.innerHTML = '<div class="guan_empty">还没有收藏任何内容，去发现音乐逛逛吧</div>';
      return;
    }

    guan_holder.innerHTML = '<div class="guan_grid">' + guan_favorites.map(function (guan_item) {
      var guan_href = guan_item.type === 'song'
        ? 'song-detail.html?id=' + guan_item.targetId
        : 'playlist-detail.html?id=' + guan_item.targetId;
      return '<div class="guan_fav_item" style="display:flex;flex-direction:column;">'
        + window.guan_cover_card_html({
          href: guan_href,
          cover: guan_item.cover,
          title: guan_item.title,
          sub: guan_item.subtitle
        })
        + '<button class="guan_btn guan_btn_small guan_btn_danger" type="button" data-fav-id="'
        + guan_item.favoriteId + '" style="margin-top:8px;">取消收藏</button>'
        + '</div>';
    }).join('') + '</div>';

    guan_holder.querySelectorAll('[data-fav-id]').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        guan_remove_favorite(guan_btn.dataset.favId);
      });
    });
  }

  function guan_render_history() {
    var guan_holder = document.getElementById('guan_panel_history');
    if (!guan_history.length) {
      guan_holder.innerHTML = '<div class="guan_empty">还没有播放记录，去听一首歌吧</div>';
      return;
    }

    guan_holder.innerHTML = guan_history.map(function (guan_item, guan_index) {
      return '<div class="guan_history_row" data-history-index="' + guan_index + '" style="cursor:pointer;">'
        + '<img class="guan_song_cover" src="' + window.guan_escape(guan_item.cover || 'images/default-cover.svg') + '" alt="封面">'
        + '<div style="flex:1;min-width:0;">'
        + '<div class="guan_song_title">' + window.guan_escape(guan_item.title) + '</div>'
        + '<div class="guan_song_artist">' + window.guan_escape(guan_item.artistName || '未知歌手') + '</div>'
        + '</div>'
        + '<span class="guan_text_muted" style="font-size:12px;">' + window.guan_escape(guan_format_time(guan_item.playedAt)) + '</span>'
        + '</div>';
    }).join('');

    guan_holder.querySelectorAll('[data-history-index]').forEach(function (guan_row) {
      guan_row.addEventListener('click', function () {
        var guan_item = guan_history[Number(guan_row.dataset.historyIndex)];
        if (!guan_item) {
          return;
        }
        window.guan_play_song({
          id: guan_item.songId,
          cover: guan_item.cover,
          title: guan_item.title,
          artistName: guan_item.artistName,
          audioUrl: '/audio/sample.mp3'
        });
      });
    });
  }

  function guan_fill_settings() {
    if (!guan_profile) {
      return;
    }
    document.getElementById('guan_setting_nickname').value = guan_profile.nickname || '';
    document.getElementById('guan_setting_email').value = guan_profile.email || '';
    document.getElementById('guan_setting_avatar').value = guan_profile.avatar || '';
  }

  function guan_remove_favorite(guan_id) {
    window.guan_request('/api/user/favorites/' + guan_id, { method: 'DELETE' })
      .then(function (guan_data) {
        console.log('[guan] 取消收藏成功：', guan_data);
        window.guan_toast('已取消收藏');
        return window.guan_request('/api/user/favorites');
      })
      .then(function (guan_list) {
        guan_favorites = guan_list || [];
        guan_render_head();
        guan_render_favorites();
      })
      .catch(function (guan_error) {
        console.error('[guan] 取消收藏失败：', guan_error);
        window.guan_toast(guan_error.message || '取消收藏失败', 'error');
      });
  }

  function guan_submit_settings(guan_event) {
    guan_event.preventDefault();

    var guan_error_box = document.getElementById('guan_settings_error');
    var guan_nickname = document.getElementById('guan_setting_nickname').value.trim();
    var guan_email = document.getElementById('guan_setting_email').value.trim();
    var guan_avatar = document.getElementById('guan_setting_avatar').value.trim();
    var guan_btn = document.getElementById('guan_settings_submit');

    guan_error_box.textContent = '';

    if (!guan_nickname) {
      guan_error_box.textContent = '昵称不能为空';
      return;
    }
    if (guan_nickname.length > 20) {
      guan_error_box.textContent = '昵称不能超过 20 个字符';
      return;
    }
    if (guan_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guan_email)) {
      guan_error_box.textContent = '邮箱格式不正确';
      return;
    }

    guan_btn.disabled = true;
    guan_btn.textContent = '保存中…';

    window.guan_request('/api/user/profile', {
      method: 'PUT',
      body: {
        nickname: guan_nickname,
        email: guan_email,
        avatar: guan_avatar
      }
    })
      .then(function (guan_user) {
        console.log('[guan] 资料已更新：', guan_user);
        var guan_merged = Object.assign({}, window.guan_get_user() || {}, guan_user);
        window.guan_set_auth(window.guan_get_token(), guan_merged);
        guan_profile = guan_user;
        guan_render_head();
        guan_fill_settings();
        window.guan_toast('资料已更新');
      })
      .catch(function (guan_error) {
        console.error('[guan] 修改资料失败：', guan_error);
        guan_error_box.textContent = guan_error.message || '保存失败，请稍后重试';
      })
      .finally(function () {
        guan_btn.disabled = false;
        guan_btn.textContent = '保存修改';
      });
  }

  function guan_load_all() {
    Promise.all([
      window.guan_request('/api/user/profile'),
      window.guan_request('/api/user/favorites'),
      window.guan_request('/api/user/history')
    ])
      .then(function (guan_results) {
        guan_profile = guan_results[0];
        guan_favorites = guan_results[1] || [];
        guan_history = guan_results[2] || [];
        console.log('[guan] 个人中心数据：', {
          profile: guan_profile,
          favorites: guan_favorites,
          history: guan_history
        });
        guan_render_head();
        guan_render_favorites();
        guan_render_history();
        guan_fill_settings();
      })
      .catch(function (guan_error) {
        console.error('[guan] 个人中心加载失败：', guan_error);
        window.guan_toast(guan_error.message || '个人中心加载失败', 'error');
        document.getElementById('guan_profile_head').innerHTML = '<div class="guan_empty">个人中心加载失败，请稍后重试</div>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('profile');
    if (!window.guan_require_login()) {
      return;
    }

    document.querySelectorAll('.guan_profile_tab').forEach(function (guan_tab) {
      guan_tab.addEventListener('click', function () {
        guan_switch_panel(guan_tab.dataset.tab);
      });
    });
    document.getElementById('guan_settings_form').addEventListener('submit', guan_submit_settings);

    guan_load_all();
    console.log('[guan] 个人中心页已加载');
  });
})();
