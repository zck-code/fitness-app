import Foundation

public struct NutritionPer100g: Equatable, Sendable {
    public var calories: Double
    public var protein: Double
    public var fat: Double
    public var carbs: Double

    public init(calories: Double, protein: Double, fat: Double, carbs: Double) {
        self.calories = calories
        self.protein = protein
        self.fat = fat
        self.carbs = carbs
    }
}

public struct NutritionTotals: Equatable, Sendable {
    public var calories: Double
    public var protein: Double
    public var fat: Double
    public var carbs: Double

    public init(calories: Double = 0, protein: Double = 0, fat: Double = 0, carbs: Double = 0) {
        self.calories = calories
        self.protein = protein
        self.fat = fat
        self.carbs = carbs
    }

    public static let zero = NutritionTotals()

    public static func + (lhs: NutritionTotals, rhs: NutritionTotals) -> NutritionTotals {
        NutritionTotals(
            calories: lhs.calories + rhs.calories,
            protein: lhs.protein + rhs.protein,
            fat: lhs.fat + rhs.fat,
            carbs: lhs.carbs + rhs.carbs
        )
    }
}

public enum NutritionMath {
    public static func totals(per100g: NutritionPer100g, grams: Double) -> NutritionTotals {
        let factor = grams / 100.0
        return NutritionTotals(
            calories: per100g.calories * factor,
            protein: per100g.protein * factor,
            fat: per100g.fat * factor,
            carbs: per100g.carbs * factor
        )
    }

    /// 4/4/9 理论热量，只用于一致性提示，不回写任何设定值。
    public static func theoreticalCalories(protein: Double, fat: Double, carbs: Double) -> Double {
        protein * 4 + fat * 9 + carbs * 4
    }

    public static func isInconsistent(calorieTarget: Double, protein: Double, fat: Double, carbs: Double) -> Bool {
        guard calorieTarget > 0 else { return false }
        let theoretical = theoreticalCalories(protein: protein, fat: fat, carbs: carbs)
        return abs(theoretical - calorieTarget) / calorieTarget > 0.15
    }
}

public enum TargetCalculator {
    public static func autoTargets(weightKg: Double) -> (protein: Double, carbs: Double, fat: Double) {
        (protein: weightKg * 2.0, carbs: weightKg * 3.5, fat: weightKg * 0.8)
    }

    public static func volume(weightKg: Double, reps: Int) -> Double {
        weightKg * Double(reps)
    }
}
