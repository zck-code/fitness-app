# 健身记录 PWA 设计文档

- 日期：2026-12-17
- 状态：用户已批准方案（2026-12-17），待本文自审后进入实施计划
- 关联：原生 iOS App 设计（`2026-12-17-fitness-app-design.md`）、实施计划（`docs/superpowers/plans/2026-12-17-fitness-app-phase1.md`）

## 1. 背景与决策

原生 iOS App 已完成五页、14 次历史种子、崩溃修复（HEAD `cef0ef0`）。用户此前装机方案为 SideStore 免费签名（7 天自动续签）。用户认为 SideStore 流程太麻烦（原话：「太麻烦了，改为PWA版本吧」），决定改走 PWA：GitHub Pages 托管、Safari 添加到主屏幕、全天可用、不需续签。

用户确认技术栈为原生 TypeScript + Vite（零运行时框架）、功能范围为全量复刻现有原生功能。原生 Swift 项目保留不动，与 PWA 以数据模型和种子数据对齐。

已知取舍：PWA 数据存手机浏览器 IndexedDB，不上传服务器。必须从主屏幕图标启动才能获得独立持久存储；清除浏览器数据会丢失记录。导出备份不在本次范围（原生第三阶段 ZIP 导出同样未做）。

## 2. 用户性能要求（逐条落地）

| # | 要求 | 落地方式 |
|---|---|---|
| 1 | 针对 iPhone Safari 独立优化 | `viewport-fit=cover`、apple-mobile-web-app-capable、standalone 显示模式、apple-touch-icon |
| 2 | 动画优先 transform/opacity | 页面切换、弹窗、按钮按压、进度条只动 transform/opacity，不动布局属性 |
| 3 | 系统原生滚动 | 全部列表浏览器原生滚动，不自研模拟滚动 |
| 4 | 切换/弹窗/按钮流畅 | 弹窗 transform 开场、页面 opacity/translate 切换，帧内完成 |
| 5 | 分页/虚拟列表 | 食物搜索结果截断渲染（首批 60 条，滚动到底加载下一批）；训练历史每次加载 20 条分页 |
| 6 | Canvas/SVG 图表，避免重复渲染 | 进步曲线 Canvas 手绘（DPR 缩放），仅数据或范围变化时重绘 |
| 7 | 只刷新变化的组件 | 无框架直写 DOM：记一组只更新组标签与计时文本节点，不整页重渲染 |
| 8 | IndexedDB 不阻塞主线程 | 全异步 Promise API；热量/宏量在内存增量汇总，不全表扫描计算 |
| 9 | GPU 加速、兼容 ProMotion | transform 动画走合成层，避开模糊/大阴影逐帧动画；定时器用 1 秒间隔更新文本，不用 rAF 死循环 |
| 10 | 安全区域、底部导航、软键盘 | `env(safe-area-inset-*)` 适配；visualViewport 监听键盘高度写入 CSS 变量，键盘弹起时底部栏避让/隐藏 |
| 11 | 不为动画牺牲响应 | 动画时长 ≤300ms；键盘弹起时禁用非必要动画；输入确认先失焦再关页（沿用原生崩溃修复的教训：先收键盘再转场） |
| 12 | 真机测试 | GitHub Pages 部署后用户在真实 iPhone Air 上按验收清单实测（见第 9 节）；开发侧用模拟器 Safari/桌面浏览器验功能 |

验收标准：日常操作无明显卡顿/掉帧，训练记录与饮食录入响应迅速。

## 3. 技术架构

新增 `pwa/` 目录（与原生同仓库），原生代码不动。

```text
pwa/
  package.json / vite.config.ts / tsconfig.json
  index.html                 # viewport-fit、主题色、apple 图标引用
  public/
    manifest.webmanifest     # standalone、name「健身记录」、图标 192/512
    sw.js                    # Service Worker：缓存应用壳，资产 stale-while-revalidate
    icon-192.png / icon-512.png / apple-touch-icon.png
  src/
    main.ts                  # 入口、hash 路由、页面容器切换
    style.css                # 设计变量（暖炭+橙色，与原生 Theme 对齐）、safe-area、动画
    db.ts                    # IndexedDB 封装：连接、事务、种子幂等导入
    seed.ts                  # 生成的种子数据（179 食物、20 动作、4 食谱、14 次历史）
    model.ts                 # 类型定义与原生实体一一对应
    calc.ts                  # 营养计算、目标计算、训练量（与原生公式一致）
    history.ts               # 单动作进步数据聚合（与原生 exerciseHistory 对齐）
    charts.ts                # Canvas 曲线绘制（重量/次数）
    views/
      home.ts                # 首页：热量卡、训练卡、身体卡
      training.ts            # 新建训练选部位、快速记组、完成本动作、休息计时、计划编辑、动作库
      diet.ts                # 饮食：搜索食物、克数录入、食谱整餐添加、复制昨天
      body.ts                # 身体 10 项与编辑
      profile.ts             # 资料、营养目标、数据区
      exerciseHistory.ts     # 单动作进步曲线页（范围切换 1月/3月/半年/全部）
    components.ts            # 进度条、空状态、弹窗、计时文本等共享组件
  scripts/
    gen-seed.mjs             # 一次性转换：由原生种子文件生成 src/seed.ts，禁止手抄
```

### 3.1 路由与页面

Hash 路由（`#/home`、`#/training`、`#/diet`、`#/body`、`#/profile`，子页如 `#/history/:exerciseId`、`#/session/:id`）。切换只做容器显隐 + transform/opacity 短动画；当前页面组件保留在 DOM（display 切换），返回不丢滚动位置与未提交输入。

### 3.2 数据层（IndexedDB）

数据库名 `fitness-app`，版本 1。Stores 与原生实体一一对应，均以 UUID 字符串主键：

| Store | 原生实体 | 关键索引 |
|---|---|---|
| settings | UserSettings（单例行） | — |
| exercises | Exercise | name |
| plans / planDays / planExercises | WorkoutPlan / PlanDay / PlanExercise | planId、dayId + sortOrder |
| sessions | WorkoutSession | date、isFinished（boolean 索引不可靠，用 endedAt 是否为空判断时内存过滤） |
| entries | WorkoutExerciseEntry | sessionId + sortOrder |
| sets | WorkoutSet | entryId + setIndex |
| foods | Food | seedID、name、category |
| dietRecords / dietItems | DietRecord / DietItem | date+mealType、recordId |
| recipes / recipeItems | Recipe / RecipeItem | — |
| measurements | BodyMeasurement | metric + date |

子实体通过外键 ID + 数组顺序关联（与原生服务层维护 FK/数组的方式一致）。快照字段（动作名/肌群、食物四营养、水果状态等）原样存入条目，删/改主数据不影响历史。

所有读写为异步 Promise；列表页只取需要的字段范围（分页游标用 `getAll` 的 key range 或按索引分页，不一次性把全部历史读入内存做渲染）。种子导入以 settings.seedImportCompletedVersion / historyImportVersion 版本标记幂等（与原生一致，重复启动不重复导入）。

### 3.3 计算

`calc.ts` 与原生 NutritionMath/TargetCalculator 逐项一致：按克折算（×grams/100）、热量与宏量独立累计不以 4/4/9 覆盖、自动目标（蛋白×2、碳水×3.5、脂肪×0.8）、训练量=重量×次数（仅内部计算，界面不显示，与原生当前行为一致）、休息秒差（>6 小时不计）。汇总值在写入时增量维护到当日记录的内存视图，避免每次全量重算。

### 3.4 种子生成

`scripts/gen-seed.mjs` 从原生项目文件生成 `src/seed.ts`：

- 食物：直接转换 `FitnessApp/Resources/foods_seed.json`（179 条，含来源文本全字段）
- 动作 20 个、预置食谱 4 套、历史 14 次（11.26–12.16）：以 `FitnessCore/Sources/FitnessCore/SeedData.swift` 为准转换；其中模糊处折算与原生已定口径一致（11.26 测平举 6kg×3+4kg×2、11.28 锤式弯举 1 组 10kg×12 次、11.29 高位下拉末两组各 7 次），动作名映射与原生相同
- 生成后在测试中断言条数：食物 179、动作 20、食谱 4、历史场次 14

### 3.5 图表与计时

- 进步曲线：Canvas 手绘折线+点+面积填充，橙色（重量）/琥珀（次数）；Y 域自动留边距；横轴相邻日期过密时抽稀标签；仅范围切换或数据变化时重绘，resize 时按新尺寸重绘一次。
- 计时器（会话时长、动作计时、组间休息）：单一定时器每 1 秒 tick，只更新对应文本节点（textContent），不触发布局；页面隐藏（visibilitychange）时暂停 tick，回前台立即校正一次。

### 3.6 键盘与转场（沿用原生崩溃教训）

所有带输入的弹层：确认/取消前先让输入失焦（`input.blur()`）并等待约 250ms 再关闭弹层或切换页面；搜索框输入后点选条目同理。此条对应性能要求 #11，也是原生 iOS 27 sheet 转场崩溃（59a32e4）在 Web 端的对应防线。

## 4. 功能复刻范围（与原生 HEAD `cef0ef0` 对齐）

- 五底部页：首页（今日热量/三宏量进度、今日训练卡、身体最新值卡）、训练、饮食、身体数据、我的
- 训练：新建训练三选一自动命名（M月d日+部位+当日训练）、动作库增删改、快速记组（建议值=上次同组表现、次数衔接、重量±2.5kg、快捷次数 6/8/10/12/15）、练完一组立即记录、组间休息计时与实际休息落盘、完成本动作（锁定不可改、计时定格、末组后休息存盘）、训练计划/训练日/计划动作编辑、从计划开始（目标组数、次数范围、目标重量、休息秒）、历史详情可续练可删
- 饮食：179 食物搜索/分类/最近/收藏、自定义/编辑食物（含可信度与来源字段）、按克录入实时预览、早/午/晚/加餐汇总、4 预置食谱一键整餐添加（午餐A/晚餐A紫薯版、午餐B/晚餐B紫米版）、复制昨天、历史快照不变性
- 身体：10 项记录增删改、最新值与与上一条差值
- 我的：身高/年龄/训练目标、营养目标（按体重自动/手动、4/4/9 不一致只提示）、数据大小、进行中训练删除
- 单动作进步曲线：近1个月/近3个月/近半年（默认）/全部，重量曲线与最大次数曲线，记录列表可点进详情
- 不做：图表其余项（第二阶段全局报告）、ZIP 导出（第三阶段）、账号/服务器/订阅/AI/社交、RIR（任何形态）

## 5. 视觉与动效

沿用原生当前主题：暖炭背景 `#12100E`、卡片 `#1D1917`、橙 `#FF8A3D`、琥珀 `#FFC24D`、危险珊瑚 `#FF7A6B`、主字 `#F2F5F0`、次字暖灰；圆角 16–20px。SF Pro 不可用时回退系统字体栈。动效只允许 transform/opacity，时长 150–300ms，弹窗从底部 translateY+opacity 进场，按钮 :active 缩放 0.97。

## 6. 部署（GitHub Pages）

```bash
cd pwa && npm install && npm run build   # 产物 dist/
```

产物发布到 GitHub Pages：构建输出 `pwa/dist/` 推送到仓库 `gh-pages` 分支根目录，Pages 来源选该分支；提供 `npm run publish:pages` 脚本完成构建并推送 dist 到 gh-pages 分支。Vite 的 `base` 设为该 Pages 路径（相对路径 `'./'` 兼容子路径部署）。手机 Safari 打开地址 → 分享菜单 → 添加到主屏幕 → 从图标全屏独立打开。Service Worker 缓存应用壳，断网可打开；版本更新靠 Service Worker 的 stale-while-revalidate 在下次打开时生效。

仓库与分支：PWA 代码在同一仓库 `pwa/` 下。HTTPS 为硬前提（Service Worker 与持久存储均要求安全上下文，局域网裸 IP 不行），GitHub Pages 免费满足。

## 7. 测试与验证

- 单元测试（Node 环境）：calc 公式样本（鸡胸肉 250g→295kcal/P61.5、花生油 10g→89.9/F9.98、autoTargets 70kg→140/245/56）、种子条数断言、历史聚合范围过滤、休息秒差（>6 小时为 null）、命名函数 defaultTitle 用例——与原生 18 个 XCTest 的关键样本对齐，防端口漂移。
- 构建验证：`npm run build` 成功，产物含 manifest 与 sw.js。
- 浏览器验证（开发侧）：桌面 Chrome + iOS 模拟器 Safari 打开构建产物，五页可达，录入一条训练与一餐后刷新页面数据仍在（证明 IndexedDB 持久化与种子幂等）。
- 真机验收（第 12 条，用户在 iPhone Air 上执行）：滚动流畅度、键盘弹起/收起时底部栏与输入框布局、图表滑动与范围切换、页面切换与弹窗动画、记组/录饮食响应速度、添加到主屏幕后离线重启数据仍在。

## 8. 风险与说明

- iOS 对未添加到主屏幕的 PWA 存储可能在闲置后被清除；添加到主屏幕后为独立持久存储，须在验收中实测。
- IndexedDB 配额一般远超本应用数据量级（万条记录量级），无风险。
- Safari 对 `100vh` 的历史问题用 `dvh` 单位 + visualViewport 变量规避（要求 #10）。
- 无推送、无后台刷新（PWA 限制），训练中计时在切后台时靠时间戳校正，回前台数值正确。

## 9. 真机验收清单（对应性能要求 #12）

1. 主屏幕图标打开为全屏 App 形态，无 Safari 地址栏
2. 五页切换、弹窗开合无明显掉帧
3. 食物搜索输入、点选、克数录入全程键盘布局正常，关页不跳闪
4. 快速记组：建议值带出、点记录即时反馈、组间休息与动作计时走字正常
5. 完成本动作后锁定生效；进步曲线横滑/切换范围流畅，Canvas 文字不糊
6. 断网重启 App，已录数据仍在
7. 长时间使用（连续记 3 次训练）无明显发热卡顿
