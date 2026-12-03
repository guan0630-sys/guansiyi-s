/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘脚本（统计卡片、原生 Canvas 图表、热门歌曲）
 */
(function () {
  'use strict';

  var guan_overview = null;
  var guan_categories = [];
  var guan_resize_timer = null;

  function guan_escape(value) {
    return window.guan_escape(value);
  }

  function guan_set_stat(guan_id, guan_value) {
    var guan_el = document.getElementById(guan_id);
    if (guan_el) {
      guan_el.textContent = window.guan_format_count(guan_value);
    }
  }

  // 画布按 devicePixelRatio 缩放，保证高清显示
  function guan_setup_canvas(guan_canvas) {
    if (!guan_canvas) {
      return null;
    }
    var guan_rect = guan_canvas.getBoundingClientRect();
    var guan_width = guan_rect.width || guan_canvas.clientWidth;
    var guan_height = guan_rect.height || guan_canvas.clientHeight;
    if (!guan_width || !guan_height) {
      return null;
    }
    var guan_dpr = window.devicePixelRatio || 1;
    guan_canvas.width = Math.round(guan_width * guan_dpr);
    guan_canvas.height = Math.round(guan_height * guan_dpr);
    var guan_ctx = guan_canvas.getContext('2d');
    guan_ctx.setTransform(guan_dpr, 0, 0, guan_dpr, 0, 0);
    guan_ctx.clearRect(0, 0, guan_width, guan_height);
    return { ctx: guan_ctx, width: guan_width, height: guan_height };
  }

  function guan_axis_max(guan_max) {
    if (guan_max <= 4) {
      return 4;
    }
    var guan_raw = guan_max / 4;
    var guan_base = Math.pow(10, Math.floor(Math.log(guan_raw) / Math.LN10));
    var guan_ratio = guan_raw / guan_base;
    var guan_nice;
    if (guan_ratio <= 1) {
      guan_nice = 1;
    } else if (guan_ratio <= 2) {
      guan_nice = 2;
    } else if (guan_ratio <= 3) {
      guan_nice = 3;
    } else if (guan_ratio <= 5) {
      guan_nice = 5;
    } else {
      guan_nice = 10;
    }
    return guan_nice * guan_base * 4;
  }

  function guan_draw_empty(guan_canvas, guan_text) {
    var guan_info = guan_setup_canvas(guan_canvas);
    if (!guan_info) {
      return;
    }
    var guan_ctx = guan_info.ctx;
    guan_ctx.font = '13px "Microsoft YaHei", sans-serif';
    guan_ctx.fillStyle = '#999999';
    guan_ctx.textAlign = 'center';
    guan_ctx.textBaseline = 'middle';
    guan_ctx.fillText(guan_text, guan_info.width / 2, guan_info.height / 2);
  }

  // 折线图：近 7 天播放次数
  function guan_draw_line(guan_trend) {
    var guan_canvas = document.getElementById('guan_trend_chart');
    var guan_info = guan_setup_canvas(guan_canvas);
    if (!guan_info) {
      return;
    }
    if (!guan_trend || !guan_trend.length) {
      guan_draw_empty(guan_canvas, '暂无播放趋势数据');
      return;
    }

    var guan_ctx = guan_info.ctx;
    var guan_width = guan_info.width;
    var guan_height = guan_info.height;
    var guan_pad_left = 48;
    var guan_pad_right = 20;
    var guan_pad_top = 22;
    var guan_pad_bottom = 38;
    var guan_inner_w = guan_width - guan_pad_left - guan_pad_right;
    var guan_inner_h = guan_height - guan_pad_top - guan_pad_bottom;
    var guan_bottom = guan_pad_top + guan_inner_h;

    var guan_max = 0;
    var guan_i;
    for (guan_i = 0; guan_i < guan_trend.length; guan_i++) {
      var guan_count = Number(guan_trend[guan_i].count) || 0;
      if (guan_count > guan_max) {
        guan_max = guan_count;
      }
    }
    var guan_top = guan_axis_max(guan_max);
    var guan_step = guan_top / 4;

    guan_ctx.font = '11px "Microsoft YaHei", sans-serif';
    guan_ctx.textAlign = 'right';
    guan_ctx.textBaseline = 'middle';

    for (guan_i = 0; guan_i <= 4; guan_i++) {
      var guan_y = guan_bottom - (guan_inner_h * guan_i) / 4;
      guan_ctx.beginPath();
      guan_ctx.strokeStyle = guan_i === 0 ? '#dddddd' : '#f0f0f0';
      guan_ctx.lineWidth = 1;
      guan_ctx.moveTo(guan_pad_left, guan_y);
      guan_ctx.lineTo(guan_width - guan_pad_right, guan_y);
      guan_ctx.stroke();
      guan_ctx.fillStyle = '#999999';
      guan_ctx.fillText(String(Math.round(guan_step * guan_i)), guan_pad_left - 8, guan_y);
    }

    var guan_points = [];
    var guan_count_points = guan_trend.length;
    for (guan_i = 0; guan_i < guan_count_points; guan_i++) {
      var guan_value = Number(guan_trend[guan_i].count) || 0;
      var guan_x = guan_count_points > 1
        ? guan_pad_left + (guan_inner_w * guan_i) / (guan_count_points - 1)
        : guan_pad_left + guan_inner_w / 2;
      var guan_point_y = guan_bottom - (guan_value / guan_top) * guan_inner_h;
      guan_points.push({ x: guan_x, y: guan_point_y, label: guan_trend[guan_i].date });
    }

    // 面积渐变
    var guan_gradient = guan_ctx.createLinearGradient(0, guan_pad_top, 0, guan_bottom);
    guan_gradient.addColorStop(0, 'rgba(236, 65, 65, 0.22)');
    guan_gradient.addColorStop(1, 'rgba(236, 65, 65, 0.02)');
    guan_ctx.beginPath();
    guan_ctx.moveTo(guan_points[0].x, guan_bottom);
    for (guan_i = 0; guan_i < guan_points.length; guan_i++) {
      guan_ctx.lineTo(guan_points[guan_i].x, guan_points[guan_i].y);
    }
    guan_ctx.lineTo(guan_points[guan_points.length - 1].x, guan_bottom);
    guan_ctx.closePath();
    guan_ctx.fillStyle = guan_gradient;
    guan_ctx.fill();

    // 折线
    guan_ctx.beginPath();
    for (guan_i = 0; guan_i < guan_points.length; guan_i++) {
      if (guan_i === 0) {
        guan_ctx.moveTo(guan_points[guan_i].x, guan_points[guan_i].y);
      } else {
        guan_ctx.lineTo(guan_points[guan_i].x, guan_points[guan_i].y);
      }
    }
    guan_ctx.strokeStyle = '#ec4141';
    guan_ctx.lineWidth = 2;
    guan_ctx.stroke();

    // 数据点与日期
    guan_ctx.textAlign = 'center';
    for (guan_i = 0; guan_i < guan_points.length; guan_i++) {
      guan_ctx.beginPath();
      guan_ctx.arc(guan_points[guan_i].x, guan_points[guan_i].y, 4, 0, Math.PI * 2);
      guan_ctx.fillStyle = '#ffffff';
      guan_ctx.fill();
      guan_ctx.strokeStyle = '#ec4141';
      guan_ctx.lineWidth = 2;
      guan_ctx.stroke();

      guan_ctx.fillStyle = '#999999';
      guan_ctx.textBaseline = 'top';
      guan_ctx.fillText(String(guan_points[guan_i].label || '').slice(5), guan_points[guan_i].x, guan_bottom + 12);
    }
  }

  // 柱状图：歌单分类数量
  function guan_draw_bar(guan_list) {
    var guan_canvas = document.getElementById('guan_category_chart');
    var guan_info = guan_setup_canvas(guan_canvas);
    if (!guan_info) {
      return;
    }
    if (!guan_list || !guan_list.length) {
      guan_draw_empty(guan_canvas, '暂无分类数据');
      return;
    }

    var guan_ctx = guan_info.ctx;
    var guan_width = guan_info.width;
    var guan_height = guan_info.height;
    var guan_pad_left = 40;
    var guan_pad_right = 16;
    var guan_pad_top = 22;
    var guan_pad_bottom = 44;
    var guan_inner_w = guan_width - guan_pad_left - guan_pad_right;
    var guan_inner_h = guan_height - guan_pad_top - guan_pad_bottom;
    var guan_bottom = guan_pad_top + guan_inner_h;

    var guan_max = 0;
    var guan_i;
    for (guan_i = 0; guan_i < guan_list.length; guan_i++) {
      var guan_value = Number(guan_list[guan_i].value) || 0;
      if (guan_value > guan_max) {
        guan_max = guan_value;
      }
    }
    var guan_top = guan_axis_max(guan_max);
    var guan_step = guan_top / 4;

    guan_ctx.font = '11px "Microsoft YaHei", sans-serif';
    guan_ctx.textAlign = 'right';
    guan_ctx.textBaseline = 'middle';
    for (guan_i = 0; guan_i <= 4; guan_i++) {
      var guan_y = guan_bottom - (guan_inner_h * guan_i) / 4;
      guan_ctx.beginPath();
      guan_ctx.strokeStyle = guan_i === 0 ? '#dddddd' : '#f0f0f0';
      guan_ctx.lineWidth = 1;
      guan_ctx.moveTo(guan_pad_left, guan_y);
      guan_ctx.lineTo(guan_width - guan_pad_right, guan_y);
      guan_ctx.stroke();
      guan_ctx.fillStyle = '#999999';
      guan_ctx.fillText(String(Math.round(guan_step * guan_i)), guan_pad_left - 8, guan_y);
    }

    var guan_slot = guan_inner_w / guan_list.length;
    var guan_bar_width = Math.min(42, guan_slot * 0.55);
    guan_ctx.textAlign = 'center';

    for (guan_i = 0; guan_i < guan_list.length; guan_i++) {
      var guan_item_value = Number(guan_list[guan_i].value) || 0;
      var guan_center_x = guan_pad_left + guan_slot * guan_i + guan_slot / 2;
      var guan_bar_height = (guan_item_value / guan_top) * guan_inner_h;
      var guan_bar_y = guan_bottom - guan_bar_height;
      var guan_bar_x = guan_center_x - guan_bar_width / 2;

      var guan_bar_gradient = guan_ctx.createLinearGradient(0, guan_bar_y, 0, guan_bottom);
      guan_bar_gradient.addColorStop(0, '#ff6b6b');
      guan_bar_gradient.addColorStop(1, '#ec4141');
      guan_ctx.fillStyle = guan_bar_gradient;
      guan_ctx.fillRect(guan_bar_x, guan_bar_y, guan_bar_width, guan_bar_height);

      guan_ctx.fillStyle = '#666666';
      guan_ctx.textBaseline = 'bottom';
      guan_ctx.fillText(String(guan_item_value), guan_center_x, guan_bar_y - 6);

      var guan_name = String(guan_list[guan_i].name || '未分类');
      if (guan_name.length > 5) {
        guan_name = guan_name.slice(0, 5) + '…';
      }
      guan_ctx.fillStyle = '#999999';
      guan_ctx.textBaseline = 'top';
      guan_ctx.fillText(guan_name, guan_center_x, guan_bottom + 12);
    }
  }

  function guan_render_top_songs(guan_list) {
    var guan_tbody = document.getElementById('guan_top_songs');
    if (!guan_tbody) {
      return;
    }
    if (!guan_list || !guan_list.length) {
      guan_tbody.innerHTML = '<tr><td colspan="4"><div class="guan_empty">暂无歌曲数据</div></td></tr>';
      return;
    }

    var guan_html = '';
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      var guan_song = guan_list[guan_i];
      guan_html += '<tr>'
        + '<td>' + (guan_i + 1) + '</td>'
        + '<td>' + guan_escape(guan_song.title) + '</td>'
        + '<td>' + guan_escape(guan_song.artist || '未知歌手') + '</td>'
        + '<td>' + window.guan_format_count(guan_song.playCount) + '</td>'
        + '</tr>';
    }
    guan_tbody.innerHTML = guan_html;
  }

  function guan_render_overview(guan_data) {
    console.log('[guan] 仪表盘总览：', guan_data);
    guan_set_stat('guan_stat_users', guan_data.userCount);
    guan_set_stat('guan_stat_songs', guan_data.songCount);
    guan_set_stat('guan_stat_playlists', guan_data.playlistCount);
    guan_set_stat('guan_stat_artists', guan_data.artistCount);
    guan_set_stat('guan_stat_favorites', guan_data.favoriteCount);
    guan_set_stat('guan_stat_plays', guan_data.playTotal);
    guan_draw_line(guan_data.trend);
    guan_render_top_songs(guan_data.topSongs);
  }

  function guan_redraw_charts() {
    if (guan_overview) {
      guan_draw_line(guan_overview.trend);
    }
    guan_draw_bar(guan_categories);
  }

  guan_draw_empty(document.getElementById('guan_trend_chart'), '正在加载…');
  guan_draw_empty(document.getElementById('guan_category_chart'), '正在加载…');

  if (!window.guan_admin_init('index', '仪表盘')) {
    return;
  }

  window.guan_request('/api/admin/stats/overview').then(function (guan_data) {
    guan_overview = guan_data;
    guan_render_overview(guan_data);
  }).catch(function (guan_error) {
    console.error('[guan] 获取总览统计失败：', guan_error);
    window.guan_toast(guan_error.message || '获取统计数据失败', 'error');
    guan_draw_empty(document.getElementById('guan_trend_chart'), '统计数据加载失败');
    var guan_tbody = document.getElementById('guan_top_songs');
    if (guan_tbody) {
      guan_tbody.innerHTML = '<tr><td colspan="4"><div class="guan_empty">热门歌曲加载失败</div></td></tr>';
    }
  });

  window.guan_request('/api/admin/stats/category').then(function (guan_data) {
    console.log('[guan] 歌单分类统计：', guan_data);
    guan_categories = guan_data || [];
    guan_draw_bar(guan_categories);
  }).catch(function (guan_error) {
    console.error('[guan] 获取分类统计失败：', guan_error);
    window.guan_toast(guan_error.message || '获取分类统计失败', 'error');
    guan_draw_empty(document.getElementById('guan_category_chart'), '分类数据加载失败');
  });

  window.addEventListener('resize', function () {
    if (guan_resize_timer) {
      clearTimeout(guan_resize_timer);
    }
    guan_resize_timer = setTimeout(guan_redraw_charts, 150);
  });
})();
