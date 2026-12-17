import Foundation
import SwiftData

public enum FitnessSchema {
    public static var allModels: [any PersistentModel.Type] {
        [
            Exercise.self, WorkoutPlan.self, PlanDay.self, PlanExercise.self,
            WorkoutSession.self, WorkoutExerciseEntry.self, WorkoutSet.self,
            Food.self, DietRecord.self, DietItem.self,
            Recipe.self, RecipeItem.self, BodyMeasurement.self, UserSettings.self
        ]
    }
}

// MARK: - 动作库

@Model
public final class Exercise {
    @Attribute(.unique) public var id: UUID
    public var name: String
    public var primaryMuscle: String
    public var secondaryMuscles: [String]
    public var equipment: String?
    public var exerciseType: String?
    public var notes: String?
    public var isCustom: Bool
    public var createdAt: Date

    public init(
        id: UUID = UUID(), name: String, primaryMuscle: String,
        secondaryMuscles: [String] = [], equipment: String? = nil,
        exerciseType: String? = nil, notes: String? = nil,
        isCustom: Bool = false, createdAt: Date = Date()
    ) {
        self.id = id
        self.name = name
        self.primaryMuscle = primaryMuscle
        self.secondaryMuscles = secondaryMuscles
        self.equipment = equipment
        self.exerciseType = exerciseType
        self.notes = notes
        self.isCustom = isCustom
        self.createdAt = createdAt
    }
}

// MARK: - 训练计划模板

@Model
public final class WorkoutPlan {
    @Attribute(.unique) public var id: UUID
    public var name: String
    public var goalNote: String?
    public var sortOrder: Int
    public var createdAt: Date
    @Relationship(deleteRule: .cascade, inverse: \PlanDay.plan)
    public var days: [PlanDay] = []

    public init(id: UUID = UUID(), name: String, goalNote: String? = nil, sortOrder: Int = 0, createdAt: Date = Date()) {
        self.id = id
        self.name = name
        self.goalNote = goalNote
        self.sortOrder = sortOrder
        self.createdAt = createdAt
    }
}

@Model
public final class PlanDay {
    @Attribute(.unique) public var id: UUID
    public var name: String
    public var sortOrder: Int
    public var isRestDay: Bool
    public var weekday: Int?
    public var plan: WorkoutPlan?
    @Relationship(deleteRule: .cascade, inverse: \PlanExercise.planDay)
    public var planExercises: [PlanExercise] = []

    public init(id: UUID = UUID(), name: String, sortOrder: Int = 0, isRestDay: Bool = false, weekday: Int? = nil) {
        self.id = id
        self.name = name
        self.sortOrder = sortOrder
        self.isRestDay = isRestDay
        self.weekday = weekday
    }
}

@Model
public final class PlanExercise {
    @Attribute(.unique) public var id: UUID
    public var exerciseID: UUID?
    public var exerciseNameSnapshot: String
    public var primaryMuscleSnapshot: String
    public var targetSets: Int
    public var targetRepsMin: Int?
    public var targetRepsMax: Int?
    public var targetWeightKg: Double?
    public var restSeconds: Int?
    public var notes: String?
    public var sortOrder: Int
    public var planDay: PlanDay?

    public init(
        id: UUID = UUID(), exerciseID: UUID? = nil,
        exerciseNameSnapshot: String, primaryMuscleSnapshot: String,
        targetSets: Int = 3, targetRepsMin: Int? = nil, targetRepsMax: Int? = nil,
        targetWeightKg: Double? = nil, restSeconds: Int? = nil, notes: String? = nil,
        sortOrder: Int = 0
    ) {
        self.id = id
        self.exerciseID = exerciseID
        self.exerciseNameSnapshot = exerciseNameSnapshot
        self.primaryMuscleSnapshot = primaryMuscleSnapshot
        self.targetSets = targetSets
        self.targetRepsMin = targetRepsMin
        self.targetRepsMax = targetRepsMax
        self.targetWeightKg = targetWeightKg
        self.restSeconds = restSeconds
        self.notes = notes
        self.sortOrder = sortOrder
    }
}

// MARK: - 训练记录

@Model
public final class WorkoutSession {
    @Attribute(.unique) public var id: UUID
    public var date: Date
    public var title: String
    public var sourcePlanNameSnapshot: String?
    public var sourcePlanDayNameSnapshot: String?
    public var startedAt: Date
    public var endedAt: Date?
    public var durationSeconds: Int?
    public var notes: String?
    @Relationship(deleteRule: .cascade, inverse: \WorkoutExerciseEntry.session)
    public var entries: [WorkoutExerciseEntry] = []

    public init(
        id: UUID = UUID(), date: Date, title: String,
        sourcePlanNameSnapshot: String? = nil, sourcePlanDayNameSnapshot: String? = nil,
        startedAt: Date, endedAt: Date? = nil, durationSeconds: Int? = nil, notes: String? = nil
    ) {
        self.id = id
        self.date = date
        self.title = title
        self.sourcePlanNameSnapshot = sourcePlanNameSnapshot
        self.sourcePlanDayNameSnapshot = sourcePlanDayNameSnapshot
        self.startedAt = startedAt
        self.endedAt = endedAt
        self.durationSeconds = durationSeconds
        self.notes = notes
    }

    public var totalVolume: Double {
        entries.flatMap(\.sets).reduce(0) { $0 + $1.weightKg * Double($1.reps) }
    }

    public var totalSets: Int {
        entries.reduce(0) { $0 + $1.sets.count }
    }

    public var isFinished: Bool { endedAt != nil }
}

@Model
public final class WorkoutExerciseEntry {
    @Attribute(.unique) public var id: UUID
    public var exerciseID: UUID?
    public var exerciseNameSnapshot: String
    public var primaryMuscleSnapshot: String
    public var sortOrder: Int
    /// 从计划开始时带入的目标组间休息秒数（仅计划来源有），用于休息计时提示。
    public var targetRestSeconds: Int?
    /// 动作加入训练的时间（动作计时起点）；旧数据为 nil。
    public var startedAt: Date?
    /// 点“完成本动作”后锁定：不可再改组或增删，计时器定格。
    public var isCompleted: Bool = false
    public var completedAt: Date?
    /// 最后一组记录到点“完成本动作”之间的休息秒数（>6 小时不计）；无记录组为 nil。
    public var restSecondsAfter: Int?
    public var session: WorkoutSession?
    @Relationship(deleteRule: .cascade, inverse: \WorkoutSet.entry)
    public var sets: [WorkoutSet] = []

    public init(
        id: UUID = UUID(), exerciseID: UUID? = nil,
        exerciseNameSnapshot: String, primaryMuscleSnapshot: String, sortOrder: Int = 0,
        targetRestSeconds: Int? = nil, startedAt: Date? = nil,
        isCompleted: Bool = false, completedAt: Date? = nil, restSecondsAfter: Int? = nil
    ) {
        self.id = id
        self.exerciseID = exerciseID
        self.exerciseNameSnapshot = exerciseNameSnapshot
        self.primaryMuscleSnapshot = primaryMuscleSnapshot
        self.sortOrder = sortOrder
        self.targetRestSeconds = targetRestSeconds
        self.startedAt = startedAt
        self.isCompleted = isCompleted
        self.completedAt = completedAt
        self.restSecondsAfter = restSecondsAfter
    }

    /// 动作总用时（完成时间 − 计时起点）；起点为加入训练时间，计划动作则取第一组记录时间。
    /// 未完成或无起点数据为 nil。
    public var durationSeconds: Int? {
        let start = startedAt ?? sets.compactMap(\.recordedAt).min()
        guard let start, let completedAt, completedAt > start else { return nil }
        return Int(completedAt.timeIntervalSince(start))
    }

    public var volume: Double {
        sets.reduce(0) { $0 + $1.weightKg * Double($1.reps) }
    }
}

@Model
public final class WorkoutSet {
    @Attribute(.unique) public var id: UUID
    public var setIndex: Int
    public var weightKg: Double
    public var reps: Int
    public var notes: String?
    /// 点“完成本组并记录”的时间点；用于组间休息计时。
    public var recordedAt: Date?
    /// 本组前的组间休息秒数（上一组记录时间 → 本组记录时间的差值）；第一组或旧数据为 nil。
    public var restSecondsBefore: Int?
    public var entry: WorkoutExerciseEntry?

    public init(id: UUID = UUID(), setIndex: Int, weightKg: Double, reps: Int, notes: String? = nil, recordedAt: Date? = nil, restSecondsBefore: Int? = nil) {
        self.id = id
        self.setIndex = setIndex
        self.weightKg = weightKg
        self.reps = reps
        self.notes = notes
        self.recordedAt = recordedAt
        self.restSecondsBefore = restSecondsBefore
    }

    public var volume: Double { weightKg * Double(reps) }
    /// 未录入的组以 0/0 表示，UI 层据此呈现“待录入”。
    public var isFilled: Bool { weightKg > 0 || reps > 0 }
}

// MARK: - 食物库

@Model
public final class Food {
    @Attribute(.unique) public var id: UUID
    public var seedID: String?
    public var name: String
    public var category: String
    public var caloriesPer100g: Double
    public var proteinPer100g: Double
    public var fatPer100g: Double
    public var carbsPer100g: Double
    public var fiberPer100g: Double?
    public var sodiumPer100g: Double?
    public var measureState: String
    public var credibility: String
    public var sourceNote: String
    public var referenceSource: String
    public var sourceURL: String?
    public var macroStatus: String
    public var macroNote: String
    public var isCustom: Bool
    public var isFavorite: Bool
    public var createdAt: Date

    public init(
        id: UUID = UUID(), seedID: String? = nil, name: String, category: String,
        caloriesPer100g: Double, proteinPer100g: Double, fatPer100g: Double, carbsPer100g: Double,
        fiberPer100g: Double? = nil, sodiumPer100g: Double? = nil,
        measureState: String = "", credibility: String = "", sourceNote: String = "",
        referenceSource: String = "", sourceURL: String? = nil,
        macroStatus: String = "", macroNote: String = "",
        isCustom: Bool = false, isFavorite: Bool = false, createdAt: Date = Date()
    ) {
        self.id = id
        self.seedID = seedID
        self.name = name
        self.category = category
        self.caloriesPer100g = caloriesPer100g
        self.proteinPer100g = proteinPer100g
        self.fatPer100g = fatPer100g
        self.carbsPer100g = carbsPer100g
        self.fiberPer100g = fiberPer100g
        self.sodiumPer100g = sodiumPer100g
        self.measureState = measureState
        self.credibility = credibility
        self.sourceNote = sourceNote
        self.referenceSource = referenceSource
        self.sourceURL = sourceURL
        self.macroStatus = macroStatus
        self.macroNote = macroNote
        self.isCustom = isCustom
        self.isFavorite = isFavorite
        self.createdAt = createdAt
    }

    public var per100g: NutritionPer100g {
        NutritionPer100g(calories: caloriesPer100g, protein: proteinPer100g, fat: fatPer100g, carbs: carbsPer100g)
    }
}

// MARK: - 每日饮食（快照）

@Model
public final class DietRecord {
    @Attribute(.unique) public var id: UUID
    public var date: Date
    public var mealTypeRaw: String
    @Relationship(deleteRule: .cascade, inverse: \DietItem.dietRecord)
    public var items: [DietItem] = []

    public init(id: UUID = UUID(), date: Date, mealType: MealType) {
        self.id = id
        self.date = date
        self.mealTypeRaw = mealType.rawValue
    }

    public var mealType: MealType {
        MealType(rawValue: mealTypeRaw) ?? .breakfast
    }

    public var totals: NutritionTotals {
        items.reduce(.zero) { $0 + $1.totals }
    }
}

@Model
public final class DietItem {
    @Attribute(.unique) public var id: UUID
    public var foodID: UUID?
    public var foodSeedID: String?
    public var foodNameSnapshot: String
    public var categorySnapshot: String
    public var measureStateSnapshot: String
    public var caloriesPer100gSnapshot: Double
    public var proteinPer100gSnapshot: Double
    public var fatPer100gSnapshot: Double
    public var carbsPer100gSnapshot: Double
    public var grams: Double
    public var sortOrder: Int
    public var createdAt: Date
    public var dietRecord: DietRecord?

    public init(
        id: UUID = UUID(), foodID: UUID? = nil, foodSeedID: String? = nil,
        foodNameSnapshot: String, categorySnapshot: String = "", measureStateSnapshot: String = "",
        caloriesPer100gSnapshot: Double, proteinPer100gSnapshot: Double,
        fatPer100gSnapshot: Double, carbsPer100gSnapshot: Double,
        grams: Double, sortOrder: Int = 0, createdAt: Date = Date()
    ) {
        self.id = id
        self.foodID = foodID
        self.foodSeedID = foodSeedID
        self.foodNameSnapshot = foodNameSnapshot
        self.categorySnapshot = categorySnapshot
        self.measureStateSnapshot = measureStateSnapshot
        self.caloriesPer100gSnapshot = caloriesPer100gSnapshot
        self.proteinPer100gSnapshot = proteinPer100gSnapshot
        self.fatPer100gSnapshot = fatPer100gSnapshot
        self.carbsPer100gSnapshot = carbsPer100gSnapshot
        self.grams = grams
        self.sortOrder = sortOrder
        self.createdAt = createdAt
    }

    public var per100gSnapshot: NutritionPer100g {
        NutritionPer100g(
            calories: caloriesPer100gSnapshot, protein: proteinPer100gSnapshot,
            fat: fatPer100gSnapshot, carbs: carbsPer100gSnapshot
        )
    }

    public var totals: NutritionTotals {
        NutritionMath.totals(per100g: per100gSnapshot, grams: grams)
    }
}

// MARK: - 食谱（快照）

@Model
public final class Recipe {
    @Attribute(.unique) public var id: UUID
    public var name: String
    public var suggestedMealTypeRaw: String?
    public var notes: String?
    public var createdAt: Date
    @Relationship(deleteRule: .cascade, inverse: \RecipeItem.recipe)
    public var items: [RecipeItem] = []

    public init(id: UUID = UUID(), name: String, suggestedMealType: MealType? = nil, notes: String? = nil, createdAt: Date = Date()) {
        self.id = id
        self.name = name
        self.suggestedMealTypeRaw = suggestedMealType?.rawValue
        self.notes = notes
        self.createdAt = createdAt
    }

    public var suggestedMealType: MealType? {
        suggestedMealTypeRaw.flatMap(MealType.init(rawValue:))
    }

    public var totals: NutritionTotals {
        items.reduce(.zero) { $0 + $1.totals }
    }
}

@Model
public final class RecipeItem {
    @Attribute(.unique) public var id: UUID
    public var foodID: UUID?
    public var foodSeedID: String?
    public var foodNameSnapshot: String
    public var categorySnapshot: String
    public var measureStateSnapshot: String
    public var caloriesPer100gSnapshot: Double
    public var proteinPer100gSnapshot: Double
    public var fatPer100gSnapshot: Double
    public var carbsPer100gSnapshot: Double
    public var grams: Double
    public var sortOrder: Int
    public var recipe: Recipe?

    public init(
        id: UUID = UUID(), foodID: UUID? = nil, foodSeedID: String? = nil,
        foodNameSnapshot: String, categorySnapshot: String = "", measureStateSnapshot: String = "",
        caloriesPer100gSnapshot: Double, proteinPer100gSnapshot: Double,
        fatPer100gSnapshot: Double, carbsPer100gSnapshot: Double,
        grams: Double, sortOrder: Int = 0
    ) {
        self.id = id
        self.foodID = foodID
        self.foodSeedID = foodSeedID
        self.foodNameSnapshot = foodNameSnapshot
        self.categorySnapshot = categorySnapshot
        self.measureStateSnapshot = measureStateSnapshot
        self.caloriesPer100gSnapshot = caloriesPer100gSnapshot
        self.proteinPer100gSnapshot = proteinPer100gSnapshot
        self.fatPer100gSnapshot = fatPer100gSnapshot
        self.carbsPer100gSnapshot = carbsPer100gSnapshot
        self.grams = grams
        self.sortOrder = sortOrder
    }

    public var per100gSnapshot: NutritionPer100g {
        NutritionPer100g(
            calories: caloriesPer100gSnapshot, protein: proteinPer100gSnapshot,
            fat: fatPer100gSnapshot, carbs: carbsPer100gSnapshot
        )
    }

    public var totals: NutritionTotals {
        NutritionMath.totals(per100g: per100gSnapshot, grams: grams)
    }
}

// MARK: - 身体数据

@Model
public final class BodyMeasurement {
    @Attribute(.unique) public var id: UUID
    public var date: Date
    public var metricRaw: String
    public var value: Double
    public var notes: String?

    public init(id: UUID = UUID(), date: Date = Date(), metric: BodyMetric, value: Double, notes: String? = nil) {
        self.id = id
        self.date = date
        self.metricRaw = metric.rawValue
        self.value = value
        self.notes = notes
    }

    public var metric: BodyMetric {
        BodyMetric(rawValue: metricRaw) ?? .weight
    }

    public var unit: String { metric.unit }
}

// MARK: - 个人设置（单例行）

@Model
public final class UserSettings {
    @Attribute(.unique) public var id: UUID
    public var heightCm: Double?
    public var age: Int?
    public var trainingGoal: String
    public var calorieTargetKcal: Double
    public var targetModeRaw: String
    public var manualProteinG: Double?
    public var manualCarbsG: Double?
    public var manualFatG: Double?
    public var manualCalorieKcal: Double?
    public var seedImportCompletedVersion: Int
    /// 历史训练数据（用户 2026 年 11–12 月记录）导入版本，0 表示未导入。
    public var historyImportVersion: Int = 0

    public init(
        id: UUID = UUID(), heightCm: Double? = nil, age: Int? = nil,
        trainingGoal: String = "", calorieTargetKcal: Double = 2200,
        targetMode: TargetMode = .autoByWeight,
        manualProteinG: Double? = nil, manualCarbsG: Double? = nil,
        manualFatG: Double? = nil, manualCalorieKcal: Double? = nil,
        seedImportCompletedVersion: Int = 0, historyImportVersion: Int = 0
    ) {
        self.id = id
        self.heightCm = heightCm
        self.age = age
        self.trainingGoal = trainingGoal
        self.calorieTargetKcal = calorieTargetKcal
        self.targetModeRaw = targetMode.rawValue
        self.manualProteinG = manualProteinG
        self.manualCarbsG = manualCarbsG
        self.manualFatG = manualFatG
        self.manualCalorieKcal = manualCalorieKcal
        self.seedImportCompletedVersion = seedImportCompletedVersion
        self.historyImportVersion = historyImportVersion
    }

    public var targetMode: TargetMode {
        get { TargetMode(rawValue: targetModeRaw) ?? .autoByWeight }
        set { targetModeRaw = newValue.rawValue }
    }
}
