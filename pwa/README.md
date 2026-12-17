# 健身记录 PWA（iPhone / Safari）

- 网站只负责提供 App 程序。
- 训练记录保存在你的 iPhone。
- 饮食数据保存在你的 iPhone。
- 不需要把个人健身数据上传到服务器。
- 没有网络时，完成首次加载和缓存后，也可以离线使用。

本项目是原生 iOS App 仓库内的网页版本。GitHub Pages 只托管构建后的静态程序文件；训练、饮食、身体数据只保存在当前 iPhone 浏览器使用的 IndexedDB 中，页面代码不会把个人数据发送到服务器。

## 功能范围

- 五个底部页面：首页、训练、饮食、身体、我的
- 训练：动作库、训练计划、快速记组、组间休息计时、完成本动作锁定、单动作进步曲线
- 饮食：179 种内置食物、四餐记录、食谱、复制昨天、目标热量与三大营养素
- 身体：体重、围度与体脂率 10 项记录
- 首次打开自动导入内置种子：179 种食物、20 个预置动作、4 套预置食谱、14 次历史训练
- 页面与数据完全本地运行；清除浏览器数据会删除本地记录，发布新版网站不会改动已保存的数据

## 本地开发

要求 Node.js 20 或更新版本（开发环境已验证 Node 26）。

```bash
cd pwa
npm install
npm run dev
```

开发服务器默认输出地址后，在电脑浏览器打开即可测试。真实 iPhone 验收建议使用正式 HTTPS 发布地址；局域网地址只能用于临时预览，Service Worker 与添加到主屏幕等 PWA 行为需要 HTTPS。

常用命令：

```bash
npm test          # 单元测试（数据口径、计算、种子、IndexedDB、历史点计算）
npm run build     # TypeScript 检查并构建 dist/
npm run preview   # 预览生产构建（默认端口 4173）
```

## 发布到 GitHub Pages

先在 GitHub 创建一个仓库，并为当前仓库添加 `origin` remote：

```bash
gh repo create fitness-app --public --source=. --remote=origin
# 或手动添加：
git remote add origin git@github.com:<你的用户名>/fitness-app.git
```

然后执行：

```bash
cd pwa
npm run publish:pages
```

脚本会构建 `dist/`，将构建结果推送到 `gh-pages` 分支。随后在 GitHub 仓库的 **Settings → Pages** 中把 Source 选择为 `gh-pages` 分支。注意：发布流程只推送程序文件，不包含 iPhone 浏览器里的任何个人数据。

## 安装到 iPhone

1. 在 iPhone 的 Safari 中打开 GitHub Pages 地址。
2. 等待页面完整加载一次。
3. 点底部分享按钮，选择 **添加到主屏幕**。
4. 从主屏幕打开「健身记录」；它会以全屏独立窗口启动并使用本地缓存，之后无需联网即可继续打开。

如果 Safari 提示网络错误或页面样式未缓存，先联网重新打开一次，等待加载完成后再离线使用。

## 真机验收清单（第 12 条性能要求）

请在真实 iPhone Safari 中逐项确认，并记录卡顿、掉帧或输入异常：

- [ ] 首次从 Safari 打开并添加到主屏幕后，离线打开正常
- [ ] 五个底部页面切换流畅，无明显白屏或卡住
- [ ] 训练页滚动时无明显掉帧，历史列表加载与分页正常
- [ ] 快速记组：输入重量/次数、点击记录、删组、完成本动作均响应迅速
- [ ] 组间休息计时每秒更新，不导致页面跳动或滚动卡顿
- [ ] 饮食页搜索食物：输入后点选食物不卡死，能进入克数输入
- [ ] 录入一餐后，餐小计与全天合计即时更新；刷新后数据仍在
- [ ] 软键盘弹出时输入框不被遮挡，底部导航不漂移
- [ ] 单动作进步曲线可打开，近 1 个月/近 3 个月/近半年/全部切换正常，曲线可看清
- [ ] 飞行模式下打开主屏幕图标，核心页面与已有数据仍可使用

验收时如果出现具体卡顿位置，请记录是在哪个页面、哪个操作（滚动、输入、弹窗、图表）以及是否可复现，再反馈处理。

## 数据与隐私说明

- 数据存储：浏览器 IndexedDB，数据库名为 `fitness-app`，仅保存在当前设备与当前浏览器环境中。
- 网络访问：正式站点只加载 HTML、CSS、JavaScript、manifest 与图标等程序资源；不会上传训练或饮食记录。
- 种子数据：内置食物、动作、食谱与 14 次历史训练在首次启动时幂等导入，重复打开不会重复添加。
- 数据丢失风险：清除 Safari 网站数据、卸载后重装或更换浏览器，会删除该浏览器环境中的本地记录。
- 与原生 App 的关系：原生 iOS 项目仍保留在本仓库中，两套程序的数据互不自动同步。

## 项目结构

```text
pwa/
  index.html
  public/                 manifest、Service Worker、图标
  scripts/
    gen-seed.mjs          从原生种子生成网页种子
    publish-pages.mjs     构建并推送 dist 到 gh-pages
  src/
    main.ts               路由与页面容器
    db.ts                 IndexedDB 与本地服务层
    calc.ts               营养与训练计算口径
    history.ts            单动作历史点计算
    charts.ts             Canvas 图表
    views/                五页及训练、饮食、曲线页面
    style.css             Safari/PWA 样式与安全区、键盘避让
```
