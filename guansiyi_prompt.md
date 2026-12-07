<!--
  姓名：关斯译 | 学号：24001010318 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->
# 关斯译 · AI 开发提示词记录

## 2026-11-30 14:22:38 | DeepSeek-V4.1-Flash

```text
二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名、学号、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。 
学号24001010318姓名关斯译
```

## 2026-11-30 14:31:50 | DeepSeek-V4.1-Flash

```text
创建运行后台的bat文件，在根目录下。
```

## 2026-11-30 14:38:14 | DeepSeek-V4.1-Flash

```text
四）测试数据库链接（mysql数据库）。
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。
```

## 2026-11-30 14:56:58 | DeepSeek-V4.1-Flash

```text
那你把这个数据库创建了吧
```

## 2026-12-03 16:29:16 | DeepSeek-V4.1-Flash

```text
/spec `c:\Users\123\Desktop\24001010318关斯译\高级网页设计I 三级项目实验指导书.docx`完成项目的规划，生成规划文档，暂不实际开发项目，我的项目名称是网易云音乐的模仿与制作，根据评分标准规划项目开发文档 `c:\Users\123\Desktop\24001010318关斯译\frontend\开发信息.txt`
```

产出：`.trae/specs/plan-netease-music-site/spec.md`、`tasks.md`、`checklist.md`（项目范围、页面、数据表、接口、评分映射与里程碑规划）。

## 2026-12-03 16:29:17 | DeepSeek-V4.1-Flash

```text
根据之前的计划完成项目，有什么问题可以问我
```

补充确认：直接使用现有 SiliconFlow Key；封面图自行上网搜索放入 frontend/images，不得 AI 生成；按规划全量实现。

## 2026-12-03 16:29:18 | DeepSeek-V4.1-Flash

```text
任务拆分（前台内容页）：实现歌单广场、歌单详情、歌曲详情、歌手、搜索五个页面与对应 JS，复用 guansiyi.css 与 guan_common.js，接入 /api/playlists、/api/playlists/:id、/api/songs/:id、/api/artists、/api/albums 等接口，包含分类筛选、分页、收藏、AI 乐评入口与搜索历史。
```

产出：`playlist.html`、`playlist-detail.html`、`song-detail.html`、`artist.html`、`search.html` 及对应 JS。

## 2026-12-03 16:29:19 | DeepSeek-V4.1-Flash

```text
任务拆分（账号与个人中心）：实现登录、注册、个人中心、关于、数据库测试页；登录注册接入 /api/user/login 与 /api/user/register，个人中心接入资料、收藏、播放历史接口，数据库测试页调用 /api/database/test。
```

产出：`login.html`、`register.html`、`profile.html`、`about.html`、`database.html` 及对应 JS。

## 2026-12-03 16:29:20 | DeepSeek-V4.1-Flash

```text
任务拆分（后台管理）：实现后台登录、仪表盘、歌曲管理、歌单管理、用户管理五个页面；接入 /api/admin/* 接口，使用原生 Canvas 绘制折线图与柱状图，支持搜索、分页与弹窗增删改查。
```

产出：`frontend/admin/` 下 5 个页面、`guan_admin_common.js` 及 5 个后台 JS。

## 2026-12-03 16:29:21 | DeepSeek-V4.1-Flash

```text
任务拆分（共享样式与首页）：建立全站共享样式 guansiyi.css 与公共脚本 guan_common.js（导航、页脚、播放器、请求封装、分页），实现网易云风格首页，包含轮播、推荐歌单、新歌榜与热门歌手。
```

产出：`frontend/css/guansiyi.css`、`frontend/js/guan_common.js`、`frontend/index.html`、`frontend/js/guan_index.js`。

## 2026-12-07 14:36:25 | DeepSeek-V4.1-Flash

```text
大作业其实就是三级项目，你看看第一个word和第二个word里面的内容代码都符合了吗，尤其是得分点都做到了吗，图片是老师在群里发的，我也不知道是啥你看看有用吗，做完了告诉我
```

产出：对照指导书 20 项评分标准完成自查；补充本地 `frontend/fonts/guan_iconfont.ttf` 与 `iconfont.css` 并在侧栏快捷入口、页脚使用；补齐 `index.html` 静态入口链接；导出 `24001010318-guansiyi.sql`；同步更新 README 目录说明。
