# 个人健身管理 App 第一阶段 implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 按已批准设计（`docs/superpowers/specs/2026-12-17-fitness-app-design.md`）交付第一阶段可安装的原生 iOS 健身 App：五页面、训练与计划、179 种食物饮食记录与食谱、身体数据、本地 SwiftData 持久化、精美 UI 与动画。

**Architecture:** 核心逻辑（枚举、营养/训练计算、种子解码、SwiftData 模型、仓储服务）放在根目录 Swift Package `FitnessCore`（平台 iOS 17 / macOS 14），用 `swift test` 在 Mac 主机上做 TDD 验证；App target（SwiftUI 视图层）只通过 `FitnessCore` 的模型与服务工作，用 XcodeGen 生成 `.xcodeproj`，以 `generic/platform=iOS` 目标构建验证编译。历史记录一律快照，模板删除不影响历史（设计第 5 节）。

**Tech Stack:** Swift 6 / SwiftUI / SwiftData / Swift Charts（第二阶段）/ XcodeGen / XCTest（Swift Testing）

**Spec:** `docs/superpowers/specs/2026-12-17-fitness-app-design.md`

## Global Constraints

- 最低 iOS 17；仅简体中文界面；数据全本地 SwiftData，无账号/服务器/订阅。
- 全工程**不存在 RIR / 剩余次数**字段与文案（Task 9 用 grep 验证）。
- 热量与三大营养素按种子文件原值独立累计，不用 4/4/9 互相覆盖；不一致仅提示不改值。
- 食物种子以用户文件 `健身App_食物营养库_含热量蛋白脂肪碳水.json` 为准，179 条，保留来源/状态/口径原文。
- 项目根：`/Users/zhangchengkun/FitnessApp`；Bundle ID `com.personal.fitness`；显示名“健身记录”。
- 免费分发：导出 `.ipa` 后由 SideStore 签名（最多 3 个侧载 App），不加入付费开发者计划。

---

## File Structure

```
FitnessApp/
  project.yml                        # XcodeGen 工程定义（App target + 本地 Package 引用）
  Package.swift                      # FitnessCore 包清单（iOS17/macOS14）
  FitnessCore/
    Sources/FitnessCore/
      Enums.swift                    # MuscleGroup, MealType, BodyMetric, TargetMode
      NutritionMath.swift            # 单项/整餐/整日营养、目标计算、4-4-9 一致性
      FoodSeed.swift                 # 种子 JSON Codable（热量兼容字符串/数字）
      SeedData.swift                 # 预置动作 20、预置食谱 4 的定义（按食物名引用克数）
      Models.swift                   # 8 个 SwiftData @Model 实体
      Services.swift                 # SeedImporter / DietService / WorkoutService（ModelContext 操作）
    Tests/FitnessCoreTests/
      NutritionMathTests.swift
      SeedImportTests.swift
      SnapshotPersistenceTests.swift
  FitnessApp/
    FitnessAppApp.swift              # App 入口 + ModelContainer
    DesignSystem.swift               # 色彩/卡片/动画令牌
    ContentView.swift                # 五 Tab 壳
    HomeView.swift
    TrainingViews.swift              # 计划列表/编辑、动作库、训练中、历史
    DietViews.swift                  # 饮食日、加食物、食谱
    BodyViews.swift
    ProfileViews.swift
    Resources/foods_seed.json        # 转换后的种子（英文键，179 条）
  README.md                          # 构建、SideStore 安装说明
```

## Task 1: 工程脚手架

**Files:**
- Create: `project.yml`, `Package.swift`, `FitnessApp/FitnessAppApp.swift`, `FitnessApp/ContentView.swift`, `FitnessApp/Resources/foods_seed.json`（内容来自 Task 5 的脚本输出，先建空目录占位文件 `FitnessApp/Resources/.gitkeep`）
- Test: `FitnessCore/Tests/FitnessCoreTests/NutritionMathTests.swift`（Task 2 写，此处仅建包使 `swift test` 可运行空测试集）

**Interfaces:**
- Produces: 可运行的空五 Tab App；`FitnessCore` 包可被 App target 引用（`import FitnessCore`）。

- [ ] **Step 1:** `brew install xcodegen`（已有则跳过），确认 `xcodegen --version` 输出版本号。
- [ ] **Step 2:** 写 `Package.swift`：产品 `FitnessCore`，平台 `.iOS(.v17)`、`.macOS(.v14)`，target 依赖为空，测试 target 依赖 `FitnessCore`。
- [ ] **Step 3:** 写 `project.yml`：name `FitnessApp`，iOS 部署目标 17.0，App target 源目录 `FitnessApp`，依赖本地包路径 `.` 的产品 `FitnessCore`，`PRODUCT_BUNDLE_IDENTIFIER: com.personal.fitness`，`GENERATE_INFOPLIST_FILE: YES`；scheme `FitnessApp`。
- [ ] **Step 4:** 写最小 `FitnessAppApp.swift`（`@main`，先不挂 ModelContainer）与 `ContentView`（五 Tab 空白页，中文标题：首页/训练/饮食/身体/我的）。
- [ ] **Step 5:** `xcodegen generate` 后构建：`xcodebuild -project FitnessApp.xcodeproj -scheme FitnessApp -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build`，期望 `** BUILD SUCCEEDED **`。
- [ ] **Step 6:** Commit：`git add -A && git commit -m "chore: 工程脚手架（XcodeGen + FitnessCore 包）"`。

## Task 2: 核心枚举与营养/训练计算（TDD）

**Files:**
- Create: `FitnessCore/Sources/FitnessCore/Enums.swift`, `NutritionMath.swift`
- Test: `FitnessCore/Tests/FitnessCoreTests/NutritionMathTests.swift`

**Interfaces:**
- Produces:
  - `enum MuscleGroup: String, CaseIterable`，cases 原始值即中文：三角肌/胸肌/背部/二头肌/三头肌/小臂/腹肌。
  - `enum MealType: String, CaseIterable`：早餐/午餐/晚餐/加餐（`displayOrder` 同声明顺序）。
  - `enum BodyMetric: String, CaseIterable`：`weight`(体重, kg)、`waist`(腰围, cm)、`chest`、`shoulder`、`leftArm`(左臂围)、`rightArm`、`leftThigh`(左大腿围)、`rightThigh`、`calf`(小腿围)、`bodyFatPercent`(体脂率, %)，含 `unit: String`、`isMassOrCircumference` 说明属性。
  - `enum TargetMode: String`：`autoByWeight` / `manual`。
  - `struct NutritionPer100g { calories, protein, fat, carbs: Double }`
  - `struct NutritionTotals { calories, protein, fat, carbs: Double }`，支持 `+` 累加与 `.zero`。
  - `enum NutritionMath`：`static func totals(per100g: NutritionPer100g, grams: Double) -> NutritionTotals`（= 每100g × grams/100）；`static func theoreticalCalories(protein:fat:carbs:) -> Double`（4/4/9）；`static func isInconsistent(calorieTarget:protein:fat:carbs:) -> Bool`（理论值与目标相对差 >15% 且目标 >0 时 true）。
  - `enum TargetCalculator`：`static func autoTargets(weightKg: Double) -> (protein: Double, carbs: Double, fat: Double)`（×2 / ×3.5 / ×0.8）；`static func volume(weightKg: Double, reps: Int) -> Double`。

- [ ] **Step 1:** 写失败测试：鸡胸肉种子值（118 kcal, P24.6, F1.9, C0）×250g → 295 kcal、P61.5；花生油（899, F99.8）×10g → 89.9 kcal、F9.98；4/4/9 一致性：目标 2200 且三宏量理论 2200 → false，理论 3000 → true；训练量 50kg×10 = 500。
- [ ] **Step 2:** `swift test --filter NutritionMathTests`，期望编译失败（符号未定义）。
- [ ] **Step 3:** 实现 `Enums.swift` 与 `NutritionMath.swift`（纯 Foundation，无 SwiftUI 依赖）。
- [ ] **Step 4:** 再跑 `swift test --filter NutritionMathTests`，期望全 Pass。
- [ ] **Step 5:** Commit：`feat: 核心枚举与营养/训练计算`。

## Task 3: 食物种子解码与文件转换

**Files:**
- Create: `FitnessCore/Sources/FitnessCore/FoodSeed.swift`
- Create: `FitnessApp/Resources/foods_seed.json`（脚本生成）
- Test: `FitnessCore/Tests/FitnessCoreTests/SeedImportTests.swift`（解码部分）

**Interfaces:**
- Produces:
  - `struct FoodSeedItem: Codable`：`seedID, name, category, caloriesPer100g: Double, proteinPer100g: Double, fatPer100g: Double, carbsPer100g: Double, measureState, credibility, sourceNote, referenceSource, sourceURL: String?, macroStatus, macroNote`。
  - `enum FlexibleDouble: Codable` 逻辑封装在解码器自定义 init 中：`caloriesPer100g` 兼容 JSON 字符串（`"346"`）与数字（`346`）；实现为自定义 `init(from decoder:)` 读取 `SingleValueDecodingContainer`。
  - 转换脚本（一次性，留在 `Scripts/convert_seed.py`）：读用户文件，映射键名（食物名称→name 等六类来源字段原样保留），输出 `foods_seed.json` 数组，热量转数字。

- [ ] **Step 1:** 写测试：用内联小 JSON（含字符串热量与数字热量各一）解码，断言两条的 `caloriesPer100g` 数值正确。
- [ ] **Step 2:** `swift test --filter SeedImportTests` 期望失败。
- [ ] **Step 3:** 实现 `FoodSeed.swift` 自定义解码（字符串用 `Double(String)` 解析，失败抛错不静默吞）。
- [ ] **Step 4:** 写并运行 `Scripts/convert_seed.py` 生成 `foods_seed.json`；用 `python3 -c` 断言条数 179、id 连续 `food_001..food_179`、每条四营养字段齐全。
- [ ] **Step 5:** 在 `SeedImportTests` 增真实文件测试：从包资源/相对路径加载生成的 `foods_seed.json` 解码，断言 count == 179、含花生油且 fat == 99.8、含鸡胸肉且 protein == 24.6。
- [ ] **Step 6:** Commit：`feat: 食物种子解码与 179 条种子文件`。

## Task 4: SwiftData 模型与仓储服务（TDD：快照与持久化）

**Files:**
- Create: `FitnessCore/Sources/FitnessCore/Models.swift`, `Services.swift`, `SeedData.swift`
- Test: `FitnessCore/Tests/FitnessCoreTests/SnapshotPersistenceTests.swift`

**Interfaces:**
- Produces（模型，设计第 5 节字段一一对应；类名与字段名按此表，不得另起）：
  - `Exercise`：id, name, primaryMuscle, secondaryMuscles [String], equipment, exerciseType, notes, isCustom, createdAt。
  - `WorkoutPlan` / `PlanDay` / `PlanExercise`：字段同设计 5.2，`PlanExercise` 含两快照字段。
  - `WorkoutSession`：id, date, title, sourcePlanNameSnapshot, sourcePlanDayNameSnapshot, startedAt, endedAt?, durationSeconds?, notes；计算属性 `totalVolume: Double`、`totalSets: Int`（由关联 sets 现算，模型以 `@Relationship(deleteRule: .cascade)` 关联 entries→sets）。
  - `WorkoutExerciseEntry`：id, exerciseID?, exerciseNameSnapshot, primaryMuscleSnapshot, sortOrder, sets [WorkoutSet]。
  - `WorkoutSet`：id, setIndex, weightKg, reps, notes（**严禁 RIR 字段**）。
  - `Food`：seedID?, name, category, caloriesPer100g, proteinPer100g, fatPer100g, carbsPer100g, fiberPer100g?, sodiumPer100g?, measureState, credibility, sourceNote, referenceSource, sourceURL?, macroStatus, macroNote, isCustom, isFavorite, createdAt；`var per100g: NutritionPer100g` 计算属性。
  - `DietRecord`：id, date（自然日 0 点归一化存储）, mealType；`DietItem`：id, foodID?, foodSeedID?, foodNameSnapshot, categorySnapshot, measureStateSnapshot, caloriesPer100gSnapshot, proteinPer100gSnapshot, fatPer100gSnapshot, carbsPer100gSnapshot, grams, sortOrder；计算属性 `totals: NutritionTotals`。
  - `Recipe` / `RecipeItem`：同 DietItem 快照结构（recipeID 归属）。
  - `BodyMeasurement`：id, date, metric（BodyMetric 原始值 String）, value, notes；计算属性 `unit`。
  - `UserSettings`（单例行）：id, heightCm?, age?, trainingGoal, calorieTargetKcal（默认 2200）, targetMode, manualProteinG?, manualCarbsG?, manualFatG?, manualCalorieKcal?, seedImportCompletedVersion Int（0=未导入）。
  - `enum FitnessSchema { static var allModels: [any PersistentModel.Type] }` 供 App 与测试共用建容器。
  - `SeedImporter.importIfNeeded(context:seedJSONData:) throws -> Int`：幂等导入 Exercise 预置 20、Food 179、Recipe 预置 4；返回导入食物数；已完成版本 ≥1 时直接返回 0。
  - `DietService`：`record(for:date,mealType,in:) -> DietRecord`（查复用/新建）；`addItem(food:grams:date:mealType:in:)`（快照现值）；`addRecipe(_:date:mealType:in:)`（逐条复制快照）；`copyMeal(fromDate:toDate:mealType:in:)`；`dayTotals(date:in:) -> NutritionTotals`、`mealTotals(record:) -> NutritionTotals`。
  - `WorkoutService`：`startBlank(title:in:) -> WorkoutSession`；`startFromPlanDay(_ day:plan:in:) -> WorkoutSession`（按 PlanExercise 生成 entries 与目标组数；每组预填同动作最近已完成 session 的同 setIndex 值，无则 0 由 UI 显示 placeholder——模型层存 0，UI 层以“未填”态呈现，判定列 Task 6）；`lastPerformance(exerciseID:before:in:) -> [WorkoutSet]`（最近一次已完成、按 setIndex 升序）；`finish(_ session:in:)`（置 endedAt 与 durationSeconds）。
  - `SeedData.presetExercises: [(name, muscle)]` 20 项与设计 5.1 清单一致；`SeedData.presetRecipes: [(name, mealType, [(foodNameSubstring, grams, note)])]` 四套：午餐A/晚餐A 紫薯版、午餐B/晚餐B 紫米版（鸡蛋 100g 口径、油取花生油、紫米 140g 干重），导入时按下标记字符匹配 Food（如「紫薯」精确名、「鸡腿肉（去骨可食部）」前缀匹配「鸡腿肉」）。

- [ ] **Step 1:** 写失败测试（内存 `ModelContainer`）：(a) 导入种子两次后 Food 计数仍 179、Exercise 20、Recipe 4；(b) 删 WorkoutPlan 后其历史 WorkoutSession 仍在且 title 不变；(c) 改 Food 的 protein 后已保存 DietItem.totals 不变；删 Food 后 DietItem 仍在；(d) `startFromPlanDay` 生成的组数等于 PlanExercise.targetSets 之和且预填值等于上次同组值；(e) 保存后新建容器读回数据（持久化文件版容器）。
- [ ] **Step 2:** `swift test --filter SnapshotPersistenceTests` 期望失败。
- [ ] **Step 3:** 实现 `Models.swift`（注意 SwiftData 关系数组需给默认值与可选关系处理）。
- [ ] **Step 4:** 实现 `SeedData.swift` + `Services.swift`。
- [ ] **Step 5:** 跑通全部 `swift test`（含 Task 2/3 测试），期望全 Pass。
- [ ] **Step 6:** Commit：`feat: SwiftData 模型与种子/饮食/训练服务（含快照测试）`。

## Task 5: 设计系统与 App 壳、首页

**Files:**
- Create: `FitnessApp/DesignSystem.swift`, `FitnessApp/HomeView.swift`
- Modify: `FitnessApp/FitnessAppApp.swift`（挂 `ModelContainer(for: FitnessSchema.allModels)`，启动后 `SeedImporter` 以 `@ModelContext` 执行，失败时在首页显示可重试条幅）、`ContentView.swift`（五 Tab，selected tab 状态以便首页快捷跳转训练/饮食/身体页）

**Interfaces:**
- Produces: `enum Theme`（颜色常量 bg/card/accentLime/accentAmber/textPrimary/textSecondary、卡片修饰 `fitnessCard()`、进度条 `AnimatedNutrientBar(title:value:target:unit:)`、`PressableCardStyle` 按压回弹）。
- Consumes: `DietService.dayTotals`、`UserSettings` 目标计算（autoByWeight 时读最新体重 BodyMeasurement；无体重时显示“录入体重后自动计算”）、今日已完成训练查询/本本周次数（fetch WorkoutSession endedAt != nil）。

- [ ] **Step 1:** 写 `DesignSystem.swift`（设计第 7 节色值与圆角卡片、动画进度条）。
- [ ] **Step 2:** 改 App 入口挂容器与种子导入；ContentView 五 Tab。
- [ ] **Step 3:** 写 `HomeView`：今日热量大数字+进度条、三宏量行（超标转琥珀）、今日训练状态卡（无推算）、最新身体四行（无记录不显示该行）、快捷按钮四枚（开始训练→训练 Tab、添加饮食→饮食 Tab、添加体重/腰围→身体 Tab 预选 metric）。空状态用空状态文案，不显示假数值。
- [ ] **Step 4:** `xcodebuild ... -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build` 期望 SUCCEEDED。
- [ ] **Step 5:** Commit：`feat: 设计系统、App 壳与首页`。

## Task 6: 训练页（计划、动作库、训练中、历史）

**Files:**
- Create: `FitnessApp/TrainingViews.swift`（可再拆 `ExerciseLibraryView.swift`、`PlanEditorView.swift`、`ActiveWorkoutView.swift`，以单文件超 600 行则拆分）

**Interfaces:**
- Consumes: `WorkoutService`、`Exercise`/`WorkoutPlan` 等模型；未填组判定：`WorkoutSet.weightKg == 0 && reps == 0` 且 UI 标记为“待录入”。
- Produces: 计划增删改（计划→训练日→动作三层编辑，休息日开关、顺序调整用 `.onMove`）、动作库按肌群 Section 分组+搜索+自定义增删改、训练中页面（计时器 `@State` 每秒刷新、逐组步进器+数字字段、复制上一组、加/删组、顶部总训练量实时值、完成按钮调 `WorkoutService.finish`、返回即保存为进行中）、历史列表与详情（可改已录组值）、进行中训练在历史顶部可继续。

- [ ] **Step 1:** 动作库视图（分组列表、搜索、新增/编辑表单、删除确认）。
- [ ] **Step 2:** 计划列表与三层编辑器（目标组数、次数下限/上限、目标重量、休息秒、备注）。
- [ ] **Step 3:** 训练中视图（从计划/空白两种入口、预填上次值、复制上一组、实时保存）。
- [ ] **Step 4:** 历史列表/详情与继续训练入口。
- [ ] **Step 5:** 构建验证 SUCCEEDED；Commit：`feat: 训练页（计划/动作库/训练中/历史）`。

## Task 7: 饮食页（按日四餐、加食物、食谱）

**Files:**
- Create: `FitnessApp/DietViews.swift`（超长则拆 `FoodPickerView.swift`、`RecipeViews.swift`）

**Interfaces:**
- Consumes: `DietService`、`Food`/`Recipe` 模型快照。
- Produces: 日期切换条；四餐分区与小计；加食物页（搜索、分类浏览、最近使用=按 DietItem 引用时间倒序去重、收藏筛选、自定义食物建档表单、可编辑内置食物营养值、选后克数输入+实时预览四营养）；条目改克数/删除；食谱列表与编辑器（条目增删改克数、整餐一键添加、复制昨天餐次按钮）；底部今日总计进度与首页同口径。

- [ ] **Step 1:** 饮食日视图（日期导航、四餐卡片、条目管理）。
- [ ] **Step 2:** 加食物页（搜索/分类/最近/收藏/自定义/克数预览）。
- [ ] **Step 3:** 食谱管理（预置 4 套可编辑，整餐添加与复制昨天）。
- [ ] **Step 4:** 构建验证 SUCCEEDED；Commit：`feat: 饮食页（四餐/加食物/食谱）`。

## Task 8: 身体页与我的页

**Files:**
- Create: `FitnessApp/BodyViews.swift`, `FitnessApp/ProfileViews.swift`

**Interfaces:**
- Produces: 身体页十项指标列表+单项记录增删改+最新值卡片（无数据行不显示数据）；体重/腰围快捷录入行。我的页：个人资料表单（身高/年龄/训练目标）、当前体重只读跳转、营养目标设置（模式切换、手动值、4/4/9 不一致提示）、本地数据大小（容器 store 文件字节数格式化）、删除进行中训练（列出并二次确认）、训练/饮食管理快捷入口；导出入口以“第三阶段”行占位（灰显不可点）。

- [ ] **Step 1:** 身体页（列表、单项页、快捷录入；接住首页传来的预选 metric 参数）。
- [ ] **Step 2:** 我的页（资料、目标、数据大小、清理进行中训练）。
- [ ] **Step 3:** 构建验证 SUCCEEDED；Commit：`feat: 身体页与我的页`。

## Task 9: 全量验证与交付文档

**Files:**
- Create: `README.md`
- Modify: 按验证结果修正任何前序任务文件（单独 commit）

- [ ] **Step 1:** 全量测试：`swift test` 全 Pass（记录用例数）。
- [ ] **Step 2:** 构建：`xcodebuild -project FitnessApp.xcodeproj -scheme FitnessApp -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build` 期望 SUCCEEDED。
- [ ] **Step 3:** 无 RIR 验证：`grep -ri "rir\|剩余次数" FitnessApp FitnessCore project.yml` 期望 0 结果（README 引用本计划说明除外时在 README 注明）。
- [ ] **Step 4:** 种子校验复跑 Task 3 Step 4 命令，期望 179。
- [ ] **Step 5:** 写 `README.md`：环境前置（Xcode 版本、免费 Apple ID）、`xcodegen generate` 流程、构建命令、导出 `.ipa`（Archive → Distribute → Custom/Ad Hoc 或 Development 导出）、SideStore 安装与 7 天自动刷新限制、LocalDevVPN 步骤、数据备份提示（第三阶段导出前以重签名覆盖勿卸载保数据）。
- [ ] **Step 6:** 若本机模拟器运行时可用（`xcrun simctl list runtimes` 非空），启动模拟器截图五页并归档到 `docs/qa/phase1/`；不可用则在提交信息与交付消息中如实注明“仅构建验证，未做模拟器截图”，不得虚报。
- [ ] **Step 7:** Commit：`docs: 验证记录与安装说明` 或 `fix: 验证期修正`。

---

## Self-Review 记录

- 覆盖核对：设计第 4 节（种子/宏量策略）→ Task 2/3/4；第 5 节八模型与快照 → Task 4；第 6 节五页 → Task 5–8；第 7 节 UI → Task 5（DesignSystem）；第 8 节导入 → Task 3/4；第 9 节分发 → Task 9 README；第 10 节验证 13 项 → Task 4 测试 (2,5,9,10,11,12)、Task 2 测试 (5,8)、Task 9 (1,3,4 及真机项标注外部前置）。第 11 节不做项均未排入任务。
- 类型一致性：`NutritionPer100g`、`NutritionTotals`、`DietService`/`WorkoutService` 方法签名在 Task 2 定义、Task 4 消费、Task 5–8 引用，三处同名。
- 已知简化（非占位）：预填组未录入以 0/0 表示并由 UI 区分；`durationSeconds` 完成时写入；首页训练卡不推算应练（设计 6.1 已决）。
