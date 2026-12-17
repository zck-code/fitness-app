import Foundation

public struct PresetExercise: Sendable {
    public var name: String
    public var muscle: MuscleGroup
    public var equipment: String?

    public init(name: String, muscle: MuscleGroup, equipment: String? = nil) {
        self.name = name
        self.muscle = muscle
        self.equipment = equipment
    }
}

public struct PresetRecipeItem: Sendable {
    /// 食物名匹配关键字：先精确匹配，再取第一个包含关键字的食物。
    public var foodMatch: String
    public var grams: Double

    public init(foodMatch: String, grams: Double) {
        self.foodMatch = foodMatch
        self.grams = grams
    }
}

public struct PresetRecipe: Sendable {
    public var name: String
    public var suggestedMealType: MealType
    public var notes: String?
    public var items: [PresetRecipeItem]

    public init(name: String, suggestedMealType: MealType, notes: String? = nil, items: [PresetRecipeItem]) {
        self.name = name
        self.suggestedMealType = suggestedMealType
        self.notes = notes
        self.items = items
    }
}

/// 历史训练种子：用户 2026 年 11–12 月的真实训练记录（每组：重量kg × 次数）。
public struct PresetHistoryExercise {
    public var name: String
    public var muscle: MuscleGroup
    public var sets: [(Double, Int)]

    public init(_ name: String, _ muscle: MuscleGroup, _ sets: [(Double, Int)]) {
        self.name = name
        self.muscle = muscle
        self.sets = sets
    }
}

public struct PresetHistorySession {
    public var month: Int
    public var day: Int
    public var exercises: [PresetHistoryExercise]

    public init(month: Int, day: Int, exercises: [PresetHistoryExercise]) {
        self.month = month
        self.day = day
        self.exercises = exercises
    }
}

public enum SeedData {
    /// PRD 4.1 预置动作清单，共 20 个。
    public static let presetExercises: [PresetExercise] = [
        PresetExercise(name: "器械肩推", muscle: .delts, equipment: "器械"),
        PresetExercise(name: "哑铃侧平举", muscle: .delts, equipment: "哑铃"),
        PresetExercise(name: "反向蝴蝶机", muscle: .delts, equipment: "蝴蝶机"),
        PresetExercise(name: "前平举", muscle: .delts),

        PresetExercise(name: "上斜卧推", muscle: .chest),
        PresetExercise(name: "器械坐姿推胸", muscle: .chest, equipment: "器械"),
        PresetExercise(name: "飞鸟机夹胸", muscle: .chest, equipment: "飞鸟机"),
        PresetExercise(name: "下斜卧推", muscle: .chest),
        PresetExercise(name: "器械下胸推", muscle: .chest, equipment: "器械"),

        PresetExercise(name: "高位下拉", muscle: .back),
        PresetExercise(name: "坐姿绳索划船", muscle: .back, equipment: "绳索"),
        PresetExercise(name: "直臂下压", muscle: .back, equipment: "绳索"),

        PresetExercise(name: "坐姿直杆弯举", muscle: .biceps, equipment: "直杆"),
        PresetExercise(name: "绳索弯举", muscle: .biceps, equipment: "绳索"),
        PresetExercise(name: "绳索锤式弯举", muscle: .biceps, equipment: "绳索"),

        PresetExercise(name: "绳索颈后臂屈伸", muscle: .triceps, equipment: "绳索"),
        PresetExercise(name: "直杆下压", muscle: .triceps, equipment: "直杆"),

        PresetExercise(name: "掌心朝上腕弯举", muscle: .forearms),
        PresetExercise(name: "掌心朝下腕弯举", muscle: .forearms),

        PresetExercise(name: "坐姿器械卷腹", muscle: .abs, equipment: "器械")
    ]

    /// PRD 6.5 用户食谱模板。鸡蛋按约 50g 可食部/个折算（2个 = 100g），紫米为干重。
    public static let presetRecipes: [PresetRecipe] = [
        PresetRecipe(
            name: "午餐A：紫薯版本", suggestedMealType: .lunch,
            notes: "鸡蛋 2个（约100g，可食部）",
            items: [
                PresetRecipeItem(foodMatch: "鸡蛋（全蛋）", grams: 100),
                PresetRecipeItem(foodMatch: "鸡腿肉", grams: 200),
                PresetRecipeItem(foodMatch: "西兰花", grams: 250),
                PresetRecipeItem(foodMatch: "紫薯", grams: 570)
            ]
        ),
        PresetRecipe(
            name: "晚餐A：紫薯版本", suggestedMealType: .dinner,
            notes: "鸡蛋 2个（约100g，可食部）",
            items: [
                PresetRecipeItem(foodMatch: "鸡胸肉", grams: 250),
                PresetRecipeItem(foodMatch: "青椒", grams: 200),
                PresetRecipeItem(foodMatch: "鸡蛋（全蛋）", grams: 100),
                PresetRecipeItem(foodMatch: "紫薯", grams: 550)
            ]
        ),
        PresetRecipe(
            name: "午餐B：紫米版本", suggestedMealType: .lunch,
            notes: "紫米为干重；鸡蛋 2个（约100g，可食部）；食用油按花生油 10g，油品种可改",
            items: [
                PresetRecipeItem(foodMatch: "鸡蛋（全蛋）", grams: 100),
                PresetRecipeItem(foodMatch: "鸡腿肉", grams: 200),
                PresetRecipeItem(foodMatch: "西兰花", grams: 250),
                PresetRecipeItem(foodMatch: "紫米", grams: 140),
                PresetRecipeItem(foodMatch: "花生油", grams: 10)
            ]
        ),
        PresetRecipe(
            name: "晚餐B：紫米版本", suggestedMealType: .dinner,
            notes: "紫米为干重；鸡蛋 2个（约100g，可食部）；食用油按花生油 10g，油品种可改",
            items: [
                PresetRecipeItem(foodMatch: "鸡胸肉", grams: 250),
                PresetRecipeItem(foodMatch: "青椒", grams: 200),
                PresetRecipeItem(foodMatch: "鸡蛋（全蛋）", grams: 100),
                PresetRecipeItem(foodMatch: "紫米", grams: 140),
                PresetRecipeItem(foodMatch: "花生油", grams: 10)
            ]
        )
    ]

    /// 用户历史训练（2026-11-26 至 2026-12-16，共 14 次）。动作名已对应预置库标准名；
    /// 原始记录里个别模糊处按常规折算：重量区间按先后分配组数、次数区间取中间值、
    /// 未注明次数的一组按当天该动作常见次数。全部导入后仍可在 App 里逐组修改。
    public static let presetHistorySessions: [PresetHistorySession] = [
        PresetHistorySession(month: 11, day: 26, exercises: [
            PresetHistoryExercise("器械肩推", .delts, [(30, 10), (30, 10), (30, 10), (25, 10), (25, 10)]),
            PresetHistoryExercise("哑铃侧平举", .delts, [(6, 12), (6, 12), (6, 12), (4, 12), (4, 12)]),
        ]),
        PresetHistorySession(month: 11, day: 28, exercises: [
            PresetHistoryExercise("上斜卧推", .chest, [(25, 12), (25, 12), (25, 12), (25, 12), (25, 12), (25, 12), (25, 12)]),
            PresetHistoryExercise("下斜卧推", .chest, [(40, 10), (40, 10), (40, 10), (40, 10), (40, 10)]),
            PresetHistoryExercise("飞鸟机夹胸", .chest, [(25, 12), (25, 12), (25, 12)]),
            PresetHistoryExercise("坐姿直杆弯举", .biceps, [(20, 12), (20, 12), (20, 12)]),
            PresetHistoryExercise("绳索锤式弯举", .biceps, [(10, 12)]),
        ]),
        PresetHistorySession(month: 11, day: 29, exercises: [
            PresetHistoryExercise("高位下拉", .back, [(60, 10), (60, 10), (60, 10), (60, 10), (60, 7), (60, 7)]),
            PresetHistoryExercise("坐姿绳索划船", .back, [(40, 10), (40, 10), (40, 10), (40, 10), (40, 10), (40, 10)]),
            PresetHistoryExercise("绳索颈后臂屈伸", .triceps, [(15, 12), (15, 12), (15, 12), (15, 12)]),
            PresetHistoryExercise("直杆下压", .triceps, [(15, 12), (15, 12), (15, 12), (15, 12)]),
            PresetHistoryExercise("反向蝴蝶机", .delts, [(15, 12), (15, 12), (15, 12), (15, 12)]),
            PresetHistoryExercise("坐姿器械卷腹", .abs, [(15, 15), (15, 15), (15, 15), (15, 15)]),
        ]),
        PresetHistorySession(month: 11, day: 30, exercises: [
            PresetHistoryExercise("器械肩推", .delts, [(30, 10), (30, 10), (30, 10), (30, 10), (25, 10), (25, 10)]),
            PresetHistoryExercise("反向蝴蝶机", .delts, [(15, 14), (15, 14), (15, 14), (15, 14)]),
            PresetHistoryExercise("哑铃侧平举", .delts, [(4, 14), (4, 14), (4, 14), (4, 14), (4, 14), (4, 14)]),
            PresetHistoryExercise("前平举", .delts, [(10, 12), (10, 12), (10, 12)]),
        ]),
        PresetHistorySession(month: 12, day: 1, exercises: [
            PresetHistoryExercise("上斜卧推", .chest, [(30, 10), (30, 10), (30, 10), (30, 10), (30, 10), (30, 10), (30, 10)]),
            PresetHistoryExercise("飞鸟机夹胸", .chest, [(30, 12), (30, 12), (30, 12), (30, 12), (30, 12)]),
            PresetHistoryExercise("器械坐姿推胸", .chest, [(45, 10), (45, 10), (45, 10), (45, 10), (45, 10)]),
            PresetHistoryExercise("坐姿直杆弯举", .biceps, [(25, 10), (25, 10), (25, 8), (25, 8)]),
            PresetHistoryExercise("绳索弯举", .biceps, [(15, 12), (15, 12), (15, 12), (15, 12)]),
        ]),
        PresetHistorySession(month: 12, day: 2, exercises: [
            PresetHistoryExercise("高位下拉", .back, [(60, 10), (60, 10), (60, 10), (60, 10), (60, 10), (60, 10), (60, 10)]),
            PresetHistoryExercise("坐姿绳索划船", .back, [(45, 10), (45, 10), (45, 10), (45, 10), (45, 10), (45, 10), (45, 10)]),
            PresetHistoryExercise("绳索颈后臂屈伸", .triceps, [(20, 12), (20, 12), (20, 12), (20, 12), (20, 12)]),
            PresetHistoryExercise("直臂下压", .back, [(20, 12), (20, 12), (20, 12)]),
        ]),
        PresetHistorySession(month: 12, day: 5, exercises: [
            PresetHistoryExercise("器械肩推", .delts, [(30, 10), (30, 10), (30, 10), (30, 10), (30, 10), (30, 10)]),
            PresetHistoryExercise("哑铃侧平举", .delts, [(4, 14), (4, 14), (4, 14), (4, 14), (4, 14), (4, 14)]),
            PresetHistoryExercise("反向蝴蝶机", .delts, [(20, 10), (20, 10), (20, 10), (20, 10)]),
            PresetHistoryExercise("坐姿器械卷腹", .abs, [(20, 14), (20, 14), (20, 14), (20, 14)]),
        ]),
        PresetHistorySession(month: 12, day: 8, exercises: [
            PresetHistoryExercise("上斜卧推", .chest, [(35, 10), (35, 10), (35, 10), (35, 10), (35, 10), (35, 10), (35, 10)]),
            PresetHistoryExercise("飞鸟机夹胸", .chest, [(40, 12), (40, 12), (40, 12), (40, 12)]),
            PresetHistoryExercise("器械坐姿推胸", .chest, [(55, 9), (55, 9), (55, 9), (55, 9), (55, 9)]),
            PresetHistoryExercise("坐姿直杆弯举", .biceps, [(30, 8), (30, 8), (30, 5), (30, 5)]),
            PresetHistoryExercise("绳索锤式弯举", .biceps, [(20, 8), (20, 8), (20, 8), (20, 8)]),
            PresetHistoryExercise("反向蝴蝶机", .delts, [(25, 10), (25, 10), (25, 10)]),
        ]),
        PresetHistorySession(month: 12, day: 9, exercises: [
            PresetHistoryExercise("高位下拉", .back, [(65, 10), (65, 10), (65, 10), (65, 10), (65, 10), (65, 10), (65, 10)]),
            PresetHistoryExercise("坐姿绳索划船", .back, [(50, 10), (50, 10), (50, 10), (50, 10), (50, 10), (50, 10), (50, 10)]),
            PresetHistoryExercise("绳索颈后臂屈伸", .triceps, [(25, 10), (25, 10), (25, 10), (25, 10)]),
            PresetHistoryExercise("直杆下压", .triceps, [(20, 10), (20, 10), (20, 10), (20, 10)]),
            PresetHistoryExercise("坐姿器械卷腹", .abs, [(25, 9), (25, 9), (25, 9)]),
        ]),
        PresetHistorySession(month: 12, day: 10, exercises: [
            PresetHistoryExercise("器械肩推", .delts, [(35, 10), (35, 10), (35, 10), (35, 10), (35, 8), (35, 8)]),
            PresetHistoryExercise("反向蝴蝶机", .delts, [(25, 12), (25, 12), (25, 12), (25, 12)]),
            PresetHistoryExercise("哑铃侧平举", .delts, [(4, 14), (4, 14), (4, 14), (4, 14), (4, 14), (4, 14), (4, 14)]),
        ]),
        PresetHistorySession(month: 12, day: 12, exercises: [
            PresetHistoryExercise("上斜卧推", .chest, [(40, 10), (40, 10), (40, 10), (40, 10), (40, 10), (40, 10)]),
            PresetHistoryExercise("飞鸟机夹胸", .chest, [(45, 10), (45, 10), (45, 10), (45, 9)]),
            PresetHistoryExercise("器械下胸推", .chest, [(60, 10), (60, 10), (60, 9), (60, 9), (60, 9)]),
            PresetHistoryExercise("坐姿直杆弯举", .biceps, [(30, 8), (30, 8), (30, 7), (30, 7)]),
            PresetHistoryExercise("绳索锤式弯举", .biceps, [(25, 8), (25, 8), (25, 8), (25, 10)]),
            PresetHistoryExercise("坐姿器械卷腹", .abs, [(20, 14), (20, 14), (20, 14), (20, 14)]),
        ]),
        PresetHistorySession(month: 12, day: 13, exercises: [
            PresetHistoryExercise("高位下拉", .back, [(65, 10), (65, 10), (65, 10), (65, 10), (65, 10), (70, 10), (70, 10)]),
            PresetHistoryExercise("坐姿绳索划船", .back, [(55, 10), (55, 10), (55, 10), (55, 10), (55, 10), (55, 10), (55, 10)]),
            PresetHistoryExercise("绳索颈后臂屈伸", .triceps, [(30, 9), (30, 9), (30, 10), (30, 9)]),
            PresetHistoryExercise("直杆下压", .triceps, [(25, 10), (30, 10), (30, 10), (30, 10)]),
        ]),
        PresetHistorySession(month: 12, day: 14, exercises: [
            PresetHistoryExercise("器械肩推", .delts, [(40, 10), (40, 10), (40, 10), (40, 8), (40, 8), (40, 7)]),
            PresetHistoryExercise("哑铃侧平举", .delts, [(6, 12), (6, 12), (6, 12), (6, 12), (6, 12), (6, 12)]),
            PresetHistoryExercise("反向蝴蝶机", .delts, [(25, 12), (25, 12), (25, 11), (25, 10), (25, 11)]),
            PresetHistoryExercise("坐姿器械卷腹", .abs, [(20, 14), (20, 14), (20, 14), (20, 14)]),
        ]),
        PresetHistorySession(month: 12, day: 16, exercises: [
            PresetHistoryExercise("上斜卧推", .chest, [(42.5, 10), (45, 10), (45, 10), (50, 10), (50, 10), (50, 10), (50, 10)]),
            PresetHistoryExercise("飞鸟机夹胸", .chest, [(45, 12), (50, 10), (50, 10), (50, 10)]),
            PresetHistoryExercise("器械下胸推", .chest, [(65, 10), (70, 10), (70, 9), (70, 8), (70, 6)]),
            PresetHistoryExercise("坐姿直杆弯举", .biceps, [(30, 10), (35, 8), (35, 7), (35, 5)]),
            PresetHistoryExercise("绳索锤式弯举", .biceps, [(30, 8), (30, 8), (30, 8), (30, 8)]),
            PresetHistoryExercise("坐姿器械卷腹", .abs, [(22.5, 14), (22.5, 14), (22.5, 12), (22.5, 10), (22.5, 10)]),
        ]),
    ]
}
