/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌曲详情逻辑（歌曲信息、播放、收藏、AI 乐评、相关推荐）
 */
(function () {
  'use strict';

  var guan_song_id = new URLSearchParams(window.location.search).get('id');
  var guan_song = null;

  function guan_login_redirect() {
    window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
  }

  function guan_empty_html() {
    return '<div class="guan_empty">歌曲不存在或已下架<br><br>'
      + '<a class="guan_btn" href="index.html">返回首页</a></div>';
  }

  function guan_detail_html() {
    var guan_cover = guan_song.cover || window.guan_base + 'images/default-cover.svg';
    return '<div class="guan_song_hero">'
      + '<img class="guan_song_hero_cover" src="' + window.guan_escape(guan_cover) + '" alt="' + window.guan_escape(guan_song.title) + '">'
      + '<div class="guan_song_hero_info">'
      + '<span class="guan_song_hero_label">单曲</span>'
      + '<h1 class="guan_song_hero_title">' + window.guan_escape(guan_song.title) + '</h1>'
      + '<div class="guan_song_hero_meta">'
      + '<span class="guan_song_hero_badge">歌手：' + window.guan_escape(guan_song.artistName || '未知歌手') + '</span>'
      + '<span class="guan_song_hero_badge">专辑：' + window.guan_escape(guan_song.albumName || '未知专辑') + '</span>'
      + '<span class="guan_song_hero_badge">时长：' + window.guan_format_duration(guan_song.duration) + '</span>'
      + '<span class="guan_song_hero_badge">播放量：' + window.guan_format_count(guan_song.playCount) + '</span>'
      + '</div>'
      + '<div class="guan_song_hero_actions">'
      + '<button class="guan_btn guan_btn_primary" type="button" id="guan_song_play">播放</button>'
      + '<button class="guan_btn guan_btn_ghost" type="button" id="guan_song_fav">收藏</button>'
      + '<button class="guan_btn guan_btn_ghost" type="button" id="guan_song_ai">生成 AI 乐评</button>'
      + '</div>'
      + '</div></div>'
      + '<div class="guan_review_box">'
      + '<div class="guan_review_head">'
      + '<h2 class="guan_section_title">AI 乐评</h2>'
      + '</div>'
      + '<div class="guan_review_loading guan_hidden" id="guan_ai_loading">AI 正在谱写乐评，请稍候…</div>'
      + '<div class="guan_review_result" id="guan_ai_hint">点击「生成 AI 乐评」，让大模型为这首歌写一段乐评。</div>'
      + '<div class="guan_review_result guan_hidden" id="guan_ai_result"></div>'
      + '<div class="guan_review_error guan_hidden" id="guan_ai_error"></div>'
      + '</div>';
  }

  function guan_render_detail(guan_data) {
    var guan_holder = document.getElementById('guan_song_detail');
    guan_song = guan_data.song;
    document.title = guan_song.title;
    guan_holder.innerHTML = guan_detail_html();

    document.getElementById('guan_song_play').addEventListener('click', function () {
      window.guan_play_song(guan_song);
    });
    document.getElementById('guan_song_fav').addEventListener('click', guan_favorite_song);
    document.getElementById('guan_song_ai').addEventListener('click', guan_request_review);

    guan_render_related(guan_data.related || []);
  }

  function guan_render_related(guan_list) {
    var guan_holder = document.getElementById('guan_related');
    var guan_section = document.getElementById('guan_related_section');
    if (!guan_list.length) {
      guan_holder.innerHTML = '<div class="guan_empty">暂无相关推荐</div>';
    } else {
      guan_holder.innerHTML = guan_list.map(function (guan_item) {
        return window.guan_cover_card_html({
          href: 'song-detail.html?id=' + guan_item.id,
          cover: guan_item.cover,
          title: guan_item.title,
          sub: (guan_item.artistName || '未知歌手') + ' · ' + (guan_item.albumName || '未知专辑'),
          playId: guan_item.id
        });
      }).join('');
      window.guan_bind_song_play(guan_holder, guan_list);
    }
    guan_section.classList.remove('guan_hidden');
  }

  function guan_favorite_song() {
    if (!window.guan_get_token()) {
      guan_login_redirect();
      return;
    }
    var guan_btn = document.getElementById('guan_song_fav');
    guan_btn.disabled = true;
    window.guan_request('/api/user/favorites', {
      method: 'POST',
      body: { targetType: 'song', targetId: guan_song_id }
    })
      .then(function (guan_data) {
        console.log('[guan] 歌曲收藏成功：', guan_data);
        window.guan_toast('收藏成功');
        guan_btn.textContent = '已收藏';
        guan_btn.disabled = false;
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌曲收藏失败：', guan_error);
        window.guan_toast(guan_error.message || '收藏失败', 'error');
        guan_btn.disabled = false;
      });
  }

  function guan_request_review() {
    if (!window.guan_get_token()) {
      guan_login_redirect();
      return;
    }
    var guan_btn = document.getElementById('guan_song_ai');
    var guan_loading = document.getElementById('guan_ai_loading');
    var guan_result = document.getElementById('guan_ai_result');
    var guan_error_box = document.getElementById('guan_ai_error');
    var guan_hint = document.getElementById('guan_ai_hint');

    guan_btn.disabled = true;
    guan_btn.textContent = '生成中…';
    guan_loading.classList.remove('guan_hidden');
    if (guan_hint) {
      guan_hint.classList.add('guan_hidden');
    }
    guan_result.classList.add('guan_hidden');
    guan_result.textContent = '';
    guan_error_box.classList.add('guan_hidden');
    guan_error_box.textContent = '';

    window.guan_request('/api/ai/review', {
      method: 'POST',
      body: { songId: guan_song_id }
    })
      .then(function (guan_data) {
        console.log('[guan] AI 乐评生成成功：', guan_data);
        guan_loading.classList.add('guan_hidden');
        guan_result.textContent = guan_data.review || '暂无内容';
        guan_result.classList.remove('guan_hidden');
        guan_btn.textContent = '重新生成 AI 乐评';
        guan_btn.disabled = false;
      })
      .catch(function (guan_error) {
        console.error('[guan] AI 乐评生成失败：', guan_error);
        guan_loading.classList.add('guan_hidden');
        guan_error_box.textContent = guan_error.message || 'AI 乐评生成失败，请稍后重试';
        guan_error_box.classList.remove('guan_hidden');
        guan_btn.textContent = '生成 AI 乐评';
        guan_btn.disabled = false;
      });
  }

  function guan_load_detail() {
    var guan_holder = document.getElementById('guan_song_detail');
    if (!guan_song_id) {
      guan_holder.innerHTML = guan_empty_html();
      return;
    }
    window.guan_request('/api/songs/' + encodeURIComponent(guan_song_id))
      .then(function (guan_data) {
        console.log('[guan] 歌曲详情：', guan_data);
        guan_render_detail(guan_data);
      })
      .catch(function (guan_error) {
        console.error('[guan] 歌曲详情加载失败：', guan_error);
        guan_holder.innerHTML = guan_empty_html();
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('');
    guan_load_detail();
  });
})();
