# agents.md

本文件为项目规则，所有开发工作必须严格遵守以下约定（命名约定、目录约定、代码风格、记录约定）。

## 一、目录约定

### 前端：`frontend/`

- 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接。
- 资源按类型分类存放：`css/`、`js/`、`fonts/`、`images/`、`audio/`；后台页面统一放 `admin/`。
- 图片、图标、字体、音频全部本地化，不得引用外链。
- `fonts/` 存放 iconfont 图标文件（`guan_iconfont.ttf` + `iconfont.css`）。
- 页面文件名使用小写英文（如 `song-detail.html`），不使用中文文件名。

### 后端：`backend/`

- Node.js + Express，RESTful + MVC 风格，按 `routes/`、`controllers/`、`middleware/`、`config/`、`utils/` 分层。
- 所有接口以 `/api/` 为前缀。
- 端口固定为 `3318`（学号后 3 位）。
- 使用 `express.static` 托管 `frontend/` 目录；后端支持跨域（CORS）。
- 依赖安装：优先 `cnpm i 包名`；失败或超时则使用 `npm i 包名`。

### 数据库：MySQL

- 数据库名 `guan_music`，表名与字段名统一 `guan_` 前缀。
- 数据库凭据只写入 `backend/.env`，变量名：`DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`。
- 凭据不得出现在代码、README、记录文档或本文件中；`.env` 必须加入 `.gitignore`。
- 每张表建立后，插入至少 8 条有真实业务意义的测试数据。

## 二、命名约定

- CSS 类名、JS 变量名、JS 函数名、数据库表名及字段名，一律以 `guan_` 开头。
- CSS 类名用下划线分隔（如 `guan_song_card`），JS 变量与函数用驼峰（如 `guan_renderSongList`）。
- 接口路径用小写英文与复数名词（如 `/api/songs`、`/api/playlists/:id`）。
- 提交物按附录 B 命名：`24001010318-关斯译-prompt.md`、`-interface.md`、`-database.md`、`.sql`、`.docx`、`.pdf`、`.mp4`。

## 三、代码风格

- 缩进 2 个空格；语句以分号结尾；字符串统一使用单引号（HTML 属性用双引号）。
- 前端用 `const` / `let`，不使用 `var`；异步请求统一走 `guan_common.js` 中的 `guan_request` 封装。
- 后端控制器只做参数校验与业务编排，SQL 集中在控制器内，统一通过 `guan_response` 返回。
- 所有接口返回统一结构，不返回裸数组或裸字符串。
- 每个函数上方用一行注释说明用途；关键分支（鉴权、分页、加解密）必须有中文注释。
- 服务器返回的数据和错误信息在前端输出到浏览器控制台（`console.log` / `console.error`）。

## 四、注释约定

每个文件头部包含注释块：

```
/**
 * 姓名：关斯译 | 学号：24001010318 |
 * 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
 */
```

## 五、记录文件（一律追加写入，禁止覆盖已有内容）

- `24001010318-关斯译-prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称 | 产出与修改。
- `24001010318-关斯译-interface.md`（项目根目录）：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间。
- `24001010318-关斯译-database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库。

## 六、统一响应格式

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。

## 七、页面入口约定

- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外。
