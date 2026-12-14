# 本地验收和发布说明

[GitHub Pages 预览站](https://moritashin.github.io/bar/) 使用 [moritashin/bar](https://github.com/moritashin/bar) 的 main 分支。发布来源已设置为 GitHub Actions。

## 三种运行方式

| 用途 | 命令 | 预期结果 |
| --- | --- | --- |
| 开发 | `npm run dev` | 本地可热更新，包含待试调配方 |
| 模拟 Pages | `npm run build:preview && npm run preview:bar` | 访问 [本机首页](http://127.0.0.1:4173/bar/) 或 [螺丝起子](http://127.0.0.1:4173/bar/#/recipe/screwdriver)，草稿标注预览 |
| 正式构建 | `npm run build` | 生成 dist，只展示已试调做法；所有配方待试调时显示等候页 |

预览目录为 `.superpowers/preview/bar/`，与正式构建隔离。服务仅监听本机回环地址，在终端按 Ctrl+C 停止。收藏按浏览器和来源隔离；更换端口、浏览器或域名不会同步。复制本地链接仅用于本机测试。

## 每次修改后

1. 运行 `npm test` 检查配方数据、份量、推荐和材料匹配。日常跳过真实试调门槛。
2. 运行 `npm run e2e` 检查开发环境。运行 `npm run build:preview && npm run e2e:bar` 另测项目子路径。测试服务分别占用 5183 和 4183，结束后关闭。截图在 test-results 下。
3. 打开浏览器手测。搜索乌龙，选无酒精，检查白桃气泡冷泡茶。只选伏特加，核对螺丝起子缺橙汁，再补橙汁确认齐料。切换难度，打开详情调整杯数、核对出处、复制地址，在新标签刷新详情并返回。
4. 核查[试调记录](tasting.md)，执行 `MORI_RELEASE=1 npm test`。正式检查会列出未验证的做法。禁止以批量改标记的方式绕过实际试调。

## 以后正式发布时

工作流配置见 [pages.yml](../.github/workflows/pages.yml)。仅 main 可部署。默认发布带试调提示的预览版。完成全部试调并更新记录后，在仓库 Actions 变量中将 `MORI_RELEASE` 设为 `1`，再从 main 运行工作流。此时正式检查会拦截任何未完成试调的做法。两种模式都在单元测试、构建和子路径浏览器测试通过后才上传 `.superpowers/preview/bar` 下的站点文件。

正式发布之前应移出未通过的配方原始数据和无关图片。隐藏菜单项不保证 JSON 在构建产物中不可见。用实际发布输出地址复查子路径、页面刷新、分享和图片加载，分别在 iPhone Safari 和 Android 浏览器检查滚动、输入法、收藏与剪贴板。记录提交、工作流链接、站点地址及实机结果。回退应使用通过验证的历史提交重新部署。

## 2026-12-14 最初 12 杯版本的历史验收记录

- 完成锁文件干净安装、类型检查、正式构建和独立预览构建。
- 日常单元测试通过 22 项，正式门槛单独执行。开发环境 Chromium 19 项通过。静态 `/bar/` 预览同样 19 项连跑两轮，38 次均通过。
- 测试覆盖 320、360、390、768 和 1440 px 宽度的首页、材料页、详情页与图片加载，以及跨日、同一浏览器的双标签页先后收藏、缺料、分享与异常存储。两个标签页精确同时写入时，localStorage 不能保证原子更新。
- [手机首页](../design/preview/home.png) · [材料选择](../design/preview/pantry.png) · [白桃乌龙](../design/preview/recipe.png) · [桌面首页](../design/preview/desktop.png)
- 单独执行正式检查时，16 种未试调做法触发拦截。正式构建的等候页、预览参数隔离和未试调详情链接均已在本地验证。未进行实物试调、真机验收、Git 推送或 Pages 部署。
