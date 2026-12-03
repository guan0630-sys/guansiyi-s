/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：注册页逻辑（表单校验、注册接口、登录态保存与跳转）
 */
(function () {
  'use strict';

  function guan_show_error(guan_message) {
    document.getElementById('guan_register_error').textContent = guan_message || '';
  }

  function guan_set_loading(guan_loading) {
    var guan_btn = document.getElementById('guan_register_submit');
    guan_btn.disabled = guan_loading;
    guan_btn.textContent = guan_loading ? '注册中…' : '注 册';
  }

  function guan_submit(guan_event) {
    guan_event.preventDefault();

    var guan_username = document.getElementById('guan_username').value.trim();
    var guan_nickname = document.getElementById('guan_nickname').value.trim();
    var guan_email = document.getElementById('guan_email').value.trim();
    var guan_password = document.getElementById('guan_password').value;
    var guan_password_confirm = document.getElementById('guan_password_confirm').value;

    guan_show_error('');

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(guan_username)) {
      guan_show_error('用户名需为 3-20 位字母、数字或下划线');
      return;
    }
    if (guan_nickname.length > 20) {
      guan_show_error('昵称不能超过 20 个字符');
      return;
    }
    if (guan_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guan_email)) {
      guan_show_error('邮箱格式不正确');
      return;
    }
    if (guan_password.length < 6) {
      guan_show_error('密码长度不能少于 6 位');
      return;
    }
    if (guan_password !== guan_password_confirm) {
      guan_show_error('两次输入的密码不一致');
      return;
    }

    guan_set_loading(true);

    window.guan_request('/api/user/register', {
      method: 'POST',
      body: {
        username: guan_username,
        nickname: guan_nickname,
        email: guan_email,
        password: guan_password
      }
    })
      .then(function (guan_data) {
        console.log('[guan] 注册成功：', guan_data);
        window.guan_set_auth(guan_data.token, guan_data.user);
        window.guan_toast('注册成功');
        window.location.href = 'index.html';
      })
      .catch(function (guan_error) {
        console.error('[guan] 注册失败：', guan_error);
        guan_show_error(guan_error.message || '注册失败，请稍后重试');
        window.guan_toast(guan_error.message || '注册失败', 'error');
      })
      .finally(function () {
        guan_set_loading(false);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('');
    document.getElementById('guan_register_form').addEventListener('submit', guan_submit);
    console.log('[guan] 注册页已加载');
  });
})();
