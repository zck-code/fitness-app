import Foundation

public enum MuscleGroup: String, CaseIterable, Codable, Sendable {
    case delts = "三角肌"
    case chest = "胸肌"
    case back = "背部"
    case biceps = "二头肌"
    case triceps = "三头肌"
    case forearms = "小臂"
    case abs = "腹肌"
}

public enum MealType: String, CaseIterable, Codable, Sendable, Identifiable, Hashable {
    public var id: String { rawValue }
    case breakfast = "早餐"
    case lunch = "午餐"
    case dinner = "晚餐"
    case snack = "加餐"

    public static let displayOrder: [MealType] = [.breakfast, .lunch, .dinner, .snack]
}

public enum BodyMetric: String, CaseIterable, Codable, Sendable {
    case weight
    case waist
    case chest
    case shoulder
    case leftArm
    case rightArm
    case leftThigh
    case rightThigh
    case calf
    case bodyFatPercent

    public var label: String {
        switch self {
        case .weight: return "体重"
        case .waist: return "腰围"
        case .chest: return "胸围"
        case .shoulder: return "肩围"
        case .leftArm: return "左臂围"
        case .rightArm: return "右臂围"
        case .leftThigh: return "左大腿围"
        case .rightThigh: return "右大腿围"
        case .calf: return "小腿围"
        case .bodyFatPercent: return "体脂率"
        }
    }

    public var unit: String {
        switch self {
        case .weight: return "kg"
        case .waist, .chest, .shoulder, .leftArm, .rightArm, .leftThigh, .rightThigh, .calf:
            return "cm"
        case .bodyFatPercent: return "%"
        }
    }
}

public enum TargetMode: String, Codable, Sendable {
    case autoByWeight
    case manual
}
