# 空梦 · KONGMENG — 个人作品集

Muse 交付 Astro / React v0.3 源码，Gemini 提供真图接入与动效建议，Dot 核实公开项目、制作素材并完成集成。静态站不请求第三方 API，不需要任何账号密钥。数据仅含五个公开仓库，未核实经历不发布。

## 本地开发

Node.js 24 + npm；运行：

```sh
npm ci --ignore-scripts
npm run check
npm run dev
npm run build
npm run test:dist
npm run preview
```

更新项目：编辑 `src/data/projects.json`，素材放入 `public/images/` 并检查授权。项目图分为真实应用截图和原创技术示意图；示意图不是实测结果。

## GitHub Pages

目标公开用户站点仓库：`kongmeng111/kongmeng111.github.io`。
仓库的 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。
合并 main 后 CI 和 Pages 工作流独立执行；发布工作流会重新校验数据和构建。
站点预设域名：https://kongmeng111.github.io 。未确认成功的部署不应视为已上线。

依赖：集成版升级 Astro 7.5.4 / React 集成 7.1.11，锁定已验证的依赖版本并修补构建期 SVG/CSS 处理依赖；避免把不受信任的图片/CSS用作构建输入。

## v0.4 · 3D 数字工作室

首页以可旋转浏览的 3D 房间为入口。点击现有展品可阅读项目详情，普通作品列表仍保留；未填写的陈列位置不是未公开的项目或经历。房间仅是设计场景，不是个人真实住处的复刻。

- 项目内容：`src/data/projects.json`，只加入已核实、允许公开的信息和本地公开素材。
- 房间展品布局：`src/components/SpatialHero.astro` 及其场景源文件。
- 展品详情：`src/components/RoomInventory.astro`，与房间按项目 ID 对应。
- 无 WebGL、无 JavaScript 或使用减少动效的访问者仍可查看项目资料。

## v0.5 · 第一人称漫游

默认进入室内第一人称视角，而不是只能在外部旋转。聚焦场景后用 WASD 移动，鼠标拖动或主动锁定鼠标转视角；E 查看附近展品；M 在第一人称和原版俯视地图之间切换；Home 回到入口。触屏使用屏幕按键和拖动视角。键盘/触屏均可以通过常规作品列表绕过 3D 场景。
