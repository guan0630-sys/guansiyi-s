/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 */
(function () {
  'use strict';

  var guan_canvas = document.getElementById('guan_canvas');
  var guan_ctx = guan_canvas.getContext('2d');
  var guan_particles = [];
  var guan_ratio = Math.min(window.devicePixelRatio || 1, 2);
  var guan_width = 0;
  var guan_height = 0;

  // 根据画布尺寸生成粒子
  function guan_create_particles() {
    var guan_count = Math.min(90, Math.floor((guan_width * guan_height) / 16000));
    guan_particles = [];

    for (var guan_i = 0; guan_i < guan_count; guan_i++) {
      guan_particles.push({
        guan_x: Math.random() * guan_width,
        guan_y: Math.random() * guan_height,
        guan_vx: (Math.random() - 0.5) * 0.45,
        guan_vy: (Math.random() - 0.5) * 0.45,
        guan_r: Math.random() * 1.6 + 0.8,
        guan_alpha: Math.random() * 0.45 + 0.18,
        guan_is_red: Math.random() > 0.45
      });
    }
  }

  function guan_resize_canvas() {
    guan_width = window.innerWidth;
    guan_height = window.innerHeight;
    guan_canvas.width = guan_width * guan_ratio;
    guan_canvas.height = guan_height * guan_ratio;
    guan_canvas.style.width = guan_width + 'px';
    guan_canvas.style.height = guan_height + 'px';
    guan_ctx.setTransform(guan_ratio, 0, 0, guan_ratio, 0, 0);
    guan_create_particles();
  }

  // 绘制粒子与粒子间的连线
  function guan_draw_frame() {
    guan_ctx.clearRect(0, 0, guan_width, guan_height);

    for (var guan_i = 0; guan_i < guan_particles.length; guan_i++) {
      var guan_p = guan_particles[guan_i];

      guan_p.guan_x += guan_p.guan_vx;
      guan_p.guan_y += guan_p.guan_vy;

      if (guan_p.guan_x < -20) {
        guan_p.guan_x = guan_width + 20;
      }
      if (guan_p.guan_x > guan_width + 20) {
        guan_p.guan_x = -20;
      }
      if (guan_p.guan_y < -20) {
        guan_p.guan_y = guan_height + 20;
      }
      if (guan_p.guan_y > guan_height + 20) {
        guan_p.guan_y = -20;
      }

      for (var guan_j = guan_i + 1; guan_j < guan_particles.length; guan_j++) {
        var guan_q = guan_particles[guan_j];
        var guan_dx = guan_p.guan_x - guan_q.guan_x;
        var guan_dy = guan_p.guan_y - guan_q.guan_y;
        var guan_dist = Math.sqrt(guan_dx * guan_dx + guan_dy * guan_dy);

        if (guan_dist < 130) {
          var guan_line_alpha = (1 - guan_dist / 130) * 0.16;
          guan_ctx.beginPath();
          guan_ctx.strokeStyle = 'rgba(236, 65, 65, ' + guan_line_alpha + ')';
          guan_ctx.lineWidth = 1;
          guan_ctx.moveTo(guan_p.guan_x, guan_p.guan_y);
          guan_ctx.lineTo(guan_q.guan_x, guan_q.guan_y);
          guan_ctx.stroke();
        }
      }

      var guan_color = guan_p.guan_is_red
        ? 'rgba(236, 65, 65, ' + guan_p.guan_alpha + ')'
        : 'rgba(244, 244, 247, ' + (guan_p.guan_alpha * 0.75) + ')';

      guan_ctx.beginPath();
      guan_ctx.fillStyle = guan_color;
      guan_ctx.shadowBlur = guan_p.guan_is_red ? 12 : 6;
      guan_ctx.shadowColor = guan_p.guan_is_red ? 'rgba(236, 65, 65, 0.85)' : 'rgba(255, 255, 255, 0.35)';
      guan_ctx.arc(guan_p.guan_x, guan_p.guan_y, guan_p.guan_r, 0, Math.PI * 2);
      guan_ctx.fill();
      guan_ctx.shadowBlur = 0;
    }

    window.requestAnimationFrame(guan_draw_frame);
  }

  function guan_init() {
    guan_resize_canvas();
    guan_draw_frame();

    window.addEventListener('resize', guan_resize_canvas);

    console.log('[guan] 页面加载完成：云音乐（模仿网易云音乐）');
    console.log('[guan] 导航页面数量：' + document.querySelectorAll('.guan_nav_card').length);
  }

  guan_init();
})();
