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
}
