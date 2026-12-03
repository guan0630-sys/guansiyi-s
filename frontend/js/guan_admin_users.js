/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理脚本（列表、搜索、分页、编辑、删除）
 */
(function () {
  'use strict';

  var guan_page = 1;
  var guan_keyword = '';
  var guan_list = [];
  var guan_modal = document.getElementById('guan_user_modal');
  var guan_form_error = document.getElementById('guan_user_form_error');
  var guan_save_btn = document.getElementById('guan_user_save');
  var guan_current = window.guan_admin_init('users', '用户管理');

  if (!guan_current) {
    return;
  }

  function guan_find_user(guan_id) {
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      if (String(guan_list[guan_i].id) === String(guan_id)) {
        return guan_list[guan_i];
      }
    }
    return null;
  }

  function guan_role_badge(guan_role) {
    if (guan_role === 'admin') {
      return '<span class="guan_admin_badge guan_is_admin">管理员</span>';
    }
    return '<span class="guan_admin_badge">普通用户</span>';
  }

  function guan_render_table() {
    var guan_tbody = document.getElementById('guan_user_tbody');
    if (!guan_tbody) {
      return;
    }
    if (!guan_list.length) {
      guan_tbody.innerHTML = '<tr><td colspan="7"><div class="guan_empty">暂无用户数据</div></td></tr>';
      return;
    }

    var guan_html = '';
    for (var guan_i = 0; guan_i < guan_list.length; guan_i++) {
      var guan_user = guan_list[guan_i];
      var guan_avatar = guan_user.avatar || window.guan_base + 'images/avatars/user-2.svg';
      var guan_is_self = String(guan_user.id) === String(guan_current.id);
      guan_html += '<tr>'
        + '<td><img class="guan_table_cover" style="border-radius: 50%;" src="' + window.guan_escape(guan_avatar) + '" alt="头像"></td>'
        + '<td>' + window.guan_escape(guan_user.username) + '</td>'
        + '<td>' + window.guan_escape(guan_user.nickname || '') + '</td>'
        + '<td>' + window.guan_escape(guan_user.email || '') + '</td>'
        + '<td>' + guan_role_badge(guan_user.role) + '</td>'
        + '<td>' + window.guan_escape(window.guan_format_date(guan_user.createdAt)) + '</td>'
        + '<td><div class="guan_table_actions">'
        + '<button class="guan_btn guan_btn_small" type="button" data-edit="' + guan_user.id + '">编辑</button>'
        + '<button class="guan_btn guan_btn_small guan_btn_danger" type="button" data-del="' + guan_user.id + '"'
        + (guan_is_self ? ' disabled title="不能删除当前登录账号"' : '') + '>删除</button>'
        + '</div></td>'
        + '</tr>';
    }
    guan_tbody.innerHTML = guan_html;
  }

  function guan_load_users(guan_target_page) {
    guan_page = guan_target_page || 1;
    window.guan_request('/api/admin/users?page=' + guan_page + '&size=8&keyword=' + encodeURIComponent(guan_keyword))
      .then(function (guan_data) {
        console.log('[guan] 用户列表：', guan_data);
        guan_list = guan_data.list || [];
        guan_render_table();
        window.guan_render_pagination(
          document.getElementById('guan_user_pager'),
          guan_data.page || 1,
          guan_data.total || 0,
          guan_data.size || 8,
          guan_load_users
        );
      })
      .catch(function (guan_error) {
        console.error('[guan] 获取用户列表失败：', guan_error);
        window.guan_toast(guan_error.message || '获取用户列表失败', 'error');
        guan_list = [];
        var guan_tbody = document.getElementById('guan_user_tbody');
        if (guan_tbody) {
          guan_tbody.innerHTML = '<tr><td colspan="7"><div class="guan_empty">用户列表加载失败</div></td></tr>';
        }
        document.getElementById('guan_user_pager').innerHTML = '';
      });
  }

  function guan_open_create() {
    guan_form_error.textContent = '';
    document.getElementById('guan_user_modal_title').textContent = '新增用户';
    document.getElementById('guan_user_id').value = '';
    document.getElementById('guan_user_username').value = '';
    document.getElementById('guan_user_password').value = '';
    document.getElementById('guan_user_nickname').value = '';
    document.getElementById('guan_user_email').value = '';
    document.getElementById('guan_user_role').value = 'user';
    document.getElementById('guan_user_username_field').classList.remove('guan_hidden');
    document.getElementById('guan_user_password_field').classList.remove('guan_hidden');
    window.guan_admin_show_modal(guan_modal);
  }

  function guan_open_edit(guan_id) {
    var guan_user = guan_find_user(guan_id);
    if (!guan_user) {
      return;
    }
    guan_form_error.textContent = '';
    document.getElementById('guan_user_modal_title').textContent = '编辑用户';
    document.getElementById('guan_user_username_field').classList.add('guan_hidden');
    document.getElementById('guan_user_password_field').classList.add('guan_hidden');
    document.getElementById('guan_user_id').value = guan_user.id;
    document.getElementById('guan_user_nickname').value = guan_user.nickname || '';
    document.getElementById('guan_user_email').value = guan_user.email || '';
    document.getElementById('guan_user_role').value = guan_user.role === 'admin' ? 'admin' : 'user';
    window.guan_admin_show_modal(guan_modal);
  }

  function guan_close_modal() {
    window.guan_admin_hide_modal(guan_modal);
  }

  function guan_save_user() {
    var guan_id = document.getElementById('guan_user_id').value;
    var guan_username = document.getElementById('guan_user_username').value.trim();
    var guan_password = document.getElementById('guan_user_password').value;
    var guan_nickname = document.getElementById('guan_user_nickname').value.trim();
    var guan_email = document.getElementById('guan_user_email').value.trim();
    var guan_role = document.getElementById('guan_user_role').value;

    guan_form_error.textContent = '';
    if (!guan_id) {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(guan_username)) {
        guan_form_error.textContent = '用户名需为 3-20 位字母、数字或下划线';
        return;
      }
      if (guan_password.length < 6) {
        guan_form_error.textContent = '初始密码至少 6 位';
        return;
      }
    }
    if (!guan_nickname) {
      guan_form_error.textContent = '请输入昵称';
      return;
    }
    if (guan_email && guan_email.indexOf('@') === -1) {
      guan_form_error.textContent = '邮箱格式不正确';
      return;
    }

    var guan_url = guan_id ? '/api/admin/users/' + encodeURIComponent(guan_id) : '/api/admin/users';
    var guan_method = guan_id ? 'PUT' : 'POST';
    var guan_body = guan_id
      ? { nickname: guan_nickname, email: guan_email, role: guan_role }
      : { username: guan_username, password: guan_password, nickname: guan_nickname, email: guan_email, role: guan_role };

    guan_save_btn.disabled = true;
    guan_save_btn.textContent = '保存中…';

    window.guan_request(guan_url, {
      method: guan_method,
      body: guan_body
    }).then(function (guan_data) {
      console.log('[guan] 保存用户结果：', guan_data);
      window.guan_toast(guan_id ? '修改用户成功' : '新增用户成功');
      guan_close_modal();

      // 修改的是当前登录账号时同步本地登录态
      if (guan_id && String(guan_id) === String(guan_current.id)) {
        var guan_me = window.guan_get_user();
        guan_me.nickname = guan_nickname;
        guan_me.email = guan_email;
        guan_me.role = guan_role;
        window.guan_set_auth(window.guan_get_token(), guan_me);
        setTimeout(function () {
          window.location.reload();
        }, 400);
        return;
      }
      guan_load_users(guan_id ? guan_page : 1);
    }).catch(function (guan_error) {
      console.error('[guan] 保存用户失败：', guan_error);
      guan_form_error.textContent = guan_error.message || '保存失败';
      window.guan_toast(guan_error.message || '保存失败', 'error');
    }).then(function () {
      guan_save_btn.disabled = false;
      guan_save_btn.textContent = '保存';
    });
  }

  function guan_delete_user(guan_id) {
    if (String(guan_id) === String(guan_current.id)) {
      window.guan_toast('不能删除当前登录账号', 'error');
      return;
    }
    var guan_user = guan_find_user(guan_id);
    if (!guan_user) {
      return;
    }
    if (!window.confirm('确定删除用户「' + (guan_user.nickname || guan_user.username) + '」吗？')) {
      return;
    }
    window.guan_request('/api/admin/users/' + encodeURIComponent(guan_id), { method: 'DELETE' })
      .then(function (guan_data) {
        console.log('[guan] 删除用户结果：', guan_data);
        window.guan_toast('删除用户成功');
        if (guan_list.length === 1 && guan_page > 1) {
          guan_page -= 1;
        }
        guan_load_users(guan_page);
      })
      .catch(function (guan_error) {
        console.error('[guan] 删除用户失败：', guan_error);
        window.guan_toast(guan_error.message || '删除用户失败', 'error');
      });
  }

  document.getElementById('guan_user_tbody').addEventListener('click', function (guan_event) {
    var guan_edit = guan_event.target.closest('[data-edit]');
    if (guan_edit) {
      guan_open_edit(guan_edit.dataset.edit);
      return;
    }
    var guan_del = guan_event.target.closest('[data-del]');
    if (guan_del && !guan_del.disabled) {
      guan_delete_user(guan_del.dataset.del);
    }
  });

  document.getElementById('guan_user_add').addEventListener('click', guan_open_create);

  document.getElementById('guan_user_search').addEventListener('click', function () {
    guan_keyword = document.getElementById('guan_user_kw').value.trim();
    guan_load_users(1);
  });

  document.getElementById('guan_user_kw').addEventListener('keydown', function (guan_event) {
    if (guan_event.key === 'Enter') {
      guan_event.preventDefault();
      guan_keyword = document.getElementById('guan_user_kw').value.trim();
      guan_load_users(1);
    }
  });

  document.getElementById('guan_user_close').addEventListener('click', guan_close_modal);
  document.getElementById('guan_user_cancel').addEventListener('click', guan_close_modal);
  document.getElementById('guan_user_save').addEventListener('click', guan_save_user);
  document.getElementById('guan_user_form').addEventListener('submit', function (guan_event) {
    guan_event.preventDefault();
    guan_save_user();
  });
  window.guan_admin_bind_modal_mask(guan_modal, guan_close_modal);

  guan_load_users(1);
})();
