/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页逻辑（复用全站公共样式与页头页脚）
 */
(function () {
  'use strict';

  function guan_show_result(guan_type, guan_message, guan_details) {
    var guan_result = document.getElementById('guan_result');
    guan_result.className = 'guan_result guan_result_' + guan_type;

    var guan_html = '<p><strong>' + window.guan_escape(guan_message) + '</strong></p>';
    if (guan_details && guan_details.length) {
      guan_html += '<ul class="guan_result_list">' + guan_details.map(function (guan_item) {
        return '<li>' + window.guan_escape(guan_item.label) + '：' + window.guan_escape(guan_item.value) + '</li>';
      }).join('') + '</ul>';
    }
    guan_result.innerHTML = guan_html;
  }

  function guan_set_loading(guan_loading) {
    var guan_btn = document.getElementById('guan_db_submit');
    guan_btn.disabled = guan_loading;
    guan_btn.textContent = guan_loading ? '连接中…' : '测试连接';
  }

  function guan_submit(guan_event) {
    guan_event.preventDefault();

    var guan_username = document.getElementById('guan_db_username').value.trim();
    var guan_password = document.getElementById('guan_db_password').value;
    var guan_error_box = document.getElementById('guan_db_error');

    guan_error_box.textContent = '';

    if (!guan_username || !guan_password) {
      guan_error_box.textContent = '用户名和密码不能为空';
      console.error('[guan] 数据库连接测试：用户名或密码为空');
      return;
    }

    guan_set_loading(true);

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: guan_username,
        password: guan_password
      })
    })
      .then(function (guan_response) {
        return guan_response.json();
      })
      .then(function (guan_data) {
        console.log('[guan] 数据库连接测试结果：', guan_data);

        if (guan_data.code === 0) {
          var guan_info = guan_data.data || {};
          guan_show_result('success', guan_data.msg, [
            { label: 'MySQL 版本', value: guan_info.mysqlVersion || '-' },
            { label: '服务地址', value: (guan_info.host || '-') + ':' + (guan_info.port || '-') },
            {
              label: '项目数据库',
              value: (guan_info.database || '-') + (guan_info.databaseExists ? '（已存在）' : '（尚未创建）')
            }
          ]);
        } else {
          console.error('[guan] 数据库连接失败：', guan_data.msg);
          guan_show_result('error', guan_data.msg || '数据库连接失败', [
            { label: '错误代码', value: (guan_data.data && guan_data.data.errorCode) || '无' }
          ]);
        }
      })
      .catch(function (guan_error) {
        console.error('[guan] 数据库连接测试请求失败：', guan_error);
        guan_show_result('error', '请求失败，请确认后端服务已启动（端口 3318）。', []);
      })
      .finally(function () {
        guan_set_loading(false);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.guan_init_layout('');
    document.getElementById('guan_db_form').addEventListener('submit', guan_submit);
    console.log('[guan] 数据库连接测试页面已加载');
  });
})();
