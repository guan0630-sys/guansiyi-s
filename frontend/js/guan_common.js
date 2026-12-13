/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全站公共脚本（导航、页脚、播放器、请求封装、工具函数）
 */
(function () {
  'use strict';

  var guan_base = window.location.pathname.indexOf('/admin/') !== -1 ? '../' : '';
  var GUAN_TOKEN_KEY = 'guan_music_token';
  var GUAN_USER_KEY = 'guan_music_user';

  window.guan_base = guan_base;

  // ---------- 工具函数 ----------
  window.guan_icon = function (guan_name) {
    return '<svg class="guan_icon" aria-hidden="true"><use href="' + guan_base + 'images/icons.svg#guan_icon_' + guan_name + '"></use></svg>';
  };

  window.guan_escape = function (guan_text) {
    return String(guan_text === null || guan_text === undefined ? '' : guan_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  window.guan_format_count = function (guan_count) {
    var guan_num = Number(guan_count) || 0;
    if (guan_num >= 100000000) {
      return (guan_num / 100000000).toFixed(1) + '亿';
    }
    if (guan_num >= 10000) {
      return Math.round(guan_num / 10000) + '万';
    }
    return String(guan_num);
  };

  window.guan_format_duration = function (guan_ms) {
    var guan_total = Math.floor((Number(guan_ms) || 0) / 1000);
    var guan_min = Math.floor(guan_total / 60);
    var guan_sec = guan_total % 60;
    return guan_min + ':' + (guan_sec < 10 ? '0' : '') + guan_sec;
  };

  window.guan_format_date = function (guan_value) {
    if (!guan_value) {
      return '未知';
    }
    return String(guan_value).slice(0, 10);
  };

  // ---------- 登录状态 ----------
  window.guan_get_token = function () {
    return localStorage.getItem(GUAN_TOKEN_KEY) || '';
  };

  window.guan_get_user = function () {
    try {
      return JSON.parse(localStorage.getItem(GUAN_USER_KEY) || 'null');
    } catch (guan_error) {
      return null;
    }
  };

  window.guan_set_auth = function (guan_token, guan_user) {
    localStorage.setItem(GUAN_TOKEN_KEY, guan_token);
    localStorage.setItem(GUAN_USER_KEY, JSON.stringify(guan_user || {}));
  };

  window.guan_clear_auth = function () {
    localStorage.removeItem(GUAN_TOKEN_KEY);
    localStorage.removeItem(GUAN_USER_KEY);
  };

  window.guan_is_admin = function () {
    var guan_user = window.guan_get_user();
    return !!guan_user && guan_user.role === 'admin';
  };

  window.guan_require_login = function () {
    if (!window.guan_get_token()) {
      window.location.href = guan_base + 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
      return false;
    }
    return true;
  };

  // ---------- 请求封装 ----------
  window.guan_request = function (guan_path, guan_options) {
    var guan_opts = guan_options || {};
    var guan_headers = Object.assign({}, guan_opts.headers || {});
    var guan_token = window.guan_get_token();
    var guan_body = guan_opts.body;

    if (guan_token) {
      guan_headers.Authorization = 'Bearer ' + guan_token;
    }
    if (guan_body && typeof guan_body === 'object' && !(guan_body instanceof FormData)) {
      guan_headers['Content-Type'] = 'application/json';
      guan_body = JSON.stringify(guan_body);
    }

    return fetch(guan_path, {
      method: guan_opts.method || 'GET',
      headers: guan_headers,
      body: guan_body
    })
      .then(function (guan_response) {
        return guan_response.json().catch(function () {
          return { code: guan_response.status, msg: '服务器返回异常', data: null };
        });
      })
      .then(function (guan_data) {
        if (guan_data.code === 401) {
          window.guan_clear_auth();
          var guan_login_page = window.location.pathname.indexOf('/admin/') !== -1
            ? guan_base + 'admin/login.html'
            : guan_base + 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
          window.location.href = guan_login_page;
          throw new Error(guan_data.msg || '未登录');
        }
        if (guan_data.code !== 0) {
          throw new Error(guan_data.msg || '请求失败');
        }
        return guan_data.data;
      });
  };

  // ---------- 提示 ----------
  window.guan_toast = function (guan_message, guan_type) {
    var guan_wrap = document.getElementById('guan_toast_wrap');
    if (!guan_wrap) {
      guan_wrap = document.createElement('div');
      guan_wrap.id = 'guan_toast_wrap';
      guan_wrap.className = 'guan_toast_wrap';
      document.body.appendChild(guan_wrap);
    }
    var guan_toast = document.createElement('div');
    guan_toast.className = 'guan_toast' + (guan_type === 'error' ? ' guan_is_error' : '');
    guan_toast.textContent = guan_message;
    guan_wrap.appendChild(guan_toast);
    setTimeout(function () {
      guan_toast.remove();
    }, 2600);
  };

  // ---------- 图片兜底 ----------
  document.addEventListener('error', function (guan_event) {
    var guan_target = guan_event.target;
    if (guan_target && guan_target.tagName === 'IMG' && !guan_target.dataset.guanFallback) {
      guan_target.dataset.guanFallback = '1';
      guan_target.src = guan_base + 'images/default-cover.svg';
    }
  }, true);

  // ---------- 顶部导航 ----------
  function guan_user_area_html() {
    var guan_user = window.guan_get_user();
    if (!window.guan_get_token() || !guan_user) {
      return '<a class="guan_user_entry" href="' + guan_base + 'login.html">登录</a>'
        + '<a class="guan_user_entry" href="' + guan_base + 'register.html">注册</a>';
    }

    var guan_admin_link = guan_user.role === 'admin'
      ? '<a href="' + guan_base + 'admin/index.html">后台管理</a>'
      : '';

    return '<button class="guan_user_avatar_btn" id="guan_user_btn" type="button">'
      + '<img class="guan_user_avatar" src="' + window.guan_escape(guan_user.avatar || guan_base + 'images/avatars/user-2.svg') + '" alt="头像">'
      + '<span class="guan_user_name">' + window.guan_escape(guan_user.nickname || guan_user.username) + '</span>'
      + '</button>'
      + '<div class="guan_user_menu guan_hidden" id="guan_user_menu">'
      + '<a href="' + guan_base + 'profile.html">个人中心</a>'
      + guan_admin_link
      + '<button type="button" id="guan_logout_btn">退出登录</button>'
      + '</div>';
  }

  // 首页专用：高精度还原网易云音乐 PC 端顶部导航与红色子导航
  function guan_home_header_html() {
    var guan_links = [
      { href: 'index.html', text: '发现音乐', active: true },
      { href: 'profile.html', text: '我的音乐' },
      { href: 'playlist.html', text: '关注' },
      { href: 'about.html', text: '商城' },
      { href: 'artist.html', text: '音乐人' },
      { href: 'about.html', text: '云推歌' },
      { href: 'about.html', text: '下载客户端' }
    ];
    var guan_nav_html = guan_links.map(function (guan_item) {
      return '<a class="' + (guan_item.active ? 'guan_is_active' : '') + '" href="' + guan_base + guan_item.href + '">' + guan_item.text + '</a>';
    }).join('');

    return '<header class="guan_header guan_netease_header">'
      + '<div class="guan_netease_header_main"><div class="guan_netease_header_inner">'
      + '<a class="guan_netease_logo" href="' + guan_base + 'discover.html">'
      + '<span class="guan_netease_logo_icon"><img src="' + guan_base + 'images/netease-logo.png" alt=""></span>'
      + '<span>网易云音乐</span></a>'
      + '<nav class="guan_netease_nav">' + guan_nav_html + '</nav>'
      + '<form class="guan_netease_search" id="guan_header_search">'
      + '<i class="guan_iconfont guan_iconfont_search" aria-hidden="true"></i>'
      + '<input id="guan_header_kw" type="search" placeholder="音乐/视频/电台/用户">'
      + '</form>'
      + '<div class="guan_netease_header_right">'
      + '<a class="guan_netease_creator" href="' + guan_base + 'admin/login.html">创作者中心</a>'
      + '<span class="guan_netease_header_line"></span>'
      + '<div class="guan_header_user">' + guan_user_area_html() + '</div>'
      + '</div></div></div>'
      + '<div class="guan_netease_subnav"><div class="guan_netease_subnav_inner">'
      + '<a class="guan_is_active" href="' + guan_base + 'index.html">推荐</a>'
      + '<a href="' + guan_base + 'playlist.html">排行榜</a>'
      + '<a href="' + guan_base + 'playlist.html">歌单</a>'
      + '<a href="' + guan_base + 'artist.html">主播</a>'
      + '<a href="' + guan_base + 'artist.html">歌手</a>'
      + '<a href="' + guan_base + 'playlist.html">新碟上架</a>'
      + '</div></div></header>';
  }

  function guan_render_header(guan_active) {
    var guan_holder = document.getElementById('guan_header');
    if (!guan_holder) {
      return;
    }

    if (document.body.classList.contains('guan_home_page')) {
      guan_holder.innerHTML = guan_home_header_html();
    } else {
      var guan_links = [
        { key: 'index', href: 'index.html', text: '发现音乐' },
        { key: 'playlist', href: 'playlist.html', text: '歌单' },
        { key: 'artist', href: 'artist.html', text: '歌手' },
        { key: 'profile', href: 'profile.html', text: '我的音乐' },
        { key: 'about', href: 'about.html', text: '关于' },
        { key: 'discover', href: 'discover.html', text: '发现音乐（模仿）' }
      ];

      var guan_nav_html = guan_links.map(function (guan_item) {
        return '<a class="guan_nav_link' + (guan_active === guan_item.key ? ' guan_is_active' : '') + '" href="' + guan_base + guan_item.href + '">' + guan_item.text + '</a>';
      }).join('');

      guan_holder.innerHTML = '<header class="guan_header"><div class="guan_header_inner">'
        + '<a class="guan_logo" href="' + guan_base + 'index.html">'
        + '<span class="guan_logo_disc">' + window.guan_icon('music') + '</span>'
        + '<span class="guan_logo_text">网易云音乐<small>模仿版</small></span>'
        + '</a>'
        + '<nav class="guan_nav">' + guan_nav_html + '</nav>'
        + '<form class="guan_search" id="guan_header_search">'
        + '<input class="guan_search_input" id="guan_header_kw" type="search" placeholder="搜索歌曲、歌手、歌单">'
        + '<button class="guan_search_btn" type="submit" aria-label="搜索">' + window.guan_icon('search') + '</button>'
        + '</form>'
        + '<div class="guan_header_user">' + guan_user_area_html() + '</div>'
        + '</div></header>';
    }

    var guan_search = document.getElementById('guan_header_search');
    guan_search.addEventListener('submit', function (guan_event) {
      guan_event.preventDefault();
      var guan_kw = document.getElementById('guan_header_kw').value.trim();
      if (guan_kw) {
        window.location.href = guan_base + 'search.html?kw=' + encodeURIComponent(guan_kw);
      }
    });

    var guan_user_btn = document.getElementById('guan_user_btn');
    var guan_user_menu = document.getElementById('guan_user_menu');
    if (guan_user_btn && guan_user_menu) {
      guan_user_btn.addEventListener('click', function (guan_event) {
        guan_event.stopPropagation();
        guan_user_menu.classList.toggle('guan_hidden');
      });
      document.addEventListener('click', function () {
        guan_user_menu.classList.add('guan_hidden');
      });
    }

    var guan_logout = document.getElementById('guan_logout_btn');
    if (guan_logout) {
      guan_logout.addEventListener('click', function () {
        window.guan_clear_auth();
        window.guan_toast('已退出登录');
        setTimeout(function () {
          window.location.href = guan_base + 'index.html';
        }, 300);
      });
    }
  }

  // 首页专用：高精度还原网易云音乐 PC 端页脚
  function guan_home_footer_html() {
    var guan_services = [
      { icon: 'music', text: '云村交易所' },
      { icon: 'star', text: 'X Studio歌手' },
      { icon: 'user', text: '用户认证' },
      { icon: 'play', text: '天音AI写歌' },
      { icon: 'download', text: '云推歌' },
      { icon: 'heart', text: '赞赏' }
    ];
    var guan_service_html = guan_services.map(function (guan_item) {
      return '<a class="guan_netease_footer_service" href="' + guan_base + 'about.html">'
        + '<span class="guan_netease_service_icon"><i class="guan_iconfont guan_iconfont_' + guan_item.icon + '" aria-hidden="true"></i></span>'
        + '<span>' + guan_item.text + '</span></a>';
    }).join('');

    var guan_links = ['服务条款', '隐私政策', '儿童隐私政策', '版权投诉', '投资者关系', '广告合作', '联系我们'];
    var guan_link_html = guan_links.map(function (guan_text) {
      return '<a href="' + guan_base + 'about.html">' + guan_text + '</a>';
    }).join('<span>|</span>');

    return '<footer class="guan_netease_footer"><div class="guan_netease_footer_inner">'
      + '<div class="guan_netease_footer_services">' + guan_service_html + '</div>'
      + '<div class="guan_netease_footer_links">' + guan_link_html + '</div>'
      + '<p class="guan_netease_footer_meta">廉正举报 不良信息举报邮箱：51jubao@service.netease.com</p>'
      + '<p class="guan_netease_footer_meta">互联网宗教信息服务许可证：浙（2022）0000120 增值电信业务经营许可证：浙B2-20150198 粤B2-20090191-18 浙ICP备15006616号-4</p>'
      + '<p class="guan_netease_footer_meta">网易公司版权所有©1997-2026 杭州乐读科技有限公司运营 浙网文[2024] 0900-042号</p>'
      + '<p class="guan_netease_footer_course"><a href="' + guan_base + 'index.html">返回原版首页</a> · <a href="' + guan_base + 'about.html">关于项目</a> · <a href="' + guan_base + 'database.html">数据库测试</a> · <a href="' + guan_base + 'admin/login.html">后台管理</a> · 关斯译 24001010318</p>'
      + '</div></footer>';
  }

  function guan_render_footer() {
    var guan_holder = document.getElementById('guan_footer');
    if (!guan_holder) {
      return;
    }
    if (document.body.classList.contains('guan_home_page')) {
      guan_holder.innerHTML = guan_home_footer_html();
      return;
    }
    guan_holder.innerHTML = '<footer class="guan_footer"><div class="guan_footer_inner">'
      + '<span>关斯译 · 24001010318 · 高级网页设计I 三级项目（模仿网易云音乐）</span>'
      + '<span class="guan_footer_links">'
      + '<a href="' + guan_base + 'about.html"><i class="guan_iconfont guan_iconfont_star" aria-hidden="true"></i>关于项目</a>'
      + '<a href="' + guan_base + 'database.html"><i class="guan_iconfont guan_iconfont_chart" aria-hidden="true"></i>数据库测试</a>'
      + '<a href="' + guan_base + 'admin/login.html"><i class="guan_iconfont guan_iconfont_user" aria-hidden="true"></i>后台管理</a>'
      + '</span>'
      + '</div></footer>';
  }

  // ---------- 底部播放器 ----------
  var guan_audio = null;
  var guan_current_song = null;

  function guan_player_html() {
    return '<div class="guan_player" id="guan_player">'
      + '<div class="guan_player_inner">'
      + '<div class="guan_player_song">'
      + '<img class="guan_player_cover" id="guan_player_cover" src="' + guan_base + 'images/default-cover.svg" alt="封面">'
      + '<div class="guan_player_meta">'
      + '<div class="guan_player_title" id="guan_player_title">尚未播放歌曲</div>'
      + '<div class="guan_player_artist" id="guan_player_artist">选择一首歌开始聆听</div>'
      + '</div></div>'
      + '<div class="guan_player_controls">'
      + '<div class="guan_player_buttons">'
      + '<button class="guan_player_btn" type="button" id="guan_player_prev" aria-label="上一首">' + window.guan_icon('prev') + '</button>'
      + '<button class="guan_player_btn guan_is_main" type="button" id="guan_player_toggle" aria-label="播放">' + window.guan_icon('play') + '</button>'
      + '<button class="guan_player_btn" type="button" id="guan_player_next" aria-label="下一首">' + window.guan_icon('next') + '</button>'
      + '</div>'
      + '<div class="guan_player_progress_row">'
      + '<span class="guan_player_time" id="guan_player_current">00:00</span>'
      + '<input class="guan_player_progress" id="guan_player_progress" type="range" min="0" max="1000" value="0">'
      + '<span class="guan_player_time" id="guan_player_duration">00:00</span>'
      + '</div></div>'
      + '<div class="guan_player_volume_box">' + window.guan_icon('volume')
      + '<input class="guan_player_volume" id="guan_player_volume" type="range" min="0" max="100" value="60">'
      + '</div>'
      + '</div></div>'
      + '<audio id="guan_audio" preload="metadata" src="' + guan_base + 'audio/sample.mp3"></audio>';
  }

  function guan_render_player() {
    if (document.getElementById('guan_player')) {
      return;
    }
    document.body.insertAdjacentHTML('beforeend', guan_player_html());
    guan_audio = document.getElementById('guan_audio');
    guan_audio.volume = 0.6;

    var guan_toggle = document.getElementById('guan_player_toggle');
    var guan_progress = document.getElementById('guan_player_progress');
    var guan_volume = document.getElementById('guan_player_volume');

    guan_toggle.addEventListener('click', function () {
      if (!guan_current_song) {
        window.guan_toast('请先选择一首歌曲');
        return;
      }
      if (guan_audio.paused) {
        guan_audio.play();
      } else {
        guan_audio.pause();
      }
    });

    guan_audio.addEventListener('play', function () {
      guan_toggle.innerHTML = window.guan_icon('pause');
    });
    guan_audio.addEventListener('pause', function () {
      guan_toggle.innerHTML = window.guan_icon('play');
    });
    guan_audio.addEventListener('timeupdate', function () {
      var guan_ratio = guan_audio.duration ? guan_audio.currentTime / guan_audio.duration : 0;
      guan_progress.value = String(Math.round(guan_ratio * 1000));
      document.getElementById('guan_player_current').textContent = window.guan_format_duration(guan_audio.currentTime * 1000);
    });
    guan_audio.addEventListener('loadedmetadata', function () {
      document.getElementById('guan_player_duration').textContent = window.guan_format_duration(guan_audio.duration * 1000);
    });
    guan_audio.addEventListener('ended', function () {
      guan_toggle.innerHTML = window.guan_icon('play');
    });

    guan_progress.addEventListener('input', function () {
      if (guan_audio.duration) {
        guan_audio.currentTime = (Number(guan_progress.value) / 1000) * guan_audio.duration;
      }
    });
    guan_volume.addEventListener('input', function () {
      guan_audio.volume = Number(guan_volume.value) / 100;
    });

    document.getElementById('guan_player_prev').addEventListener('click', function () {
      guan_audio.currentTime = 0;
    });
    document.getElementById('guan_player_next').addEventListener('click', function () {
      window.guan_toast('已经是示例播放列表的最后一首');
    });
  }

  window.guan_play_song = function (guan_song) {
    if (!guan_song) {
      return;
    }
    guan_current_song = guan_song;
    if (!guan_audio) {
      guan_render_player();
    }

    document.getElementById('guan_player_cover').src = guan_song.cover || guan_base + 'images/default-cover.svg';
    document.getElementById('guan_player_title').textContent = guan_song.title || '未知歌曲';
    document.getElementById('guan_player_artist').textContent = guan_song.artistName || '未知歌手';

    guan_audio.src = guan_song.audioUrl || guan_base + 'audio/sample.mp3';
    guan_audio.play().catch(function () {
      window.guan_toast('音频播放失败，请检查本地音频文件', 'error');
    });

    if (window.guan_get_token() && guan_song.id) {
      fetch('/api/user/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + window.guan_get_token()
        },
        body: JSON.stringify({ songId: guan_song.id })
      }).then(function (guan_response) {
        return guan_response.json();
      }).then(function (guan_data) {
        console.log('[guan] 播放记录：', guan_data);
      }).catch(function (guan_error) {
        console.error('[guan] 播放记录失败：', guan_error);
      });
    }
  };

  // ---------- 分页 ----------
  window.guan_render_pagination = function (guan_holder, guan_page, guan_total, guan_size, guan_on_change) {
    if (!guan_holder) {
      return;
    }
    var guan_pages = Math.max(1, Math.ceil(guan_total / guan_size));
    var guan_start = Math.max(1, guan_page - 3);
    var guan_end = Math.min(guan_pages, guan_start + 6);
    guan_start = Math.max(1, guan_end - 6);

    var guan_html = '<button class="guan_page_btn" type="button" data-page="' + (guan_page - 1) + '"'
      + (guan_page <= 1 ? ' disabled' : '') + '>上一页</button>';

    for (var guan_i = guan_start; guan_i <= guan_end; guan_i++) {
      guan_html += '<button class="guan_page_btn' + (guan_i === guan_page ? ' guan_is_active' : '')
        + '" type="button" data-page="' + guan_i + '">' + guan_i + '</button>';
    }

    guan_html += '<button class="guan_page_btn" type="button" data-page="' + (guan_page + 1) + '"'
      + (guan_page >= guan_pages ? ' disabled' : '') + '>下一页</button>'
      + '<span class="guan_page_info">共 ' + guan_total + ' 条 / ' + guan_pages + ' 页</span>';

    guan_holder.innerHTML = guan_html;
    guan_holder.querySelectorAll('[data-page]').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        var guan_target = Number(guan_btn.dataset.page);
        if (guan_target >= 1 && guan_target <= guan_pages && guan_target !== guan_page) {
          guan_on_change(guan_target);
        }
      });
    });
  };

  // ---------- 列表模板 ----------
  window.guan_song_row_html = function (guan_song, guan_index) {
    var guan_cover = guan_song.cover || guan_base + 'images/default-cover.svg';
    return '<div class="guan_song_row" data-row-id="' + guan_song.id + '">'
      + '<span class="guan_song_index">' + guan_index + '</span>'
      + '<div class="guan_song_title_wrap">'
      + '<img class="guan_song_cover" src="' + window.guan_escape(guan_cover) + '" alt="封面">'
      + '<div class="guan_song_titles">'
      + '<a class="guan_song_title" href="' + guan_base + 'song-detail.html?id=' + guan_song.id + '">'
      + window.guan_escape(guan_song.title) + '</a>'
      + '<div class="guan_song_artist">' + window.guan_escape(guan_song.artistName || '未知歌手') + '</div>'
      + '</div></div>'
      + '<span class="guan_song_album">' + window.guan_escape(guan_song.albumName || '') + '</span>'
      + '<span class="guan_song_duration">' + window.guan_format_duration(guan_song.duration) + '</span>'
      + '<button class="guan_song_play_btn" type="button" data-play-id="' + guan_song.id + '" aria-label="播放">'
      + window.guan_icon('play') + '</button>'
      + '</div>';
  };

  window.guan_cover_card_html = function (guan_item) {
    var guan_cover = guan_item.cover || guan_base + 'images/default-cover.svg';
    return '<a class="guan_cover_card" href="' + window.guan_escape(guan_item.href) + '">'
      + '<div class="guan_cover_wrap">'
      + '<img class="guan_cover_img" src="' + window.guan_escape(guan_cover) + '" alt="封面">'
      + (guan_item.playId
        ? '<button class="guan_cover_play" type="button" data-play-id="' + guan_item.playId + '" aria-label="播放">' + window.guan_icon('play') + '</button>'
        : '')
      + '</div>'
      + '<div class="guan_card_title">' + window.guan_escape(guan_item.title) + '</div>'
      + '<div class="guan_card_sub">' + window.guan_escape(guan_item.sub || '') + '</div>'
      + '</a>';
  };

  window.guan_bind_song_play = function (guan_holder, guan_list) {
    guan_holder.querySelectorAll('[data-play-id]').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function (guan_event) {
        guan_event.preventDefault();
        guan_event.stopPropagation();
        var guan_id = guan_btn.dataset.playId;
        var guan_song = guan_list.filter(function (guan_item) {
          return String(guan_item.id) === String(guan_id);
        })[0];
        if (guan_song) {
          window.guan_play_song(guan_song);
        }
      });
    });
  };

  // ---------- 页面初始化 ----------
  window.guan_init_layout = function (guan_active, guan_options) {
    var guan_opts = guan_options || {};
    guan_render_header(guan_active);
    if (guan_opts.footer !== false) {
      guan_render_footer();
    }
    if (guan_opts.player !== false) {
      guan_render_player();
    }
  };

  console.log('[guan] 公共脚本加载完成');
})();
