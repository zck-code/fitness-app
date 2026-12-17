import XCTest
@testable import FitnessCore

final class NutritionMathTests: XCTestCase {
    func testChickenBreast250g() {
        let per100 = NutritionPer100g(calories: 118, protein: 24.6, fat: 1.9, carbs: 0)
        let t = NutritionMath.totals(per100g: per100, grams: 250)
        XCTAssertEqual(t.calories, 295, accuracy: 0.001)
        XCTAssertEqual(t.protein, 61.5, accuracy: 0.001)
        XCTAssertEqual(t.fat, 4.75, accuracy: 0.001)
        XCTAssertEqual(t.carbs, 0, accuracy: 0.001)
    }

    func testPeanutOil10g() {
        let per100 = NutritionPer100g(calories: 899, protein: 0, fat: 99.8, carbs: 0)
        let t = NutritionMath.totals(per100g: per100, grams: 10)
        XCTAssertEqual(t.calories, 89.9, accuracy: 0.001)
        XCTAssertEqual(t.fat, 9.98, accuracy: 0.001)
    }

    func testTheoreticalCaloriesAndInconsistency() {
        // 85*4 + 60*9 + 330*4 = 340 + 540 + 1320 = 2200
        XCTAssertEqual(NutritionMath.theoreticalCalories(protein: 85, fat: 60, carbs: 330), 2200, accuracy: 0.001)
        XCTAssertFalse(NutritionMath.isInconsistent(calorieTarget: 2200, protein: 85, fat: 60, carbs: 330))
        XCTAssertTrue(NutritionMath.isInconsistent(calorieTarget: 2200, protein: 85, fat: 60, carbs: 500))
        XCTAssertFalse(NutritionMath.isInconsistent(calorieTarget: 0, protein: 85, fat: 60, carbs: 330))
    }

    func testAutoTargetsAndVolume() {
        let targets = TargetCalculator.autoTargets(weightKg: 70)
        XCTAssertEqual(targets.protein, 140, accuracy: 0.001)
        XCTAssertEqual(targets.carbs, 245, accuracy: 0.001)
        XCTAssertEqual(targets.fat, 56, accuracy: 0.001)
        XCTAssertEqual(TargetCalculator.volume(weightKg: 50, reps: 10), 500, accuracy: 0.001)
    }

    func testTotalsAddition() {
        let a = NutritionTotals(calories: 100, protein: 10, fat: 5, carbs: 20)
        let b = NutritionTotals(calories: 50, protein: 5, fat: 2, carbs: 10)
        XCTAssertEqual(a + b, NutritionTotals(calories: 150, protein: 15, fat: 7, carbs: 30))
    }
}
