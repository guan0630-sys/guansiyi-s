/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理公共脚本（鉴权、侧边栏、顶部栏、弹窗与列表工具）
 */
(function () {
  'use strict';

  var GUAN_ADMIN_MENU = [
    { key: 'index', href: 'index.html', text: '仪表盘' },
    { key: 'songs', href: 'songs.html', text: '歌曲管理' },
    { key: 'playlists', href: 'playlists.html', text: '歌单管理' },
    { key: 'users', href: 'users.html', text: '用户管理' }
  ];

  function guan_admin_sidebar_html(guan_active) {
    var guan_links = GUAN_ADMIN_MENU.map(function (guan_item) {
      return '<a class="guan_admin_link' + (guan_active === guan_item.key ? ' guan_is_active' : '')
        + '" href="' + guan_item.href + '">' + guan_item.text + '</a>';
    }).join('');

    return '<a class="guan_admin_logo" href="index.html">'
      + '<span class="guan_logo_disc">' + window.guan_icon('music') + '</span>'
      + '<span>云音乐后台</span>'
      + '</a>'
      + '<nav class="guan_admin_menu">' + guan_links + '</nav>'
      + '<a class="guan_admin_back" href="' + window.guan_base + 'index.html">← 返回前台</a>';
  }

  function guan_admin_top_html(guan_title, guan_user) {
    return '<div class="guan_admin_top_title">' + window.guan_escape(guan_title) + '</div>'
      + '<div class="guan_admin_top_user">'
      + '<span>' + window.guan_escape(guan_user.nickname || guan_user.username || '管理员') + '</span>'
      + '<span class="guan_admin_badge guan_is_admin">管理员</span>'
      + '<button class="guan_btn guan_btn_small" type="button" id="guan_admin_logout">退出</button>'
      + '</div>';
  }

  // 后台页面初始化：校验管理员身份并渲染侧边栏与顶部栏
  window.guan_admin_init = function (guan_active, guan_title) {
    var guan_user = window.guan_get_user();
    if (!window.guan_get_token() || !guan_user || guan_user.role !== 'admin') {
      window.location.replace(window.guan_base + 'admin/login.html');
      return null;
    }

    var guan_sidebar = document.getElementById('guan_admin_sidebar');
    if (guan_sidebar) {
      guan_sidebar.innerHTML = guan_admin_sidebar_html(guan_active);
    }

    var guan_top = document.getElementById('guan_admin_top');
    if (guan_top) {
      guan_top.innerHTML = guan_admin_top_html(guan_title, guan_user);
    }

    var guan_logout = document.getElementById('guan_admin_logout');
    if (guan_logout) {
      guan_logout.addEventListener('click', function () {
        window.guan_clear_auth();
        window.location.href = window.guan_base + 'admin/login.html';
      });
    }

    return guan_user;
  };

  // 统一兼容数组与分页对象两种列表返回格式
  window.guan_admin_list_of = function (guan_data) {
    if (Array.isArray(guan_data)) {
      return guan_data;
    }
    return guan_data && Array.isArray(guan_data.list) ? guan_data.list : [];
  };

  window.guan_admin_show_modal = function (guan_modal) {
    if (guan_modal) {
      guan_modal.classList.remove('guan_hidden');
    }
  };

  window.guan_admin_hide_modal = function (guan_modal) {
    if (guan_modal) {
      guan_modal.classList.add('guan_hidden');
    }
  };

  // 点击遮罩层关闭弹窗
  window.guan_admin_bind_modal_mask = function (guan_modal, guan_close) {
    if (!guan_modal) {
      return;
    }
    guan_modal.addEventListener('click', function (guan_event) {
      if (guan_event.target === guan_modal) {
        guan_close();
      }
    });
  };

  console.log('[guan] 后台公共脚本加载完成');
})();
