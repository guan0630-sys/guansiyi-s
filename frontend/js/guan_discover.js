/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 说明：发现音乐（模仿）页面逻辑（高精度还原网易云音乐 PC 端首页：轮播、热门推荐、新碟上架、榜单、歌手）
 */
(function () {
  'use strict';

  var guan_banner_timer = null;
  var guan_banner_index = 0;
  var guan_albums = [];
  var guan_album_offset = 0;
  var guan_songs = [];
  var guan_active_category = '全部';

  // 首页轮播：自动播放 + 左右箭头 + 指示点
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

  // 右侧登录面板：未登录显示登录入口，已登录显示用户信息
  function guan_render_login_panel() {
    var guan_holder = document.getElementById('guan_home_login_panel');
    var guan_user = window.guan_get_user();
    if (!guan_holder) {
      return;
    }
    if (window.guan_get_token() && guan_user) {
      var guan_admin_link = window.guan_is_admin()
        ? '<a href="admin/index.html">后台管理</a>'
        : '';
      guan_holder.innerHTML = '<div class="guan_netease_login_user">'
        + '<img src="' + window.guan_escape(guan_user.avatar || 'images/avatars/user-2.svg') + '" alt="头像">'
        + '<div><strong>' + window.guan_escape(guan_user.nickname || guan_user.username) + '</strong>'
        + '<span>欢迎回到云村</span></div>'
        + '</div>'
        + '<div class="guan_netease_login_actions">'
        + '<a href="profile.html">个人中心</a>' + guan_admin_link
        + '</div>';
    } else {
      guan_holder.innerHTML = '<p>登录网易云音乐，可以享受无限收藏的乐趣，并且无限同步到手机</p>'
        + '<a class="guan_netease_login_btn" href="login.html">用户登录</a>';
    }
  }

  // 热门推荐歌单卡片
  function guan_playlist_card_html(guan_item) {
    return '<a class="guan_netease_card" href="playlist-detail.html?id=' + guan_item.id + '">'
      + '<div class="guan_netease_card_cover">'
      + '<img src="' + window.guan_escape(guan_item.cover) + '" alt="' + window.guan_escape(guan_item.title) + '">'
      + '<div class="guan_netease_card_mask"></div>'
      + '<span class="guan_netease_card_count">' + window.guan_icon('headset')
      + window.guan_format_count(guan_item.playCount) + '</span>'
      + '<span class="guan_netease_card_play">' + window.guan_icon('play') + '</span>'
      + '</div>'
      + '<p class="guan_netease_card_title">' + window.guan_escape(guan_item.title) + '</p>'
      + '</a>';
  }

  function guan_render_playlists(guan_list) {
    var guan_holder = document.getElementById('guan_home_playlists');
    if (!guan_list.length) {
      guan_holder.innerHTML = '<div class="guan_empty">暂无歌单</div>';
      return;
    }
    guan_holder.innerHTML = guan_list.slice(0, 8).map(guan_playlist_card_html).join('');
  }

  function guan_load_playlists(guan_category) {
    guan_active_category = guan_category || '全部';
    var guan_url = '/api/playlists?page=1&size=10';
    if (guan_active_category !== '全部') {
      guan_url += '&category=' + encodeURIComponent(guan_active_category);
    }
    window.guan_request(guan_url)
      .then(function (guan_data) {
        console.log('[guan] 首页歌单：', guan_data);
        guan_render_playlists(guan_data.list || []);
      })
      .catch(function (guan_error) {
        console.error('[guan] 首页歌单加载失败：', guan_error);
        document.getElementById('guan_home_playlists').innerHTML = '<div class="guan_empty">歌单加载失败，请确认后台服务已启动</div>';
      });
  }

  // 热门推荐分类 tab
  function guan_init_tabs() {
    window.guan_request('/api/playlists/categories')
      .then(function (guan_data) {
        var guan_tabs = [{ category: '全部' }].concat(guan_data || []);
        var guan_holder = document.getElementById('guan_home_tabs');
        guan_holder.innerHTML = guan_tabs.map(function (guan_item, guan_index) {
          return '<a href="javascript:void(0)" class="' + (guan_index === 0 ? 'guan_is_active' : '') + '"'
            + ' data-category="' + window.guan_escape(guan_item.category) + '">'
            + window.guan_escape(guan_item.category) + '</a>';
        }).join('<span class="guan_netease_tab_line">|</span>');

        var guan_links = guan_holder.querySelectorAll('a');
        guan_links.forEach(function (guan_link) {
          guan_link.addEventListener('click', function () {
            guan_links.forEach(function (guan_item) {
              guan_item.classList.remove('guan_is_active');
            });
            guan_link.classList.add('guan_is_active');
            guan_load_playlists(guan_link.dataset.category);
          });
        });
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌单分类加载失败：', guan_error);
        document.getElementById('guan_home_tabs').innerHTML = '<a href="javascript:void(0)" class="guan_is_active">全部</a>';
      });
  }

  // 新碟上架卡片
  function guan_album_card_html(guan_album) {
    return '<a class="guan_netease_album" href="search.html?kw=' + encodeURIComponent(guan_album.name) + '">'
      + '<div class="guan_netease_album_cover">'
      + '<img src="' + window.guan_escape(guan_album.cover || 'images/default-cover.svg') + '" alt="' + window.guan_escape(guan_album.name) + '">'
      + '</div>'
      + '<p class="guan_netease_album_name">' + window.guan_escape(guan_album.name) + '</p>'
      + '<p class="guan_netease_album_artist">' + window.guan_escape(guan_album.artistName || '') + '</p>'
      + '</a>';
  }

  function guan_render_albums() {
    var guan_holder = document.getElementById('guan_home_albums');
    if (!guan_albums.length) {
      guan_holder.innerHTML = '<div class="guan_empty">暂无专辑</div>';
      return;
    }
    var guan_html = '';
    for (var guan_i = 0; guan_i < 15; guan_i++) {
      var guan_album = guan_albums[(guan_album_offset + guan_i) % guan_albums.length];
      guan_html += guan_album_card_html(guan_album);
    }
    guan_holder.innerHTML = guan_html;
  }

  function guan_load_albums() {
    window.guan_request('/api/albums?size=100')
      .then(function (guan_data) {
        console.log('[guan] 首页专辑：', guan_data);
        guan_albums = guan_data || [];
        guan_render_albums();
      })
      .catch(function (guan_error) {
        console.error('[guan] 首页专辑加载失败：', guan_error);
        document.getElementById('guan_home_albums').innerHTML = '<div class="guan_empty">专辑加载失败，请确认后台服务已启动</div>';
      });
  }

  function guan_init_album_arrows() {
    document.getElementById('guan_album_prev').addEventListener('click', function () {
      if (!guan_albums.length) {
        return;
      }
      guan_album_offset = (guan_album_offset - 5 + guan_albums.length) % guan_albums.length;
      guan_render_albums();
    });
    document.getElementById('guan_album_next').addEventListener('click', function () {
      if (!guan_albums.length) {
        return;
      }
      guan_album_offset = (guan_album_offset + 5) % guan_albums.length;
      guan_render_albums();
    });
  }

  // 榜单：三栏各 10 首，支持点击播放
  function guan_toplist_column_html(guan_title, guan_color, guan_list) {
    var guan_rows = guan_list.slice(0, 10).map(function (guan_song, guan_index) {
      return '<li class="guan_netease_toplist_row" data-song-id="' + guan_song.id + '">'
        + '<span class="guan_netease_rank' + (guan_index < 3 ? ' guan_is_top' : '') + '">' + (guan_index + 1) + '</span>'
        + '<span class="guan_netease_song_name">' + window.guan_escape(guan_song.title) + '</span>'
        + '</li>';
    }).join('');
    var guan_first_id = guan_list.length ? guan_list[0].id : '';
    return '<div class="guan_netease_toplist_col">'
      + '<div class="guan_netease_toplist_head">'
      + '<div class="guan_netease_toplist_badge ' + guan_color + '">' + guan_title + '</div>'
      + '<div class="guan_netease_toplist_ops">'
      + '<button class="guan_netease_toplist_play" type="button" data-song-id="' + guan_first_id + '" aria-label="播放全部">' + window.guan_icon('play') + '</button>'
      + '<button class="guan_netease_toplist_add" type="button" aria-label="收藏">' + window.guan_icon('plus') + '</button>'
      + '</div></div>'
      + '<ul class="guan_netease_toplist_rows">' + guan_rows + '</ul>'
      + '<a class="guan_netease_toplist_more" href="playlist.html">查看全部&gt;</a>'
      + '</div>';
  }

  function guan_find_song(guan_id) {
    for (var guan_i = 0; guan_i < guan_songs.length; guan_i++) {
      if (String(guan_songs[guan_i].id) === String(guan_id)) {
        return guan_songs[guan_i];
      }
    }
    return null;
  }

  function guan_render_toplist() {
    var guan_holder = document.getElementById('guan_home_toplist');
    if (!guan_songs.length) {
      guan_holder.innerHTML = '<div class="guan_empty">暂无歌曲</div>';
      return;
    }
    var guan_lists = [
      { title: '飙升榜', color: 'guan_is_purple', songs: guan_songs.slice(0, 10) },
      { title: '新歌榜', color: 'guan_is_green', songs: guan_songs.slice(2, 12) },
      { title: '原创榜', color: 'guan_is_blue', songs: guan_songs.slice(4).concat(guan_songs.slice(0, 4)).slice(0, 10) }
    ];
    guan_holder.innerHTML = guan_lists.map(function (guan_item) {
      return guan_toplist_column_html(guan_item.title, guan_item.color, guan_item.songs);
    }).join('');

    guan_holder.querySelectorAll('.guan_netease_toplist_row').forEach(function (guan_row) {
      guan_row.addEventListener('click', function () {
        var guan_song = guan_find_song(guan_row.dataset.songId);
        if (guan_song) {
          window.guan_play_song(guan_song);
        }
      });
    });

    guan_holder.querySelectorAll('.guan_netease_toplist_play').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        var guan_song = guan_find_song(guan_btn.dataset.songId);
        if (guan_song) {
          window.guan_play_song(guan_song);
        }
      });
    });

    guan_holder.querySelectorAll('.guan_netease_toplist_add').forEach(function (guan_btn) {
      guan_btn.addEventListener('click', function () {
        window.guan_toast('已加入播放列表（演示）');
      });
    });
  }

  function guan_load_songs() {
    window.guan_request('/api/songs?page=1&size=12')
      .then(function (guan_data) {
        console.log('[guan] 首页歌曲：', guan_data);
        guan_songs = guan_data.list || [];
        guan_render_toplist();
      })
      .catch(function (guan_error) {
        console.error('[guan] 首页歌曲加载失败：', guan_error);
        document.getElementById('guan_home_toplist').innerHTML = '<div class="guan_empty">榜单加载失败，请确认后台服务已启动</div>';
      });
  }

  // 侧栏歌手 / 主播
  function guan_artist_row_html(guan_artist) {
    return '<a class="guan_netease_artist" href="artist.html?id=' + guan_artist.id + '">'
      + '<img src="' + window.guan_escape(guan_artist.avatar) + '" alt="' + window.guan_escape(guan_artist.name) + '">'
      + '<div><strong>' + window.guan_escape(guan_artist.name) + '</strong>'
      + '<span>' + window.guan_escape(guan_artist.intro || guan_artist.region || '') + '</span></div>'
      + '</a>';
  }

  function guan_load_artists() {
    window.guan_request('/api/artists?page=1&size=10')
      .then(function (guan_data) {
        console.log('[guan] 首页歌手：', guan_data);
        var guan_list = guan_data.list || [];
        document.getElementById('guan_home_artists_in').innerHTML = guan_list.slice(0, 5).map(guan_artist_row_html).join('');
        document.getElementById('guan_home_artists_hot').innerHTML = guan_list.slice(5, 10).map(guan_artist_row_html).join('');
      })
      .catch(function (guan_error) {
        console.error('[guan] 首页歌手加载失败：', guan_error);
      });
  }

  // 返回顶部
  function guan_init_back_top() {
    var guan_btn = document.getElementById('guan_back_top');
    window.addEventListener('scroll', function () {
      guan_btn.classList.toggle('guan_is_show', window.scrollY > 300);
    });
    guan_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 首页背景 canvas 粒子动画
  function guan_init_particles() {
    var guan_canvas = document.getElementById('guan_banner_canvas');
    if (!guan_canvas) {
      return;
    }
    var guan_ctx = guan_canvas.getContext('2d');
    var guan_particles = [];
    var guan_frame = null;

    function guan_resize() {
      var guan_rect = guan_canvas.parentElement.getBoundingClientRect();
      var guan_dpr = window.devicePixelRatio || 1;
      guan_canvas.width = Math.floor(guan_rect.width * guan_dpr);
      guan_canvas.height = Math.floor(guan_rect.height * guan_dpr);
      guan_ctx.setTransform(guan_dpr, 0, 0, guan_dpr, 0, 0);
      guan_particles = [];
      for (var guan_i = 0; guan_i < 26; guan_i++) {
        guan_particles.push({
          x: Math.random() * guan_rect.width,
          y: Math.random() * guan_rect.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          r: Math.random() * 1.6 + 0.6
        });
      }
    }

    function guan_draw() {
      var guan_rect = guan_canvas.parentElement.getBoundingClientRect();
      guan_ctx.clearRect(0, 0, guan_rect.width, guan_rect.height);

      guan_particles.forEach(function (guan_p1, guan_i) {
        guan_p1.x += guan_p1.vx;
        guan_p1.y += guan_p1.vy;
        if (guan_p1.x < 0 || guan_p1.x > guan_rect.width) {
          guan_p1.vx *= -1;
        }
        if (guan_p1.y < 0 || guan_p1.y > guan_rect.height) {
          guan_p1.vy *= -1;
        }

        guan_ctx.beginPath();
        guan_ctx.arc(guan_p1.x, guan_p1.y, guan_p1.r, 0, Math.PI * 2);
        guan_ctx.fillStyle = 'rgba(120, 120, 120, 0.35)';
        guan_ctx.fill();

        for (var guan_j = guan_i + 1; guan_j < guan_particles.length; guan_j++) {
          var guan_p2 = guan_particles[guan_j];
          var guan_dx = guan_p1.x - guan_p2.x;
          var guan_dy = guan_p1.y - guan_p2.y;
          var guan_distance = Math.sqrt(guan_dx * guan_dx + guan_dy * guan_dy);
          if (guan_distance < 92) {
            guan_ctx.beginPath();
            guan_ctx.moveTo(guan_p1.x, guan_p1.y);
            guan_ctx.lineTo(guan_p2.x, guan_p2.y);
            guan_ctx.strokeStyle = 'rgba(120, 120, 120, ' + (0.1 * (1 - guan_distance / 92)).toFixed(3) + ')';
            guan_ctx.lineWidth = 1;
            guan_ctx.stroke();
          }
        }
      });

      guan_frame = requestAnimationFrame(guan_draw);
    }

    guan_resize();
    guan_draw();
    window.addEventListener('resize', function () {
      cancelAnimationFrame(guan_frame);
      guan_resize();
      guan_draw();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('discover');
    guan_render_login_panel();
    guan_init_banner();
    guan_init_particles();
    guan_init_tabs();
    guan_load_playlists('全部');
    guan_load_albums();
    guan_init_album_arrows();
    guan_load_songs();
    guan_load_artists();
    guan_init_back_top();
  });
})();
