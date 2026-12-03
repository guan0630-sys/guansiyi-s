<!--
  姓名：关斯译 | 学号：24001010318 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->
# 接口文档

## GET /api/health

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无

- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "guan-music-api",
    "status": "ok"
  }
}
```

- 修改时间：2026-11-30 14:22:38

## POST /api/database/test

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | MySQL 用户名 |
| password | string | 是 | MySQL 密码 |

请求示例：

```json
{
  "username": "root",
  "password": "12345678"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功，项目数据库已存在",
  "data": {
    "mysqlVersion": "8.0.30",
    "host": "127.0.0.1",
    "port": 3307,
    "database": "guan_music",
    "databaseExists": false
  }
}
```

- 响应格式（失败，账号密码错误）：

```json
{
  "code": 1,
  "msg": "用户名或密码错误，数据库拒绝访问",
  "data": {
    "errorCode": "ER_ACCESS_DENIED_ERROR"
  }
}
```

- 响应格式（失败，参数为空）：

```json
{
  "code": 1,
  "msg": "用户名和密码不能为空",
  "data": {}
}
```

- 说明：用户名、密码由前端传入；数据库主机、端口、库名取自 `backend/.env`。
- 修改时间：2026-11-30 14:38:14

## 2026-12-03 数据与业务接口

> 说明：以下接口均以 `/api` 为前缀，统一返回 `{ code, msg, data }`，`code = 0` 表示成功。分页接口的 `data` 为 `{ total, page, size, list }`。需要登录的接口在请求头携带 `Authorization: Bearer <token>`；后台接口要求管理员角色。
>
> 通用失败示例：

```json
{ "code": 1, "msg": "歌曲不存在", "data": null }
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
{ "code": 403, "msg": "没有管理员权限", "data": null }
```

### GET /api/songs

- 请求参数：`page`（默认 1）、`size`（默认 8，最大 50）、`keyword`（可选）、`artistId`（可选）
- 请求示例：`/api/songs?page=1&size=8&keyword=许飞`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 12,
    "page": 1,
    "size": 8,
    "list": [
      {
        "id": 536622304,
        "title": "My Love Mine All Mine",
        "cover": "/images/covers/album-123.jpg",
        "audioUrl": "/audio/sample.mp3",
        "duration": 217000,
        "playCount": 6050000,
        "releaseDate": "2023-09-15",
        "artistId": 13288861,
        "artistName": "Mitski",
        "albumId": 123,
        "albumName": "The Land Is Inhospitable and So Are We"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

### GET /api/songs/search

- 请求参数：`kw`（关键词）、`page`、`size`
- 请求示例：`/api/songs/search?kw=许飞&page=1&size=10`
- 响应格式：同 `GET /api/songs`
- 修改时间：2026-12-03

### GET /api/songs/:id

- 请求参数：路径参数 `id`
- 请求示例：`/api/songs/536622304`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "song": {
      "id": 536622304,
      "title": "My Love Mine All Mine",
      "artistName": "Mitski",
      "albumName": "The Land Is Inhospitable and So Are We",
      "cover": "/images/covers/album-123.jpg",
      "audioUrl": "/audio/sample.mp3",
      "duration": 217000,
      "playCount": 6050000
    },
    "related": []
  }
}
```

- 修改时间：2026-12-03

### GET /api/playlists

- 请求参数：`page`、`size`、`category`（可选，`全部` 表示不筛选）、`keyword`（可选）
- 请求示例：`/api/playlists?page=1&size=10&category=轻音乐`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 8,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 18428485896,
        "title": "轻音乐｜藏在歌单里的温柔",
        "cover": "/images/covers/playlist-18428485896.jpg",
        "description": "歌单简介",
        "category": "轻音乐",
        "creatorId": 2,
        "creatorName": "云村小明",
        "playCount": 120000,
        "songCount": 3,
        "createdAt": "2026-12-03T10:00:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

### GET /api/playlists/categories

- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": [{ "category": "轻音乐", "total": 3 }, { "category": "华语", "total": 2 }] }
```

- 修改时间：2026-12-03

### GET /api/playlists/:id

- 请求参数：路径参数 `id`
- 请求示例：`/api/playlists/18428485896`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "playlist": {
      "id": 18428485896,
      "title": "轻音乐｜藏在歌单里的温柔",
      "cover": "/images/covers/playlist-18428485896.jpg",
      "description": "歌单简介",
      "category": "轻音乐",
      "creatorName": "云村小明",
      "playCount": 120000,
      "songCount": 3
    },
    "songs": [
      {
        "id": 536622304,
        "title": "My Love Mine All Mine",
        "cover": "/images/covers/album-123.jpg",
        "artistName": "Mitski",
        "albumName": "The Land Is Inhospitable and So Are We",
        "duration": 217000,
        "sortOrder": 1
      }
    ]
  }
}
```

- 修改时间：2026-12-03

### GET /api/artists

- 请求参数：`page`、`size`、`keyword`（可选）
- 请求示例：`/api/artists?page=1&size=12`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 10,
    "page": 1,
    "size": 12,
    "list": [
      { "id": 13288861, "name": "Mitski", "avatar": "/images/avatars/artist-13288861.jpg", "region": "欧美", "intro": "歌手简介", "songCount": 1 }
    ]
  }
}
```

- 修改时间：2026-12-03

### GET /api/artists/:id

- 请求参数：路径参数 `id`
- 请求示例：`/api/artists/13288861`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "artist": { "id": 13288861, "name": "Mitski", "avatar": "/images/avatars/artist-13288861.jpg", "region": "欧美", "intro": "歌手简介" },
    "songs": [{ "id": 536622304, "title": "My Love Mine All Mine", "artistName": "Mitski" }]
  }
}
```

- 修改时间：2026-12-03

### GET /api/albums

- 请求参数：`size`（默认 100）
- 请求示例：`/api/albums?size=200`
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": [{ "id": 123, "name": "专辑名", "cover": "/images/covers/album-123.jpg", "artistId": 13288861, "artistName": "Mitski" }] }
```

- 修改时间：2026-12-03

### POST /api/user/register

- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 3-20 位字母、数字或下划线，唯一 |
| password | string | 是 | 6-30 位 |
| nickname | string | 否 | 昵称，默认同用户名 |
| email | string | 否 | 邮箱 |

- 请求示例：

```json
{ "username": "guan_test_user", "password": "123456", "nickname": "测试用户", "email": "test@guan.music" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 10, "username": "guan_test_user", "nickname": "测试用户", "avatar": "/images/avatars/user-2.svg", "email": "test@guan.music", "role": "user" }
  }
}
```

- 修改时间：2026-12-03

### POST /api/user/login

- 请求参数：`username`、`password`
- 请求示例：

```json
{ "username": "admin", "password": "admin123" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "username": "admin", "nickname": "云音乐管理员", "role": "admin" }
  }
}
```

- 失败示例：`{ "code": 1, "msg": "用户名或密码错误", "data": null }`
- 修改时间：2026-12-03

### GET /api/user/profile

- 请求参数：无（需登录）
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "id": 2, "username": "guan_listener01", "nickname": "云村小明", "avatar": "/images/avatars/user-2.svg", "email": "listener01@guan.music", "role": "user", "createdAt": "2026-12-03T10:00:00.000Z" } }
```

- 修改时间：2026-12-03

### PUT /api/user/profile

- 请求参数：`nickname`（必填）、`email`（可选）、`avatar`（可选）
- 请求示例：`{ "nickname": "新的昵称", "email": "new@guan.music" }`
- 响应格式：同个人资料对象
- 修改时间：2026-12-03

### GET /api/user/favorites

- 请求参数：无（需登录）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "favoriteId": 1, "type": "playlist", "targetId": 18428485896, "title": "轻音乐｜藏在歌单里的温柔", "cover": "/images/covers/playlist-18428485896.jpg", "subtitle": "轻音乐歌单", "createdAt": "2026-12-03T10:00:00.000Z" }
  ]
}
```

- 修改时间：2026-12-03

### POST /api/user/favorites

- 请求参数：`targetType`（`song` / `playlist`）、`targetId`
- 请求示例：`{ "targetType": "song", "targetId": 536622304 }`
- 响应示例：`{ "code": 0, "msg": "收藏成功", "data": {} }`
- 修改时间：2026-12-03

### DELETE /api/user/favorites/:id

- 请求参数：路径参数为收藏记录 ID（`favoriteId`）
- 请求示例：`DELETE /api/user/favorites/1`
- 响应示例：`{ "code": 0, "msg": "已取消收藏", "data": {} }`
- 修改时间：2026-12-03

### GET /api/user/history

- 请求参数：无（需登录，最多返回 30 条）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "id": 1, "songId": 536622304, "title": "My Love Mine All Mine", "cover": "/images/covers/album-123.jpg", "artistName": "Mitski", "duration": 217000, "playedAt": "2026-12-03T10:00:00.000Z" }
  ]
}
```

- 修改时间：2026-12-03

### POST /api/user/history

- 请求参数：`songId`
- 请求示例：`{ "songId": 536622304 }`
- 响应示例：`{ "code": 0, "msg": "已记录播放", "data": {} }`
- 修改时间：2026-12-03

### POST /api/ai/review

- 请求参数：`songId`（需登录）
- 请求示例：`{ "songId": 536622304 }`
- 响应示例：

```json
{
  "code": 0,
  "msg": "乐评生成成功",
  "data": {
    "review": "某个午后的便利店，柠檬味的汽水在掌心发了汗……",
    "model": "deepseek-ai/DeepSeek-V4-Flash"
  }
}
```

- 说明：后端读取 `backend/.env` 中的 `LLM_API_KEY`，代理调用 SiliconFlow，密钥不会返回前端。
- 修改时间：2026-12-03

### GET /api/admin/songs

- 请求参数：`page`、`size`、`keyword`（需管理员）
- 请求示例：`/api/admin/songs?page=1&size=8&keyword=许飞`
- 响应格式：`{ total, page, size, list }`，列表字段含 `id/title/artistId/artistName/albumId/albumName/cover/audioUrl/duration/playCount/releaseDate`
- 修改时间：2026-12-03

### POST /api/admin/songs

- 请求参数：`title`（必填）、`artistId`（必填）、`albumId`（必填）、`cover`、`audioUrl`、`duration`、`playCount`、`releaseDate`
- 请求示例：

```json
{ "title": "新歌", "artistId": 13288861, "albumId": 123, "duration": 200000, "playCount": 0, "releaseDate": "2026-01-01" }
```

- 响应示例：`{ "code": 0, "msg": "新增歌曲成功", "data": { "id": 1796286367949 } }`
- 修改时间：2026-12-03

### PUT /api/admin/songs/:id

- 请求参数：路径参数 `id`；Body 可传 `title/artistId/albumId/cover/audioUrl/duration/playCount/releaseDate`
- 请求示例：`{ "title": "修改后的歌名" }`
- 响应示例：`{ "code": 0, "msg": "修改歌曲成功", "data": {} }`
- 修改时间：2026-12-03

### DELETE /api/admin/songs/:id

- 请求参数：路径参数 `id`
- 响应示例：`{ "code": 0, "msg": "删除歌曲成功", "data": {} }`
- 修改时间：2026-12-03

### GET /api/admin/playlists

- 请求参数：`page`、`size`、`keyword`（需管理员）
- 响应格式：`{ total, page, size, list }`，列表字段含 `id/title/cover/category/creatorId/creatorName/playCount/songCount`
- 修改时间：2026-12-03

### POST /api/admin/playlists

- 请求参数：`title`（必填）、`cover`、`description`、`category`、`creatorId`、`playCount`
- 请求示例：`{ "title": "新歌单", "category": "精选", "description": "歌单简介" }`
- 响应示例：`{ "code": 0, "msg": "新增歌单成功", "data": { "id": 1796286367937 } }`
- 修改时间：2026-12-03

### PUT /api/admin/playlists/:id

- 请求参数：路径参数 `id`；Body 可传 `title/cover/description/category/creatorId/playCount`
- 响应示例：`{ "code": 0, "msg": "修改歌单成功", "data": {} }`
- 修改时间：2026-12-03

### DELETE /api/admin/playlists/:id

- 请求参数：路径参数 `id`
- 响应示例：`{ "code": 0, "msg": "删除歌单成功", "data": {} }`
- 修改时间：2026-12-03

### GET /api/admin/users

- 请求参数：`page`、`size`、`keyword`（需管理员）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 9,
    "page": 1,
    "size": 8,
    "list": [
      { "id": 1, "username": "admin", "nickname": "云音乐管理员", "avatar": "/images/avatars/user-1.svg", "email": "admin@guan.music", "role": "admin", "createdAt": "2026-12-03T10:00:00.000Z" }
    ]
  }
}
```

- 修改时间：2026-12-03

### POST /api/admin/users

- 请求参数：`username`（必填）、`password`（必填，至少 6 位）、`nickname`、`email`、`role`（`user` / `admin`）
- 请求示例：

```json
{ "username": "guan_new_user", "password": "123456", "nickname": "新增用户", "email": "new@guan.music", "role": "user" }
```

- 响应示例：`{ "code": 0, "msg": "新增用户成功", "data": { "id": 11 } }`
- 修改时间：2026-12-03

### PUT /api/admin/users/:id

- 请求参数：路径参数 `id`；Body 可传 `nickname/email/role`（`role` 为 `user` / `admin`）
- 响应示例：`{ "code": 0, "msg": "修改用户成功", "data": {} }`
- 修改时间：2026-12-03

### DELETE /api/admin/users/:id

- 请求参数：路径参数 `id`（不能删除当前登录账号）
- 响应示例：`{ "code": 0, "msg": "删除用户成功", "data": {} }`
- 修改时间：2026-12-03

### GET /api/admin/stats/overview

- 请求参数：无（需管理员）
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "userCount": 9,
    "songCount": 12,
    "playlistCount": 8,
    "artistCount": 10,
    "favoriteCount": 8,
    "playTotal": 43670000,
    "trend": [{ "date": "2026-11-27", "count": 0 }, { "date": "2026-12-03", "count": 8 }],
    "topSongs": [{ "title": "My Love Mine All Mine", "artist": "Mitski", "playCount": 6050000 }]
  }
}
```

- 修改时间：2026-12-03

### GET /api/admin/stats/category

- 请求参数：无（需管理员）
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": [{ "name": "轻音乐", "value": 3 }, { "name": "华语", "value": 2 }] }
```

- 修改时间：2026-12-03

> 补充说明（2026-12-03）：`guan_music` 数据库已创建，`POST /api/database/test` 的 `databaseExists` 现返回 `true`；上方早期响应示例保留为历史记录。
