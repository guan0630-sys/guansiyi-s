/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理登录页脚本
 */
(function () {
  'use strict';

  var guan_form = document.getElementById('guan_admin_login_form');
  var guan_error = document.getElementById('guan_admin_login_error');
  var guan_submit = document.getElementById('guan_admin_login_submit');

  var guan_current = window.guan_get_user();
  if (window.guan_get_token() && guan_current && guan_current.role === 'admin') {
    window.location.replace('index.html');
    return;
  }

  guan_form.addEventListener('submit', function (guan_event) {
    guan_event.preventDefault();

    var guan_username = document.getElementById('guan_admin_username').value.trim();
    var guan_password = document.getElementById('guan_admin_password').value;

    guan_error.textContent = '';
    if (!guan_username || !guan_password) {
      guan_error.textContent = '请输入用户名和密码';
      return;
    }

    guan_submit.disabled = true;
    guan_submit.textContent = '登录中…';

    window.guan_request('/api/user/login', {
      method: 'POST',
      body: { username: guan_username, password: guan_password }
    }).then(function (guan_data) {
      console.log('[guan] 登录结果：', guan_data);
      if (!guan_data.user || guan_data.user.role !== 'admin') {
        window.guan_clear_auth();
        throw new Error('该账号没有后台管理权限');
      }
      window.guan_set_auth(guan_data.token, guan_data.user);
      window.guan_toast('登录成功，正在进入后台');
      setTimeout(function () {
        window.location.href = 'index.html';
      }, 300);
    }).catch(function (guan_err) {
      console.error('[guan] 后台登录失败：', guan_err);
      guan_error.textContent = guan_err.message || '登录失败，请稍后重试';
      guan_submit.disabled = false;
      guan_submit.textContent = '登录后台';
    });
  });
})();
