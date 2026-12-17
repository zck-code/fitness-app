# 健身记录 PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把现有原生 iOS 健身 App 全量复刻为 PWA（原生 TypeScript+Vite），部署 GitHub Pages，iPhone Safari 添加主屏幕全天可用，满足用户 12 条性能要求。

**Architecture:** 零运行时框架：hash 路由五页 + 子页，IndexedDB 异步存储（与原生 SwiftData 实体一一对应、快照语义不变），Canvas 手绘进步曲线，Service Worker 离线缓存。种子数据由现有原生文件转换生成（179 食物 JSON 直转、20 动作/4 食谱/14 历史以 SeedData.swift 为准，不手抄发明）。所有动画 transform/opacity；带输入弹层先 blur 再关页（原生崩溃修复 59a32e4 在 Web 端的对应防线）。

**Tech Stack:** TypeScript、Vite、IndexedDB（手写 Promise 封装，零运行时依赖）、Canvas 2D、Vitest + fake-indexeddb（仅开发测试）。

**Spec:** `docs/superpowers/specs/2026-12-17-fitness-pwa-design.md`

## Global Constraints

- 简体中文界面；无账号/服务器/订阅/AI/社交；无 RIR 任何字段或文案。
- 运行时零依赖：package.json 的 `dependencies` 必须为空；devDependencies 仅 vite/typescript/vitest/fake-indexeddb。
- 动画只允许 `transform` 与 `opacity`；时长 ≤300ms；禁止宽度/高度/Top/Left 逐帧动画、禁止大面积模糊动画。
- 系统原生滚动；禁止自研滚动容器模拟（overflow 全用默认）。
- IndexedDB 全部异步；列表渲染：食物搜索结果首批 60 条再增量加载，训练历史每页 20 条。
- 图表 Canvas 手绘，DPR 缩放，仅数据/范围/resize 变化时重绘；计时器单 interval 1 秒只改文本节点。
- 数据更新只刷新变化的组件：视图按模块更新自身 DOM，不整页重渲染。
- 软键盘：visualViewport 监听写 CSS 变量 `--kb`；底部导航键盘弹起时避让；所有「保存/取消/点选条目」关页动作先 blur 输入框并等待 ~250ms。
- 安全区域：`padding: env(safe-area-inset-bottom)` 等适配；高度用 `dvh` + visualViewport 变量，不用裸 `100vh` 做关键布局。
- 快照不变性：条目存食物/动作快照字段，改主数据不影响历史（与原生一致）。
- 计算口径与原生逐项一致：×grams/100 折算、热量宏量独立累计、自动目标体重×2/×3.5/×0.8、4/4/9 不一致只提示、>6 小时休息不计、训练量仅内部计算不显示。
- 种子条数断言：食物 179、预置动作 20、预置食谱 4、历史训练 14 场。

---

### Task 1: Vite 脚手架与 PWA 外壳

**Files:**
- Create: `pwa/package.json`
- Create: `pwa/vite.config.ts`
- Create: `pwa/tsconfig.json`
- Create: `pwa/index.html`
- Create: `pwa/public/manifest.webmanifest`
- Create: `pwa/public/sw.js`
- Create: `pwa/scripts/make-icons.py`
- Create: `pwa/src/main.ts`（临时最小入口，后续任务替换）

**Interfaces:**
- Produces: `npm run dev|build|preview` 可用；`index.html` 含 viewport-fit、theme-color #12100E、manifest 与 apple-touch-icon 引用；SW 在页面加载时注册（main.ts 注册 `/sw.js`，开发环境跳过判断由 Vite 的 import.meta.env.PROD 控制）。

- [ ] **Step 1: 写 package.json 与配置**

```json
{
  "name": "fitness-pwa",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "publish:pages": "node scripts/publish-pages.mjs"
  },
  "devDependencies": {
    "fake-indexeddb": "^6.0.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "vitest": "^3.0.0"
  }
}
```

`vite.config.ts`：`base: './'`，server.port 5173（供局域网真机调试预览用，正式部署走 HTTPS Pages）。

`index.html` 关键行（其余为标准结构）：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#12100E" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<link rel="manifest" href="manifest.webmanifest" />
<link rel="apple-touch-icon" href="apple-touch-icon.png" />
<title>健身记录</title>
```

manifest：`name/short_name: 健身记录`、`display: standalone`、`background_color/theme_color: #12100E`、`start_url: ./`、icons 192/512（purpose any maskable）。

`sw.js`：install 时 cache.addAll 页面与静态资源清单（`['./','./index.html','./manifest.webmanifest']` 及构建产物由脚本在发布时无法动态得知，故 SW 用 runtime cache：fetch handler 对同源 GET 先返回缓存再网络更新（stale-while-revalidate），activate 时清理旧版本缓存（版本号常量 `CACHE_VERSION` 发布时手动 +1）。

- [ ] **Step 2: 生成图标 PNG**

`scripts/make-icons.py` 用 Pillow 画：橙色（#FF8A3D）圆角方底 + 白色哑铃几何形（杠杆矩形 + 两侧圆盘），输出 `public/icon-192.png`、`icon-512.png`、`apple-touch-icon.png`(180)。运行并确认三文件存在且尺寸正确（`python3 -c "from PIL import Image;..."` 或 `file` 命令）。

- [ ] **Step 3: 最小 main.ts 并验证构建**

main.ts 临时内容：挂载一个说明节点 + 注册 SW（`if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js')`）。运行 `cd pwa && npm install && npm run build`，Expected：BUILD 成功，`dist/` 含 index.html、manifest、sw.js、三图标。

- [ ] **Step 4: Commit**

```bash
git add pwa/package.json pwa/vite.config.ts pwa/tsconfig.json pwa/index.html pwa/public pwa/scripts/make-icons.py pwa/src/main.ts
git commit -m "feat(pwa): Vite 脚手架与 PWA 外壳（manifest/SW/图标）"
```

---

### Task 2: 计算与类型层（TDD）

**Files:**
- Create: `pwa/src/model.ts`
- Create: `pwa/src/calc.ts`
- Test: `pwa/src/calc.test.ts`

**Interfaces:**
- Produces (`model.ts`，字段与原生实体同名同义，ID 为 string，时间为 epoch ms 的 number | null):
  `Exercise, WorkoutPlan, PlanDay, PlanExercise, WorkoutSession, WorkoutExerciseEntry, WorkoutSet, Food, DietRecord, DietItem, Recipe, RecipeItem, BodyMeasurement, UserSettings` 及枚举常量 `MUSCLE_GROUPS, MEAL_TYPES, BODY_METRICS`（label/unit 与原生 Enums.swift 一致）。
- Produces (`calc.ts`):
  - `nutritionTotals(per100: {calories,protein,fat,carbs}, grams): Nutrition`
  - `addNutrition(a, b): Nutrition`、`ZERO_NUTRITION`
  - `theoreticalCalories(p, c, f): number`（4/4/9）
  - `isInconsistent(target: Nutrition): boolean`（相对差 >15% 且目标热量 >0，任一宏量目标 >0 时比较）
  - `autoTargets(weightKg): {protein, carbs, fat}`（×2 / ×3.5 / ×0.8）
  - `restSeconds(fromMs: number|null, toMs: number): number|null`（差值秒；from 为空或差值 ≤0 为 null；**不含** 6 小时上限，上限在调用处按原生口径判断）
  - `defaultTitle(bodyPart: string, date: Date): string` → `M月d日{bodyPart}当日训练`
  - `fmt(n: number): string`（整数去小数、去尾零，与原生 fmt 一致）、`formatClock(totalSeconds): string`（mm:ss 或 h:mm:ss）

- [ ] **Step 1: 写失败测试** `calc.test.ts`（用例与原生 XCTest 样本对齐）

```ts
import { describe, it, expect } from 'vitest';
import { nutritionTotals, autoTargets, restSeconds, defaultTitle, isInconsistent } from './calc';

describe('calc', () => {
  it('鸡胸肉 250g 折算', () => {
    const t = nutritionTotals({ calories: 118, protein: 24.6, fat: 1.9, carbs: 0 }, 250);
    expect(t.calories).toBeCloseTo(295);
    expect(t.protein).toBeCloseTo(61.5);
  });
  it('花生油 10g 折算脂肪', () => {
    const t = nutritionTotals({ calories: 899, protein: 0, fat: 99.8, carbs: 0 }, 10);
    expect(t.calories).toBeCloseTo(89.9);
    expect(t.fat).toBeCloseTo(9.98);
  });
  it('autoTargets 70kg', () => {
    expect(autoTargets(70)).toEqual({ protein: 140, carbs: 245, fat: 56 });
  });
  it('restSeconds 与 6 小时外口径由调用处过滤', () => {
    expect(restSeconds(1000, 96000)).toBe(95);
    expect(restSeconds(null, 96000)).toBeNull();
    expect(restSeconds(96000, 96000)).toBeNull();
  });
  it('defaultTitle', () => {
    expect(defaultTitle('胸部+二头', new Date(2026, 11, 17, 18))).toBe('12月17日胸部+二头当日训练');
    expect(defaultTitle('肩部', new Date(2026, 11, 17, 18))).toBe('12月17日肩部当日训练');
  });
  it('4/4/9 不一致判定', () => {
    expect(isInconsistent({ calories: 2200, protein: 140, carbs: 245, fat: 56 })).toBe(true);
  });
});
```

（`isInconsistent` 样本核对：4/4/9 理论 = 140×4+245×4+56×9 = 2044，与 2200 相对差约 7.6% → 应为 false；实现时把此期望改为 `false`，并另加一组差 >15% 的为 `true`，以原生实现为准。）

- [ ] **Step 2: 运行测试确认失败** Run: `cd pwa && npx vitest run src/calc.test.ts` Expected: FAIL（模块不存在）。

- [ ] **Step 3: 写 `model.ts` 与 `calc.ts`** 字段定义照抄原生 Models.swift/Enums.swift 的语义（执行者对照 `FitnessCore/Sources/FitnessCore/Models.swift` 与 `Enums.swift` 逐字段转写，含快照字段、targetRestSeconds、startedAt/isCompleted/completedAt/restSecondsAfter、recordedAt/restSecondsBefore、foods 的四营养与来源字段、settings 的版本标记字段）。calc 按 Interfaces 实现，口径对照 `NutritionMath.swift`。

- [ ] **Step 4: 运行测试确认通过** Run: `cd pwa && npx vitest run` Expected: 全部 PASS。

- [ ] **Step 5: Commit**

```bash
git add pwa/src/model.ts pwa/src/calc.ts pwa/src/calc.test.ts
git commit -m "feat(pwa): 数据模型与计算层（与原生口径一致，单元测试覆盖）"
```

---

### Task 3: 种子转换脚本与生成数据

**Files:**
- Create: `pwa/scripts/gen-seed.mjs`
- Create: `pwa/src/seed.ts`（脚本生成物，入库）
- Test: `pwa/src/seed.test.ts`

**Interfaces:**
- Produces (`seed.ts`): `SEED_FOODS: FoodSeed[]`（179 条，字段：seedID/name/category/caloriesPer100g/proteinPer100g/fatPer100g/carbsPer100g/measureState/credibility/sourceNote/referenceSource/sourceURL/macroStatus/macroNote）、`SEED_EXERCISES`（20：name/primaryMuscle/secondaryMuscles/equipment）、`SEED_RECIPES`（4 套：name/suggestedMealType/notes/items{name,grams}[]，条目以食物名引用）、`SEED_HISTORY`（14 场：{month, day, exercises: [{name, sets: [weightKg, reps][]}]}）。

- [ ] **Step 1: 写生成脚本**

`gen-seed.mjs` 逻辑：
1. 读 `../FitnessApp/Resources/foods_seed.json`（相对仓库根解析），原样映射字段输出 SEED_FOODS（key 已是英文，营养值已为数字）。
2. SEED_EXERCISES / SEED_RECIPES / SEED_HISTORY 三组常量直接誊写自 `FitnessCore/Sources/FitnessCore/SeedData.swift` 的 `PresetExercise`、`PresetRecipe`、`presetHistorySessions` 数据（含映射后标准动作名与折算口径，全量逐组，不得增删改组）。脚本内常量区加注释标明来源文件与提交 `cef0ef0`。
3. 输出 `src/seed.ts`（`export const ...` + 显式类型标注），并打印四组条数。

- [ ] **Step 2: 运行脚本生成**

Run: `cd pwa && node scripts/gen-seed.mjs` Expected: 打印 `foods=179 exercises=20 recipes=4 history=14`。

- [ ] **Step 3: 写条数与样本测试** `seed.test.ts`：断言四组条数；花生油 fat=99.8；鸡胸肉 protein=24.6 calories=118；历史场数 14、首场 {month:11, day:26} 含「器械肩推」组序列 [[30,12],[30,12],[30,12],[25,10],[25,10]]（以 SeedData.swift 的 11.26 器械肩推数据核对后写入测试）；末场 12.16「上斜卧推」重量序列 [42.5,45,45,50,50,50,50]。

- [ ] **Step 4: 运行测试** Run: `npx vitest run src/seed.test.ts` Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add pwa/scripts/gen-seed.mjs pwa/src/seed.ts pwa/src/seed.test.ts
git commit -m "feat(pwa): 种子转换脚本（179 食物/20 动作/4 食谱/14 历史）"
```

---

### Task 4: IndexedDB 数据层与种子导入（TDD）

**Files:**
- Create: `pwa/src/db.ts`
- Test: `pwa/src/db.test.ts`（fake-indexeddb 环境）

**Interfaces:**
- Produces (`db.ts`):
  - `openDB(): Promise<IDBDatabase>`（库名 `fitness-app` v1，建 stores 与索引：见设计文档 §3.2 表；外键类索引由建库时一并创建：entries.sessionId、sets.entryId、dietItems.recordId、planDays.planId、planExercises.dayId、foods.seedID/name/category、measurements.metric+date、dietRecords.date）
  - 通用存取：`put(store, value)`、`get(store, id)`、`remove(store, id)`、`all(store)`、`byIndex(store, indexName, key)`、`byIndexRange(store, indexName, range, limit?)`（游标分页用）
  - `currentSettings(): Promise<UserSettings>`（无则建默认行并返回，与原生单例行语义一致）
  - `importSeedIfNeeded(): Promise<{foods: number, historySessions: number}>`（幂等：settings.seedImportCompletedVersion>=1 且 historyImportVersion>=1 时返回 {0,0} 不重复写入；否则按原生 SeedImporter 逻辑导入预置动作/食物/食谱与 14 场历史，历史时间戳规则：对应日期 18:00 开始、标题「M月d日训练」、sourcePlanNameSnapshot「历史记录导入」、组间隔 3 分钟且同动作续组 restSecondsBefore=180，全部写回后置版本标记）
  - 服务函数（与原生 Services.swift 对应，签名以纯对象参数为准）：
    - `addDietItem({food, grams, dateDayMs, mealType}): Promise<DietItem>`（快照现值）
    - `addRecipeToDiet(recipe, dateDayMs, mealType)`
    - `copyMeal(fromDayMs, toDayMs, mealType): Promise<number>`（返回条数）
    - `dayDietTotals(dateDayMs): Promise<Nutrition>`、`mealDietTotals(recordId)`
    - `startBlankSession(title, nowMs)`、`addExerciseToSession(sessionId, exercise, nowMs)`（startedAt=nowMs）
    - `startFromPlanDay(dayId, planSnapshotName, nowMs)`（条目 startedAt 不设；targetRestSeconds 带入）
    - `logSet(entryId, weightKg, reps, nowMs)`（restSecondsBefore 由上一组 recordedAt 计算，>6 小时为 null；返回新组）
    - `completeExercise(entryId, nowMs)`（isCompleted/completedAt/restSecondsAfter 定格，重复调用不覆盖；>6 小时 restSecondsAfter=null）
    - `lastPerformanceSets(exerciseId, exerciseName): Promise<WorkoutSet[]>`（已完成训练中最近一场同动作的组）
    - `finishSession(sessionId, nowMs)`（endedAt/durationSeconds；先清未填组——Web 端组只在记录时创建，未填组场景仅存历史导入，逻辑照原生保留）
    - `exerciseHistory(exerciseId, exerciseName, sinceMs): Promise<HistoryPoint[]>`（见 Task 9 接口；实现放 `history.ts`，db 只提供数据读取）

- [ ] **Step 1: 写失败测试** `db.test.ts`：

```ts
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { importSeedIfNeeded, all, currentSettings } from './db';

describe('db seed', () => {
  it('首次导入条数与幂等', async () => {
    // 每个用例前清库：删除 fitness-app 数据库需要单独处理，fake-indexeddb 下用唯一库实例则改用导出测试钩子 resetDBForTest()
    const first = await importSeedIfNeeded();
    expect(first.foods).toBe(179);
    expect(first.historySessions).toBe(14);
    const second = await importSeedIfNeeded();
    expect(second).toEqual({ foods: 0, historySessions: 0 });
    expect((await all('foods')).length).toBe(179);
    expect((await all('exercises')).length).toBe(20);
    expect((await all('sessions')).length).toBe(14);
    const s = await currentSettings();
    expect(s.calorieTargetKcal).toBe(2200);
  });
});
```

库重置：db.ts 导出 `__resetForTest()` 删除并重开数据库（仅测试使用，生产代码不得调用——以函数名与注释隔离）。

- [ ] **Step 2: 运行测试确认失败** Run: `cd pwa && npx vitest run src/db.test.ts` Expected: FAIL。

- [ ] **Step 3: 写 `db.ts`** 按 Interfaces 实现，ID 生成 `crypto.randomUUID()`，日期一律 epoch ms，`date` 字段存自然日 0 点 ms（normalizedDay 语义用本地时区计算）。历史导入的时间戳规则与原生 `importHistory` 逐行对齐（对照 Services.swift）。

- [ ] **Step 4: 补服务函数测试** 在同一测试文件追加：`logSet` 两组间隔 90 秒→第二组 restSecondsBefore=90；`completeExercise` 后 isCompleted=true 且重复调用 completedAt 不变；`addDietItem` 快照独立（改 Food 后条目 totals 不变）。Run: `npx vitest run` Expected: 全 PASS。

- [ ] **Step 5: Commit**

```bash
git add pwa/src/db.ts pwa/src/db.test.ts
git commit -m "feat(pwa): IndexedDB 数据层与幂等种子导入"
```

---

### Task 5: 样式系统与共享组件

**Files:**
- Create: `pwa/src/style.css`
- Create: `pwa/src/components.ts`

**Interfaces:**
- Produces (`style.css`): CSS 变量与原生 Theme 对齐（`--bg:#12100E; --card:#1D1917; --card-raised:#262019; --accent:#FF8A3D; --amber:#FFC24D; --danger:#FF7A6B; --text:#F2F5F0; --text2:#9AA79D; --stroke:rgba(255,255,255,.08); --kb:0px`）；布局类 `.app`（height:100dvh，键盘时扣 --kb）、`.tabbar`（safe-area padding）、`.card`、`.btn-accent`（:active scale .97）、`.sheet`（底部弹层 translateY 进场）、`.modal`、动画 keyframes 只含 transform/opacity。
- Produces (`components.ts`):
  - `el(html: string): HTMLElement`（模板转节点）
  - `nutrientBar(label, value, target|null): HTMLElement` + `updateNutrientBar(node, value, target)`（已渲染条目只改宽高 transform scaleX 与文本，宽度以 scaleX 实现以满足 transform-only）
  - `progressBar(value, target): {node, set(v,t)}`（热量/宏量共用；target 为 null 时不画满并标提示；超标条变 danger 色）
  - `emptyState(icon, title, message): HTMLElement`
  - `openSheet(content: HTMLElement): () => void`（底部弹层；关闭流程：先对弹层内当前聚焦 input 执行 blur()，250ms 后收起，完成后调用回调——**所有弹层关闭走此函数，禁止直接移除 DOM**）
  - `blurActiveInput(): Promise<void>`（document.activeElement 若为 input/textarea 则 blur 并等待 250ms，否则立即 resolve）
  - `startTicker(onTick: (nowMs:number)=>void): () => void`（全局单 interval 1000ms；visibilitychange 隐藏时停、可见时立即 tick 一次并恢复；返回解绑函数）
  - `fmt、formatClock` 若 Task 2 未含于此文件则从 calc 引入，不重复实现

- [ ] **Step 1: 写 `style.css`** 覆盖：全局重置、变量、tabbar、card、按钮、表单行、弹层、进度条、标签网格、时间分段控件、空状态、键盘变量 `.app{height:calc(100dvh - var(--kb))}` 与 `.tabbar{transform:translateY(calc(-1 * var(--kb)))}`（键盘弹起底部栏上推避让；内容区可滚不被遮）。

- [ ] **Step 2: 写 `components.ts`** 按 Interfaces 实现；`openSheet` 的关闭序列固定为 `await blurActiveInput(); node.classList.add('closing'); setTimeout(remove, 220)`。

- [ ] **Step 3: 写 `visualViewport` 键盘高度逻辑**（放 main.ts 也可，但归本任务组件层）：`setupKeyboardInset()` 监听 `visualViewport.resize`，计算 `kb = max(0, innerHeight - vv.height - vv.offsetTop)` 写入 `document.documentElement.style.setProperty('--kb', kb+'px')`，Android/桌面无键盘时为 0。

- [ ] **Step 4: 构建验证** 把 Task 1 临时 main.ts 改为引用 style.css 并渲染一个进度条示例，Run: `npm run build` Expected: 成功（示例仅验证样式编译，随 Task 6 起删除）。

- [ ] **Step 5: Commit**

```bash
git add pwa/src/style.css pwa/src/components.ts pwa/src/main.ts
git commit -m "feat(pwa): 样式系统与共享组件（进度条/弹层先失焦后关闭/键盘避让/单定时器）"
```

---

### Task 6: 首页、身体、我的三页

**Files:**
- Create: `pwa/src/views/home.ts`
- Create: `pwa/src/views/body.ts`
- Create: `pwa/src/views/profile.ts`
- Modify: `pwa/src/main.ts`（路由骨架与三页挂载；训练/饮食页先挂占位节点，Task 7/8 替换）

**Interfaces:**
- Consumes: `db.ts` 全部服务、`calc.ts`、`components.ts`。
- Produces: 每页导出 `renderHome(root)/renderBody(root)/renderProfile(root)` 同步触发异步加载后填充；`main.ts` 导出 `navigate(hash)` 与页面注册表 `PAGES`，底部 Tab 由 main.ts 渲染（选中态橙色，切换仅显隐容器）。

页面内容（与原生当前行为对齐，逐项核对原生 HomeView/BodyProfileViews）：
- 首页：问候语按时段（上午好/下午好/晚上好）、今日热量卡（大数字+剩余/超出+热量条+三宏量条；无体重时宏量目标提示「录入体重后自动计算」）、今日训练卡（今日已完成显标题与共 N 组；未练显上次训练；本周从周一起已完成次数）、身体卡（仅体重/腰围/胸围/体脂有值时逐行显示）、空状态不造假数据。**无快捷按钮区**（原生已移除，勿复活）。
- 身体数据：10 项卡片（最新值+日期或「未记录」）、单项页（最新值大数字、与上一条差值升降配色、倒序记录列表）、增删改编辑（日期+数值+备注，>0 校验），编辑保存在弹层内走 `openSheet` 关闭序列。
- 我的：身高/年龄/训练目标、当前体重只读行跳身体页、营养目标（auto/manual 分段，自动按最新体重算，无体重提示；手动热量三宏量；`isInconsistent` 时琥珀提示且不擅自改值）、数据区（IndexedDB 存储估算：用 `navigator.storage.estimate()`，不可用显示未知；导出行灰显「第三阶段开放」）、进行中训练列表（可二次确认删除）。

- [ ] **Step 1: 写 `main.ts` 路由骨架**：五容器 + tabbar，hashchange 切换，首次进入某页时调用其 render；`setupKeyboardInset()` 与 SW 注册在此集成。

- [ ] **Step 2: 写三页** 按上述内容实现；页面更新走局部更新（render 函数内保存子节点引用，数据变化只更新对应卡片文本/条宽）。

- [ ] **Step 3: 构建+本地冒烟** `npm run build` 成功；`npm run preview` 后台启动，`curl -s http://localhost:4173/ | head` 含 `<title>健身记录</title>`。停止 preview。

- [ ] **Step 4: Commit**

```bash
git add pwa/src/main.ts pwa/src/views/home.ts pwa/src/views/body.ts pwa/src/views/profile.ts
git commit -m "feat(pwa): 路由骨架与首页/身体/我的三页"
```

---

### Task 7: 训练页（计划、动作库、进行中训练、历史详情）

**Files:**
- Create: `pwa/src/views/training.ts`
- Create: `pwa/src/views/workout.ts`（进行中训练与历史详情，共用动作卡片渲染）

**Interfaces:**
- Consumes: Task 4 服务、Task 5 组件（openSheet/blurActiveInput/startTicker）。
- Produces: `renderTraining(root)`；`renderActiveWorkout(root, sessionId)`、`renderSessionDetail(root, sessionId)`；内部动作卡片组件 `renderEntryCard(entry, {editable})`。

功能清单（与原生 TrainingViews 逐项对齐）：
1. 训练列表页：新建训练卡（点开选部位弹层：胸部+二头/背部+三头/肩部，点选即以 `defaultTitle` 命名建会话并进入进行中页）、动作库入口、进行中列表（可继续）、训练计划列表与新建、历史训练列表（日期+标题+共 N 组，点详情）。
2. 动作卡片（进行中）：动作名/肌群/动作计时（startedAt 或首组 recordedAt 起，1 秒 tick 只改文本）、已记组标签网格（点开可改重量/次数/删组，弹层在 GroupEdit 内）、快速记录面板（重量 ±2.5kg 步进+数字输入、次数 ±1+快捷键 6/8/10/12/15、大按钮「完成本组并记录（第 N 组）」、删最后一组）、建议值初始化逻辑与原生一致（上次同组→下一组次数衔接）、组间休息条（记组后起算，显示目标休息进度，超目标变琥珀；仅进行中态），以及底部「完成本动作」按钮：未记组时禁用；点击走确认弹层，确认后调 `completeExercise`——卡片切换为锁定态（已完成徽章、标签只读、用时定格文本、末组后休息秒数文本、「已锁定」字样），记录面板与休息条消失。
3. 计划编辑：计划新建/改名、训练日新增/改名/休息日/排序（上移下移按钮实现排序，避免拖拽胶水）、计划动作配置（目标组数、次数范围开关+min/max、目标重量、休息秒、备注）。
4. 动作库：按肌群分组、搜索、每行右侧进步曲线入口按钮（跳 Task 9 页面）、点行编辑（名称/肌群/辅助/器械/类型/备注，删除二次确认）。
5. 历史详情：来源快照、时长、逐动作卡片只读（可编辑组值与原生一致，但 isCompleted 条目只读）、进行中时可继续训练、删除记录二次确认。
6. 完成整次训练：确认弹层后调 `finishSession`，走 openSheet 关闭序列回训练列表。

- [ ] **Step 1: 写 `training.ts` 列表与新建流程、动作库、计划编辑**。

- [ ] **Step 2: 写 `workout.ts` 动作卡片与进行中/详情页**，计时与休息逻辑严格按 Interfaces 与原生 EntryEditorCard/ActiveWorkoutView 对照实现；所有弹层（选部位、加动作 list、改组、各类确认）统一走 `openSheet`。

- [ ] **Step 3: 构建验证 + 冒烟**：`npm run build` 成功；preview 起服务后用 curl 取 index 确认 200（功能细节在 Task 10 用测试浏览器流程验证）。

- [ ] **Step 4: Commit**

```bash
git add pwa/src/views/training.ts pwa/src/views/workout.ts
git commit -m "feat(pwa): 训练页（快速记组/休息计时/完成本动作锁定/计划与动作库）"
```

---

### Task 8: 饮食页（食物搜索、克数录入、食谱、复制昨天）

**Files:**
- Create: `pwa/src/views/diet.ts`

**Interfaces:**
- Consumes: `db.ts` 服务（addDietItem/addRecipeToDiet/copyMeal/dayDietTotals）、`components.openSheet/blurActiveInput`。
- Produces: `renderDiet(root)`；内部 `openFoodPicker({mealType, onPick(food)})`、`openGramsEntry({food, mealType, onDone})`、`openRecipePicker({mealType})`、`openFoodEditor({food?})`、`openRecipeEditor({recipe?})`。

功能清单（与原生 DietViews 逐项对齐，含崩溃修复后的防线）：
1. 日期切换（前一天/后一天/今天 + 日期选择 input），四餐卡（早/午/晚/加餐）：条目行（名+该条热量与 P/C/F+克数可改+删除）、餐小计、底部全天合计卡（热量条+三宏量条，目标来自 calc 的 ResolvedTargets 等价逻辑：auto 无体重宏量为 null）。
2. 添加食物：弹层内搜索（输入即过滤，渲染首批 60 条，滚动到底增量 60）、分类 chips、全部/最近使用（按 DietItem.createdAt 倒序去重）/收藏分段、行内收藏爱心、点 info 编辑食物、右上新建自定义。**点选条目时先 `await blurActiveInput()` 再关选择弹层，0.6 秒后开克数弹层**（对应原生 59a32e4 修复，不得省略）。
3. 克数录入弹层：食物名/分类/计量状态/每100g 四营养、克数输入 + 快捷克数键、实时预览四营养行、确认按钮在保存后 `blur` 并延迟 ~300ms 关弹层（经 openSheet 关闭序列），取消同理。
4. 整餐添加食谱弹层（选 Recipe 调 addRecipeToDiet）；食谱管理列表 + 编辑器（条目增删改克数、用仅选模式的食物选择器回调加条目、建议餐次、备注；新建用草稿对象、保存时统一落库，与原生 draft 语义一致）。
5. 复制昨天（昨日同餐次有条目时显示，走 copyMeal）；条目克数修改走局部更新并刷新当日合计。

- [ ] **Step 1: 写 `diet.ts`** 按清单实现，点选→克数的时序**必须**为 blur→关选择(动画毕）→延迟 0.6s→开克数。

- [ ] **Step 2: 构建验证** `npm run build` 成功。

- [ ] **Step 3: Commit**

```bash
git add pwa/src/views/diet.ts
git commit -m "feat(pwa): 饮食页（搜索点选防崩时序/克数录入/食谱/复制昨天）"
```

---

### Task 9: 单动作进步曲线（Canvas）

**Files:**
- Create: `pwa/src/history.ts`
- Create: `pwa/src/charts.ts`
- Create: `pwa/src/views/exerciseHistory.ts`
- Test: `pwa/src/history.test.ts`

**Interfaces:**
- Produces (`history.ts`):
  - `interface HistoryPoint { sessionId: string; dateMs: number; sessionTitle: string; maxWeightKg: number; repsAtMaxWeight: number; maxReps: number; sets: {weightKg:number; reps:number}[]; setCount: number }`
  - `buildHistoryPoints(sessions, entries, sets, exerciseId, exerciseName, sinceMs): HistoryPoint[]`（纯函数：已完成训练、ID 或名称快照匹配、同场同名合并、只计 isFilled 组、跳过空、日期升序——与原生 `exerciseHistory` 语义一致）
  - `rangeStart(range: '1m'|'3m'|'6m'|'all', nowMs): number`
- Produces (`charts.ts`): `drawLineChart(canvas, points: {x:number,y:number}[], color: string, yLabel: (v:number)=>string): void`（按容器宽高与 DPR 设 canvas 尺寸；内边距、Y 域留 10% 边距、X 轴日期 `M月d日` 抽稀、点标数值；仅被调用时绘制，无动画循环）。

- [ ] **Step 1: 写失败测试** `history.test.ts`：构造两场（40kg×10、50kg×10/8）+ 一场 6 个月外，断言近半年只含最近 2 点、maxWeight 序列 [40,50]、名称匹配回退生效。

- [ ] **Step 2: 运行确认失败后写 `history.ts` + `charts.ts`**，Run 测试 PASS。

- [ ] **Step 3: 写 `exerciseHistory.ts` 页面**：头部统计卡（训练次数/最高重量/最近重量/与首次对比增减，升 accent 降 danger）、范围分段（近1月/近3月/近半年默认/全部）、重量曲线卡（Canvas 橙）+ 单组最高次数曲线卡（Canvas 琥珀）、训练记录列表（最近在前，行含日期/标题/全组明细/当次最大重量，点进历史详情，复用 Task 7 的 renderSessionDetail）、空状态。

- [ ] **Step 4: 构建验证并提交**

```bash
git add pwa/src/history.ts pwa/src/history.test.ts pwa/src/charts.ts pwa/src/views/exerciseHistory.ts
git commit -m "feat(pwa): 单动作进步曲线（Canvas 双曲线+记录列表）"
```

---

### Task 10: 集成收尾、发布脚本与验收清单

**Files:**
- Create: `pwa/scripts/publish-pages.mjs`
- Modify: `pwa/src/main.ts`（挂齐五页与子页路由：`#/history/:id`、`#/workout/:id`、`#/session/:id`）
- Create: `pwa/README.md`

**Interfaces:**
- Produces: `npm run publish:pages` 完成 `npm run build` 后将 `dist/` 推到 `gh-pages` 分支（实现：临时目录 `git init`→add all→commit→`git push -f <remote> HEAD:gh-pages`，remote 取 `git remote get-url origin`，无 remote 时报错提示创建 GitHub 仓库并添加 remote 的命令）。
- Produces (`pwa/README.md`)：本地开发命令、发布命令、手机安装步骤（Safari 打开 Pages 地址→分享→添加到主屏幕→全屏）、第 12 条真机验收清单（逐项勾选）、数据说明（IndexedDB 仅本机、种子幂等、清浏览器数据会删记录、与原生 App 互不干扰）。

- [ ] **Step 1: main.ts 路由挂齐** 五页与三个子页全部可达；Tab 切换仅显隐容器；SW 注册在 PROD。

- [ ] **Step 2: 写发布脚本与 README**。

- [ ] **Step 3: 全量验证**（逐条执行并留输出）：
  1. `cd pwa && npx vitest run` —— 全 PASS
  2. `npm run build` —— 成功，`dist/index.html`、manifest、sw.js、图标齐全
  3. `npm run preview` 后台起服务，`curl -s -o /dev/null -w '%{http_code}' http://localhost:4173/` 为 200，`curl` 取 manifest 与 sw.js 为 200；停服务
  4. `grep -rn "rir\|剩余次数" pwa/src pwa/index.html` —— 0 结果
  5. 浏览器冒烟（有条件时）：用本机浏览器打开 preview，依次验证五页可达、记一组、录一餐、刷新后数据仍在。无GUI环境时如实记录「未做浏览器冒烟，待用户首测补」。

- [ ] **Step 4: Commit**

```bash
git add pwa/src/main.ts pwa/scripts/publish-pages.mjs pwa/README.md
git commit -m "feat(pwa): 路由集成、GitHub Pages 发布脚本与验收清单"
```

---

## Self-Review Notes（计划自审）

- 覆盖核对：规格 §2 十二条性能分别由 Task 1（#1 外壳）、Task 5（#2/#10/#11 组件与样式）、Task 3/4（#5 数据与分页接口）、Task 8（#5 搜索截断渲染）、Task 9（#6 Canvas）、Task 5/6/7/8（#7 局部更新）、Task 4（#8 异步与增量汇总）、Task 5（#9 合成层动画、单定时器）、Task 10（#12 验收清单）承接，无遗漏。
- 范围核对：规格 §4 全量复刻由 Task 6（三页）+7（训练全量）+8（饮食全量）+9（曲线）承接；不做项（ZIP/全局报告/账号/RIR）未排任务，符合规格。
- 接口一致性：`openSheet/blurActiveInput/startTicker` 定义在 Task 5，Task 6–8 只消费；`logSet/completeExercise` 定义在 Task 4，Task 7 消费；`HistoryPoint/buildHistoryPoints` 定义在 Task 9 并被页面消费；种子条数在 Task 3/4 双重断言。
