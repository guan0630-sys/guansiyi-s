<!--
  姓名：关斯译 | 学号：24001010318 |
  时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->
# 网易云音乐的模仿与制作

- 姓名：关斯译
- 学号：24001010318
- 项目类别：模仿（参考网易云音乐 PC 端）
- 技术栈：原生 HTML5 / CSS3 / JavaScript（ES6+）+ Node.js / Express + MySQL 8
- 访问地址：<http://localhost:3318/>
- 代码仓库：<https://github.com/guan0630-sys/guansiyi-s.git>

## 一、项目简介

本项目是《高级网页设计I》三级项目，使用原生前端技术模仿网易云音乐 PC 端界面，配套真实的 Express 后端、MySQL 数据库、后台管理系统与大模型（LLM）调用。全站不使用任何第三方前端库、框架或 CDN，所有图片、图标、音频与样式均为本地资源。

## 二、功能清单

### 前台页面（12 个）

| 页面 | 地址 | 说明 |
| --- | --- | --- |
| 发现音乐（还原版） | `/discover.html` | 高精度还原网易云 PC 首页，整页静态展示（不请求接口、禁用点击） |
| 首页（推荐版） | `/index.html` | 轮播横幅、推荐歌单、新歌速递，数据来自接口 |
| 歌单广场 | `/playlist.html` | 分类筛选、歌单卡片、分页 |
| 歌单详情 | `/playlist-detail.html?id=歌单ID` | URL 传参、歌曲列表、播放全部、收藏 |
| 歌曲详情 | `/song-detail.html?id=歌曲ID` | 播放器、相关推荐、AI 乐评 |
| 歌手 | `/artist.html` | 歌手列表；`?id=` 时展示歌手详情与作品 |
| 搜索 | `/search.html?kw=关键词` | 单曲/歌单搜索、搜索历史 |
| 登录 | `/login.html` | 表单校验、登录态保存 |
| 注册 | `/register.html` | 用户名唯一性、密码加密 |
| 个人中心 | `/profile.html` | 资料、收藏、播放历史、账号设置 |
| 关于 | `/about.html` | 项目介绍与技术说明 |

辅助页：`/database.html` 用于数据库连接测试。

### 后台管理（5 个页面）

| 页面 | 地址 | 说明 |
| --- | --- | --- |
| 后台登录 | `/admin/login.html` | 管理员登录 |
| 仪表盘 | `/admin/index.html` | 统计卡片、原生 Canvas 折线图/柱状图 |
| 歌曲管理 | `/admin/songs.html` | 增删改查、搜索、分页 |
| 歌单管理 | `/admin/playlists.html` | 增删改查、搜索、分页 |
| 用户管理 | `/admin/users.html` | 搜索、分页、编辑、删除 |

## 三、目录结构

```text
.
├─ frontend/                 # 前端（express.static 托管）
│  ├─ css/guansiyi.css       # 全站共享样式
│  ├─ js/                    # 公共脚本与各页面脚本
│  ├─ images/                # 本地封面、头像、横幅、图标
│  ├─ fonts/                 # 本地 iconfont（guan_iconfont.ttf + iconfont.css）
│  ├─ audio/                 # 本地示例音频
│  ├─ admin/                 # 后台管理页面
│  └─ *.html                 # 12 个前台页面（含 discover.html 还原页）
├─ backend/                  # Node.js + Express（MVC）
│  ├─ config/                # 数据库连接池
│  ├─ controllers/           # 控制器
│  ├─ middleware/            # JWT 鉴权
│  ├─ routes/                # /api 路由
│  ├─ utils/                 # 统一响应
│  └─ .env                   # 数据库与 LLM 密钥（不入库，见 .env.example）
├─ 24001010318-关斯译.sql          # 数据库导出文件（8 张表 + 测试数据）
├─ 24001010318-关斯译-prompt.md    # 提示词记录（≥10 条：时间 / 全文 / 模型 / 产出）
├─ 24001010318-关斯译-interface.md # 接口文档（路径 / 方法 / 请求参数 / 响应示例）
├─ 24001010318-关斯译-database.md  # 数据库文档（建库建表 SQL + 每表测试数据，可重建）
├─ 24001010318-关斯译.docx / .pdf  # 项目报告
├─ 24001010318-关斯译.mp4          # 演示视频（1–3 分钟）
├─ guan_start_backend.bat    # 一键启动后台
├─ agents.md                 # 项目规则（命名约定 / 目录约定 / 代码风格）
└─ README.md
```

## 四、本地运行

1. 安装依赖（后端）：

```bash
cd backend
cnpm i
```

2. 配置 `backend/.env`（参考以下变量名，不要提交到 Git）：

```text
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=guan_music
JWT_SECRET=你的JWT密钥
LLM_API_KEY=你的大模型密钥
LLM_BASE_URL=https://api.siliconflow.cn/v1
LLM_MODEL=deepseek-ai/DeepSeek-V4-Flash
```

3. 重建数据库：按 `24001010318-关斯译-database.md` 中的 SQL 依次执行（已包含建库、8 张表与测试数据），或直接导入根目录的 `24001010318-关斯译.sql`。

> `DB_PORT` 请按你本机 MySQL 的实际端口填写（本项目为 3307，MySQL 默认是 3306）；`DB_USER` / `DB_PASSWORD` 同样改成你本机的账号密码。

4. 启动服务：

```bash
cd backend
npm start
```

也可直接双击根目录 `guan_start_backend.bat`。浏览器访问 <http://localhost:3318/>。

## 五、演示账号

| 角色 | 用户名 | 密码 | 入口 |
| --- | --- | --- | --- |
| 管理员 | admin | admin123 | 前台登录或 `/admin/login.html` |
| 普通用户 | guan_listener01 | 123456 | 前台登录 |

## 六、数据与接口

- 数据库：`guan_music`，8 张表（用户、歌手、专辑、歌曲、歌单、歌单歌曲、收藏、播放历史），每表不少于 8 条测试数据。
- 接口：统一前缀 `/api`，统一响应 `{ code, msg, data }`，共 35 个接口，详见 `24001010318-关斯译-interface.md`。
- 鉴权：JWT + bcrypt 密码哈希；后台接口需管理员角色，未授权返回 401/403。

## 七、LLM 能力

歌曲详情页提供「AI 生成乐评」：后端读取 `backend/.env` 中的 `LLM_API_KEY`，代理调用 SiliconFlow 的 `deepseek-ai/DeepSeek-V4-Flash`，前端不接触密钥。若接口超时或额度不足，页面会给出可读错误提示。

> 安全提示：请勿把 `.env`、`.private/` 提交到仓库；如密钥曾在其他位置暴露，请及时到平台轮换。

## 八、开发记录与提交物

| 提交物 | 仓库内文件 | 说明 |
| --- | --- | --- |
| 提示词记录 | `24001010318-关斯译-prompt.md` | 按时间追加：时间 / 提示词全文 / 模型名称 / 产出 |
| 接口文档 | `24001010318-关斯译-interface.md` | 路径 / 方法 / 请求参数示例 / 响应 JSON 示例 / 修改时间 |
| 数据库文档 | `24001010318-关斯译-database.md` | 建库建表与测试数据 SQL，仅凭该文件即可重建 |
| 数据库导出 | `24001010318-关斯译.sql` | 8 张表结构与测试数据 |
| 项目报告 | `24001010318-关斯译.docx` / `.pdf` | 含 Git 链接、参考截图与运行截图、AI 使用说明 |
| 演示视频 | `24001010318-关斯译.mp4` | 项目根目录，MP4、1–3 分钟，本人语音讲解 |
| 项目规则 | `agents.md` | 命名约定、目录约定、代码风格、记录约定 |
