import Foundation
import SwiftData

// MARK: - 设置单例

public enum SettingsService {
    @MainActor
    public static func current(in context: ModelContext) -> UserSettings {
        let descriptor = FetchDescriptor<UserSettings>(sortBy: [SortDescriptor(\.id)])
        if let existing = try? context.fetch(descriptor).first {
            return existing
        }
        let created = UserSettings()
        context.insert(created)
        return created
    }
}

// MARK: - 种子导入

public enum SeedImporter {
    @MainActor
    public static func importIfNeeded(context: ModelContext, foodsJSON: Data) throws -> Int {
        let settings = SettingsService.current(in: context)
        var insertedFoods: [Food] = []

        if settings.seedImportCompletedVersion < 1 {
        let items = try JSONDecoder().decode([FoodSeedItem].self, from: foodsJSON)

        for preset in SeedData.presetExercises {
            context.insert(Exercise(
                name: preset.name,
                primaryMuscle: preset.muscle.rawValue,
                equipment: preset.equipment,
                isCustom: false
            ))
        }

        for item in items {
            let food = Food(
                seedID: item.seedID, name: item.name, category: item.category,
                caloriesPer100g: item.caloriesPer100g, proteinPer100g: item.proteinPer100g,
                fatPer100g: item.fatPer100g, carbsPer100g: item.carbsPer100g,
                measureState: item.measureState, credibility: item.credibility,
                sourceNote: item.sourceNote, referenceSource: item.referenceSource,
                sourceURL: item.sourceURL, macroStatus: item.macroStatus, macroNote: item.macroNote,
                isCustom: false
            )
            context.insert(food)
            insertedFoods.append(food)
        }

        for preset in SeedData.presetRecipes {
            let recipe = Recipe(
                name: preset.name, suggestedMealType: preset.suggestedMealType, notes: preset.notes
            )
            context.insert(recipe)
            for (index, presetItem) in preset.items.enumerated() {
                guard let food = matchFood(presetItem.foodMatch, in: insertedFoods) else { continue }
                let recipeItem = RecipeItem(
                    foodID: food.id, foodSeedID: food.seedID,
                    foodNameSnapshot: food.name, categorySnapshot: food.category,
                    measureStateSnapshot: food.measureState,
                    caloriesPer100gSnapshot: food.caloriesPer100g,
                    proteinPer100gSnapshot: food.proteinPer100g,
                    fatPer100gSnapshot: food.fatPer100g,
                    carbsPer100gSnapshot: food.carbsPer100g,
                    grams: presetItem.grams, sortOrder: index
                )
                recipeItem.recipe = recipe
                recipe.items.append(recipeItem)
                context.insert(recipeItem)
            }
        }

        settings.seedImportCompletedVersion = 1
        }

        if settings.historyImportVersion < 1 {
            importHistory(context: context)
            settings.historyImportVersion = 1
        }

        try context.save()
        return insertedFoods.count
    }

    /// 导入用户历史训练（2026 年 11–12 月）：每次训练 18:00 开始，组间按约 3 分钟虚构记录间隔
    /// 并写入 restSecondsBefore，仅为保留节奏参考；已完成状态，导入后可在详情里逐组修改。
    @MainActor
    private static func importHistory(context: ModelContext) {
        let completedExercises = (try? context.fetch(FetchDescriptor<Exercise>())) ?? []
        var exerciseByName: [String: Exercise] = [:]
        for exercise in completedExercises { exerciseByName[exercise.name] = exercise }

        let calendar = Calendar.current
        for history in SeedData.presetHistorySessions {
            guard let dayStart = calendar.date(from: DateComponents(year: 2026, month: history.month, day: history.day)),
                  let startedAt = calendar.date(from: DateComponents(year: 2026, month: history.month, day: history.day, hour: 18))
            else { continue }
            let session = WorkoutSession(
                date: dayStart,
                title: "\(history.month)月\(history.day)日训练",
                sourcePlanNameSnapshot: "历史记录导入",
                startedAt: startedAt
            )
            context.insert(session)
            var cursor = startedAt.addingTimeInterval(8 * 60)
            for (entryIndex, historyExercise) in history.exercises.enumerated() {
                let entry = WorkoutExerciseEntry(
                    exerciseID: exerciseByName[historyExercise.name]?.id,
                    exerciseNameSnapshot: historyExercise.name,
                    primaryMuscleSnapshot: historyExercise.muscle.rawValue,
                    sortOrder: entryIndex,
                    startedAt: cursor
                )
                entry.session = session
                session.entries.append(entry)
                context.insert(entry)
                for (setIndex, setData) in historyExercise.sets.enumerated() {
                    let set = WorkoutSet(
                        setIndex: setIndex, weightKg: setData.0, reps: setData.1,
                        recordedAt: cursor, restSecondsBefore: setIndex == 0 ? nil : 180
                    )
                    set.entry = entry
                    entry.sets.append(set)
                    context.insert(set)
                    cursor = cursor.addingTimeInterval(3 * 60)
                }
                cursor = cursor.addingTimeInterval(2 * 60)
            }
            session.endedAt = cursor
            session.durationSeconds = max(0, Int(cursor.timeIntervalSince(startedAt)))
        }
    }

    private static func matchFood(_ match: String, in foods: [Food]) -> Food? {
        if let exact = foods.first(where: { $0.name == match }) { return exact }
        return foods.first(where: { $0.name.contains(match) })
    }
}

// MARK: - 饮食服务

public enum DietService {
    public static func normalizedDay(_ date: Date) -> Date {
        Calendar.current.startOfDay(for: date)
    }

    @MainActor
    public static func record(for date: Date, mealType: MealType, in context: ModelContext) -> DietRecord {
        let day = normalizedDay(date)
        let raw = mealType.rawValue
        var descriptor = FetchDescriptor<DietRecord>(predicate: #Predicate<DietRecord> { $0.date == day && $0.mealTypeRaw == raw })
        descriptor.fetchLimit = 1
        if let existing = try? context.fetch(descriptor).first {
            return existing
        }
        let created = DietRecord(date: day, mealType: mealType)
        context.insert(created)
        return created
    }

    @MainActor
    public static func mealRecordIfExists(for date: Date, mealType: MealType, in context: ModelContext) -> DietRecord? {
        let day = normalizedDay(date)
        let raw = mealType.rawValue
        var descriptor = FetchDescriptor<DietRecord>(predicate: #Predicate<DietRecord> { $0.date == day && $0.mealTypeRaw == raw })
        descriptor.fetchLimit = 1
        return try? context.fetch(descriptor).first
    }

    @MainActor
    @discardableResult
    public static func addItem(food: Food, grams: Double, date: Date, mealType: MealType, in context: ModelContext) -> DietItem {
        DietItem.add(to: record(for: date, mealType: mealType, in: context), food: food, grams: grams, in: context)
    }

    @MainActor
    @discardableResult
    public static func addRecipe(_ recipe: Recipe, date: Date, mealType: MealType, in context: ModelContext) -> [DietItem] {
        let target = record(for: date, mealType: mealType, in: context)
        var created: [DietItem] = []
        for recipeItem in recipe.items.sorted(by: { $0.sortOrder < $1.sortOrder }) {
            let item = DietItem(
                foodID: recipeItem.foodID, foodSeedID: recipeItem.foodSeedID,
                foodNameSnapshot: recipeItem.foodNameSnapshot,
                categorySnapshot: recipeItem.categorySnapshot,
                measureStateSnapshot: recipeItem.measureStateSnapshot,
                caloriesPer100gSnapshot: recipeItem.caloriesPer100gSnapshot,
                proteinPer100gSnapshot: recipeItem.proteinPer100gSnapshot,
                fatPer100gSnapshot: recipeItem.fatPer100gSnapshot,
                carbsPer100gSnapshot: recipeItem.carbsPer100gSnapshot,
                grams: recipeItem.grams,
                sortOrder: target.items.count + created.count
            )
            item.dietRecord = target
            target.items.append(item)
            context.insert(item)
            created.append(item)
        }
        return created
    }

    @MainActor
    @discardableResult
    public static func copyMeal(fromDate: Date, toDate: Date, mealType: MealType, in context: ModelContext) -> Int {
        guard let source = mealRecordIfExists(for: fromDate, mealType: mealType, in: context) else { return 0 }
        let target = record(for: toDate, mealType: mealType, in: context)
        var count = 0
        for sourceItem in source.items.sorted(by: { $0.sortOrder < $1.sortOrder }) {
            let item = DietItem(
                foodID: sourceItem.foodID, foodSeedID: sourceItem.foodSeedID,
                foodNameSnapshot: sourceItem.foodNameSnapshot,
                categorySnapshot: sourceItem.categorySnapshot,
                measureStateSnapshot: sourceItem.measureStateSnapshot,
                caloriesPer100gSnapshot: sourceItem.caloriesPer100gSnapshot,
                proteinPer100gSnapshot: sourceItem.proteinPer100gSnapshot,
                fatPer100gSnapshot: sourceItem.fatPer100gSnapshot,
                carbsPer100gSnapshot: sourceItem.carbsPer100gSnapshot,
                grams: sourceItem.grams,
                sortOrder: target.items.count + count
            )
            item.dietRecord = target
            target.items.append(item)
            context.insert(item)
            count += 1
        }
        return count
    }

    @MainActor
    public static func dayTotals(date: Date, in context: ModelContext) -> NutritionTotals {
        let day = normalizedDay(date)
        let descriptor = FetchDescriptor<DietRecord>(predicate: #Predicate<DietRecord> { $0.date == day })
        let records = (try? context.fetch(descriptor)) ?? []
        return records.reduce(.zero) { $0 + $1.totals }
    }

    public static func mealTotals(_ record: DietRecord) -> NutritionTotals {
        record.totals
    }
}

private extension DietItem {
    @MainActor
    static func add(to record: DietRecord, food: Food, grams: Double, in context: ModelContext) -> DietItem {
        let item = DietItem(
            foodID: food.id, foodSeedID: food.seedID,
            foodNameSnapshot: food.name, categorySnapshot: food.category,
            measureStateSnapshot: food.measureState,
            caloriesPer100gSnapshot: food.caloriesPer100g,
            proteinPer100gSnapshot: food.proteinPer100g,
            fatPer100gSnapshot: food.fatPer100g,
            carbsPer100gSnapshot: food.carbsPer100g,
            grams: grams, sortOrder: record.items.count
        )
        item.dietRecord = record
        record.items.append(item)
        context.insert(item)
        return item
    }
}

/// 单次训练中某动作的历史汇总点（进步曲线的一个数据点）。
public struct ExerciseHistoryPoint: Identifiable {
    public var id: UUID { sessionID }
    public let sessionID: UUID
    public let date: Date
    public let sessionTitle: String
    /// 当次该动作的最大重量 kg
    public let maxWeightKg: Double
    /// 最大重量组中最高的次数
    public let repsAtMaxWeight: Int
    /// 当次该动作的单组最大次数
    public let maxReps: Int
    /// 当次全部组（按组序号）
    public let sets: [SetPoint]

    public struct SetPoint {
        public let weightKg: Double
        public let reps: Int
        public init(weightKg: Double, reps: Int) {
            self.weightKg = weightKg
            self.reps = reps
        }
    }

    public init(
        sessionID: UUID, date: Date, sessionTitle: String,
        maxWeightKg: Double, repsAtMaxWeight: Int, maxReps: Int, sets: [SetPoint]
    ) {
        self.sessionID = sessionID
        self.date = date
        self.sessionTitle = sessionTitle
        self.maxWeightKg = maxWeightKg
        self.repsAtMaxWeight = repsAtMaxWeight
        self.maxReps = maxReps
        self.sets = sets
    }

    public var setCount: Int { sets.count }
}

// MARK: - 训练服务

public enum WorkoutService {
    /// 新建训练的默认名称：如「12月17日胸部+二头当日训练」（日期 + 部位 + 当日训练）。
    public static func defaultTitle(bodyPart: String, date: Date = Date(), calendar: Calendar = .current) -> String {
        let month = calendar.component(.month, from: date)
        let day = calendar.component(.day, from: date)
        return "\(month)月\(day)日\(bodyPart)当日训练"
    }

    /// 组间休息秒数：上一组记录时间到本组记录时间的差值；无起点或时间未前进时为 nil。
    public static func restSeconds(from: Date?, to: Date) -> Int? {
        guard let from, to > from else { return nil }
        return Int(to.timeIntervalSince(from))
    }

    @MainActor
    public static func startBlank(title: String, in context: ModelContext, now: Date = Date()) -> WorkoutSession {
        let session = WorkoutSession(
            date: Calendar.current.startOfDay(for: now),
            title: title, startedAt: now
        )
        context.insert(session)
        return session
    }

    @MainActor
    @discardableResult
    public static func addExercise(
        to session: WorkoutSession, exercise: Exercise, in context: ModelContext, now: Date = Date()
    ) -> WorkoutExerciseEntry {
        let entry = WorkoutExerciseEntry(
            exerciseID: exercise.id, exerciseNameSnapshot: exercise.name,
            primaryMuscleSnapshot: exercise.primaryMuscle, sortOrder: session.entries.count,
            startedAt: now
        )
        entry.session = session
        session.entries.append(entry)
        context.insert(entry)
        return entry
    }

    @MainActor
    public static func startFromPlanDay(_ day: PlanDay, plan: WorkoutPlan, in context: ModelContext, now: Date = Date()) -> WorkoutSession {
        let session = WorkoutSession(
            date: Calendar.current.startOfDay(for: now),
            title: day.name,
            sourcePlanNameSnapshot: plan.name, sourcePlanDayNameSnapshot: day.name,
            startedAt: now
        )
        context.insert(session)
        for (index, planExercise) in day.planExercises.sorted(by: { $0.sortOrder < $1.sortOrder }).enumerated() {
            let entry = WorkoutExerciseEntry(
                exerciseID: planExercise.exerciseID,
                exerciseNameSnapshot: planExercise.exerciseNameSnapshot,
                primaryMuscleSnapshot: planExercise.primaryMuscleSnapshot,
                sortOrder: index,
                targetRestSeconds: planExercise.restSeconds
                // startedAt 留空：计划动作的计时起点取第一组记录时间，避免把前面动作的时间算进来
            )
            entry.session = session
            session.entries.append(entry)
            context.insert(entry)
            // 不预建组：练完一组记一组，界面按 lastPerformanceSets 自动带出上次同组表现作为建议值。
        }
        return session
    }

    @MainActor
    public static func lastPerformanceSets(exerciseID: UUID?, exerciseName: String, in context: ModelContext) -> [WorkoutSet] {
        let descriptor = FetchDescriptor<WorkoutSession>(
            predicate: #Predicate<WorkoutSession> { $0.endedAt != nil },
            sortBy: [SortDescriptor(\.date, order: .reverse), SortDescriptor(\.startedAt, order: .reverse)]
        )
        let sessions = (try? context.fetch(descriptor)) ?? []
        for session in sessions {
            for entry in session.entries {
                let idMatches = exerciseID != nil && entry.exerciseID == exerciseID
                if idMatches || entry.exerciseNameSnapshot == exerciseName {
                    return entry.sets.sorted(by: { $0.setIndex < $1.setIndex })
                }
            }
        }
        return []
    }

    /// 点“完成本动作”：锁定该动作（不可再变动），结束其计时器——用时定格，
    /// 最后一组记录到完成时刻的休息秒存入 restSecondsAfter（>6 小时视为隔天续练不计）。
    /// 已完成则不重复处理。
    @MainActor
    public static func completeExercise(_ entry: WorkoutExerciseEntry, in context: ModelContext, now: Date = Date()) {
        guard !entry.isCompleted else { return }
        entry.isCompleted = true
        entry.completedAt = now
        let lastRecorded = entry.sets.compactMap(\.recordedAt).max()
        var rest = restSeconds(from: lastRecorded, to: now)
        if let r = rest, r > 6 * 3600 { rest = nil }
        entry.restSecondsAfter = rest
        try? context.save()
    }

    /// 某个动作的历史进步数据：每次已完成训练汇总成一个点（按日期升序），供曲线图使用。
    /// 按 exerciseID 或动作名快照匹配；since 非 nil 时只取该日期之后的训练。
    @MainActor
    public static func exerciseHistory(
        exerciseID: UUID?, exerciseName: String, since: Date?, in context: ModelContext
    ) -> [ExerciseHistoryPoint] {
        let descriptor = FetchDescriptor<WorkoutSession>(
            predicate: #Predicate<WorkoutSession> { $0.endedAt != nil },
            sortBy: [SortDescriptor(\.date), SortDescriptor(\.startedAt)]
        )
        let sessions = (try? context.fetch(descriptor)) ?? []
        var points: [ExerciseHistoryPoint] = []
        for session in sessions {
            if let since, session.date < since { continue }
            // 同一场训练里同名动作可能出现多次，合并其组
            var merged: [WorkoutSet] = []
            for entry in session.entries {
                let idMatches = exerciseID != nil && entry.exerciseID == exerciseID
                if idMatches || entry.exerciseNameSnapshot == exerciseName {
                    merged.append(contentsOf: entry.sets)
                }
            }
            let sets = merged
                .filter { $0.isFilled }
                .sorted(by: { $0.setIndex < $1.setIndex })
            guard !sets.isEmpty else { continue }
            let maxWeight = sets.map(\.weightKg).max() ?? 0
            let repsAtMax = sets.filter { $0.weightKg == maxWeight }.map(\.reps).max() ?? 0
            points.append(ExerciseHistoryPoint(
                sessionID: session.id,
                date: session.date,
                sessionTitle: session.title,
                maxWeightKg: maxWeight,
                repsAtMaxWeight: repsAtMax,
                maxReps: sets.map(\.reps).max() ?? 0,
                sets: sets.map { ExerciseHistoryPoint.SetPoint(weightKg: $0.weightKg, reps: $0.reps) }
            ))
        }
        return points
    }

    @MainActor
    public static func finish(_ session: WorkoutSession, in context: ModelContext, now: Date = Date()) {
        session.endedAt = now
        session.durationSeconds = max(0, Int(now.timeIntervalSince(session.startedAt)))
    }
}
