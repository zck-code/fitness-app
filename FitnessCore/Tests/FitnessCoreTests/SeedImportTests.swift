import XCTest
@testable import FitnessCore

final class SeedImportTests: XCTestCase {
    func testFlexibleNumberDecoding() throws {
        let json = """
        [
          {"seedID":"food_001","name":"字符串热量","category":"谷物与主食","caloriesPer100g":"346",
           "proteinPer100g":7.4,"fatPer100g":0.8,"carbsPer100g":77.2,"measureState":"干重",
           "credibility":"高","sourceNote":"n","referenceSource":"s","sourceURL":"",
           "macroStatus":"通用参考值","macroNote":"m"},
          {"seedID":"food_002","name":"数字热量","category":"肉禽蛋","caloriesPer100g":146,
           "proteinPer100g":20.1,"fatPer100g":7.2,"carbsPer100g":0,"measureState":"生重-去骨可食部",
           "credibility":"中","sourceNote":"n","referenceSource":"s","sourceURL":"https://example.com",
           "macroStatus":"通用参考值","macroNote":"m"}
        ]
        """.data(using: .utf8)!
        let items = try JSONDecoder().decode([FoodSeedItem].self, from: json)
        XCTAssertEqual(items.count, 2)
        XCTAssertEqual(items[0].caloriesPer100g, 346)
        XCTAssertNil(items[0].sourceURL)
        XCTAssertEqual(items[1].caloriesPer100g, 146)
        XCTAssertEqual(items[1].sourceURL, "https://example.com")
    }

    func testBadNumberStringThrows() {
        let json = """
        [{"seedID":"x","name":"n","category":"c","caloriesPer100g":"abc","proteinPer100g":1,
          "fatPer100g":1,"carbsPer100g":1,"measureState":"s","credibility":"中","sourceNote":"n",
          "referenceSource":"s","sourceURL":"","macroStatus":"通用参考值","macroNote":"m"}]
        """.data(using: .utf8)!
        XCTAssertThrowsError(try JSONDecoder().decode([FoodSeedItem].self, from: json))
    }

    func testRealSeedFileDecodes179() throws {
        let root = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()   // Tests/FitnessCoreTests
            .deletingLastPathComponent()   // Tests
            .deletingLastPathComponent()   // FitnessCore
            .deletingLastPathComponent()   // package root
        let file = root.appendingPathComponent("FitnessApp/Resources/foods_seed.json")
        let data = try Data(contentsOf: file)
        let items = try JSONDecoder().decode([FoodSeedItem].self, from: data)
        XCTAssertEqual(items.count, 179)
        XCTAssertEqual(items.first?.seedID, "food_001")
        XCTAssertEqual(items.last?.seedID, "food_179")
        let oil = try XCTUnwrap(items.first { $0.name == "花生油" })
        XCTAssertEqual(oil.fatPer100g, 99.8, accuracy: 0.001)
        let chicken = try XCTUnwrap(items.first { $0.name == "鸡胸肉" })
        XCTAssertEqual(chicken.proteinPer100g, 24.6, accuracy: 0.001)
        XCTAssertEqual(chicken.caloriesPer100g, 118, accuracy: 0.001)
    }
}
