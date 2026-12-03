/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录页逻辑（表单校验、登录接口、登录态保存与跳转）
 */
(function () {
  'use strict';

  // 读取 ?redirect=，只允许站点内的相对地址
  function guan_get_redirect() {
    var guan_params = new URLSearchParams(window.location.search);
    var guan_target = guan_params.get('redirect') || '';
    if (!guan_target) {
      return 'index.html';
    }
    if (/^https?:\/\//i.test(guan_target) || guan_target.indexOf('//') === 0) {
      return 'index.html';
    }
    return guan_target;
  }

  function guan_show_error(guan_message) {
    document.getElementById('guan_login_error').textContent = guan_message || '';
  }

  function guan_set_loading(guan_loading) {
    var guan_btn = document.getElementById('guan_login_submit');
    guan_btn.disabled = guan_loading;
    guan_btn.textContent = guan_loading ? '登录中…' : '登 录';
  }

  function guan_submit(guan_event) {
    guan_event.preventDefault();

    var guan_username = document.getElementById('guan_username').value.trim();
    var guan_password = document.getElementById('guan_password').value;

    guan_show_error('');

    if (!guan_username) {
      guan_show_error('请输入用户名');
      return;
    }
    if (!guan_password) {
      guan_show_error('请输入密码');
      return;
    }

    guan_set_loading(true);

    window.guan_request('/api/user/login', {
      method: 'POST',
      body: {
        username: guan_username,
        password: guan_password
      }
    })
      .then(function (guan_data) {
        console.log('[guan] 登录成功：', guan_data);
        window.guan_set_auth(guan_data.token, guan_data.user);
        window.guan_toast('登录成功');
        window.location.href = guan_get_redirect();
      })
      .catch(function (guan_error) {
        console.error('[guan] 登录失败：', guan_error);
        guan_show_error(guan_error.message || '登录失败，请稍后重试');
        window.guan_toast(guan_error.message || '登录失败', 'error');
      })
      .finally(function () {
        guan_set_loading(false);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('');
    document.getElementById('guan_login_form').addEventListener('submit', guan_submit);
    console.log('[guan] 登录页已加载');
  });
})();
