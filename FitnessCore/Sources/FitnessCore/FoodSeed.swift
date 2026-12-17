import Foundation

public struct FoodSeedItem: Codable, Equatable, Sendable {
    public var seedID: String
    public var name: String
    public var category: String
    public var caloriesPer100g: Double
    public var proteinPer100g: Double
    public var fatPer100g: Double
    public var carbsPer100g: Double
    public var measureState: String
    public var credibility: String
    public var sourceNote: String
    public var referenceSource: String
    public var sourceURL: String?
    public var macroStatus: String
    public var macroNote: String

    public init(
        seedID: String, name: String, category: String,
        caloriesPer100g: Double, proteinPer100g: Double, fatPer100g: Double, carbsPer100g: Double,
        measureState: String, credibility: String, sourceNote: String, referenceSource: String,
        sourceURL: String?, macroStatus: String, macroNote: String
    ) {
        self.seedID = seedID
        self.name = name
        self.category = category
        self.caloriesPer100g = caloriesPer100g
        self.proteinPer100g = proteinPer100g
        self.fatPer100g = fatPer100g
        self.carbsPer100g = carbsPer100g
        self.measureState = measureState
        self.credibility = credibility
        self.sourceNote = sourceNote
        self.referenceSource = referenceSource
        self.sourceURL = sourceURL
        self.macroStatus = macroStatus
        self.macroNote = macroNote
    }

    private enum CodingKeys: String, CodingKey {
        case seedID, name, category, caloriesPer100g, proteinPer100g, fatPer100g, carbsPer100g
        case measureState, credibility, sourceNote, referenceSource, sourceURL, macroStatus, macroNote
    }

    /// 营养数值兼容 JSON 字符串与数字两种形态（用户源文件热量为字符串）；
    /// 字符串解析失败时抛错，绝不静默吞成 0。
    private static func flexibleDouble(
        from container: KeyedDecodingContainer<CodingKeys>,
        key: CodingKeys
    ) throws -> Double {
        if let number = try? container.decode(Double.self, forKey: key) {
            return number
        }
        let text = try container.decode(String.self, forKey: key)
        guard let value = Double(text.trimmingCharacters(in: .whitespaces)) else {
            throw DecodingError.dataCorruptedError(
                forKey: key,
                in: container,
                debugDescription: "数值字符串无法解析: \(text)"
            )
        }
        return value
    }

    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        seedID = try c.decode(String.self, forKey: .seedID)
        name = try c.decode(String.self, forKey: .name)
        category = try c.decode(String.self, forKey: .category)
        caloriesPer100g = try Self.flexibleDouble(from: c, key: .caloriesPer100g)
        proteinPer100g = try Self.flexibleDouble(from: c, key: .proteinPer100g)
        fatPer100g = try Self.flexibleDouble(from: c, key: .fatPer100g)
        carbsPer100g = try Self.flexibleDouble(from: c, key: .carbsPer100g)
        measureState = try c.decode(String.self, forKey: .measureState)
        credibility = try c.decode(String.self, forKey: .credibility)
        sourceNote = try c.decode(String.self, forKey: .sourceNote)
        referenceSource = try c.decode(String.self, forKey: .referenceSource)
        let urlText = try c.decodeIfPresent(String.self, forKey: .sourceURL)
        sourceURL = (urlText?.isEmpty == true) ? nil : urlText
        macroStatus = try c.decode(String.self, forKey: .macroStatus)
        macroNote = try c.decode(String.self, forKey: .macroNote)
    }

    public func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(seedID, forKey: .seedID)
        try c.encode(name, forKey: .name)
        try c.encode(category, forKey: .category)
        try c.encode(caloriesPer100g, forKey: .caloriesPer100g)
        try c.encode(proteinPer100g, forKey: .proteinPer100g)
        try c.encode(fatPer100g, forKey: .fatPer100g)
        try c.encode(carbsPer100g, forKey: .carbsPer100g)
        try c.encode(measureState, forKey: .measureState)
        try c.encode(credibility, forKey: .credibility)
        try c.encode(sourceNote, forKey: .sourceNote)
        try c.encode(referenceSource, forKey: .referenceSource)
        try c.encodeIfPresent(sourceURL, forKey: .sourceURL)
        try c.encode(macroStatus, forKey: .macroStatus)
        try c.encode(macroNote, forKey: .macroNote)
    }
}
