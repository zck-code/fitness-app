import SwiftUI
import FitnessCore

// MARK: - 主题（深炭黑运动风）

enum Theme {
    static let background = Color(red: 0.047, green: 0.063, blue: 0.055) // #0C100E
    static let card = Color(red: 0.09, green: 0.114, blue: 0.098)        // #171D19
    static let cardRaised = Color(red: 0.125, green: 0.157, blue: 0.137)
    static let lime = Color(red: 0.722, green: 0.945, blue: 0.412)       // #B8F169
    static let amber = Color(red: 1.0, green: 0.706, blue: 0.329)        // #FFB454
    static let textPrimary = Color(red: 0.949, green: 0.961, blue: 0.941)
    static let textSecondary = Color(red: 0.604, green: 0.655, blue: 0.616)
    static let danger = Color(red: 1.0, green: 0.478, blue: 0.42)
    static let stroke = Color.white.opacity(0.08)
}

extension View {
    func fitnessCard(padding: CGFloat = 18) -> some View {
        self
            .padding(padding)
            .background(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .fill(Theme.card)
            )
            .overlay(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .stroke(Theme.stroke, lineWidth: 1)
            )
            .shadow(color: Color.black.opacity(0.35), radius: 14, x: 0, y: 6)
    }

    func appBackground() -> some View {
        background(Theme.background.ignoresSafeArea())
    }
}

struct PressableButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.spring(response: 0.3, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

/// 数值格式化：整数不带小数，否则保留指定小数并去尾零。
func fmt(_ value: Double, decimals: Int = 1) -> String {
    if value.truncatingRemainder(dividingBy: 1) == 0 && abs(value) < 10000 {
        return String(Int(value))
    }
    var s = String(format: "%.\(decimals)f", value)
    while s.contains(".") && s.hasSuffix("0") { s.removeLast() }
    if s.hasSuffix(".") { s.removeLast() }
    return s
}

func dateShort(_ date: Date) -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: "zh_CN")
    f.dateFormat = "M月d日"
    return f.string(from: date)
}

func dateNavLabel(_ date: Date) -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: "zh_CN")
    f.dateFormat = "M月d日 E"
    return f.string(from: date)
}

func dateFull(_ date: Date) -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: "zh_CN")
    f.dateFormat = "yyyy年M月d日 EEEE"
    return f.string(from: date)
}

// MARK: - 动画营养进度条

struct AnimatedNutrientBar: View {
    var label: String
    var value: Double
    var target: Double?
    var unit: String
    var color: Color = Theme.lime

    @State private var appeared = false

    private var fraction: Double {
        guard let target, target > 0 else { return 0 }
        return min(value / target, 1)
    }

    private var over: Bool {
        guard let target, target > 0 else { return false }
        return value > target
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .firstTextBaseline) {
                Text(label)
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(Theme.textPrimary)
                Spacer()
                if let target {
                    Text("\(fmt(value)) / \(fmt(target)) \(unit)")
                        .font(.caption)
                        .foregroundStyle(over ? Theme.amber : Theme.textSecondary)
                } else {
                    Text("\(fmt(value)) \(unit)")
                        .font(.caption)
                        .foregroundStyle(Theme.textSecondary)
                }
            }
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: 5, style: .continuous)
                        .fill(Color.white.opacity(0.08))
                    RoundedRectangle(cornerRadius: 5, style: .continuous)
                        .fill(over ? Theme.amber : color)
                        .frame(width: appeared ? geo.size.width * fraction : 0)
                }
            }
            .frame(height: 8)
            .animation(.spring(response: 0.8, dampingFraction: 0.85), value: value)
            .animation(.spring(response: 0.8, dampingFraction: 0.85), value: target ?? -1)
        }
        .onAppear { appeared = true }
    }
}

// MARK: - 空状态

struct EmptyStateView: View {
    var systemImage: String
    var title: String
    var message: String

    var body: some View {
        VStack(spacing: 10) {
            Image(systemName: systemImage)
                .font(.system(size: 34))
                .foregroundStyle(Theme.lime.opacity(0.8))
                .symbolEffect(.pulse)
            Text(title)
                .font(.headline)
                .foregroundStyle(Theme.textPrimary)
            Text(message)
                .font(.subheadline)
                .foregroundStyle(Theme.textSecondary)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 36)
        .padding(.horizontal, 24)
    }
}

// MARK: - 可按压卡片按钮

struct PressableCard<Content: View>: View {
    var action: () -> Void
    @ViewBuilder var content: () -> Content

    var body: some View {
        Button(action: action) {
            content()
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .buttonStyle(PressableButtonStyle())
    }
}

// MARK: - 目标解析

struct ResolvedTargets {
    var calories: Double
    var protein: Double?
    var carbs: Double?
    var fat: Double?

    static func resolve(settings: UserSettings?, latestWeight: Double?) -> ResolvedTargets {
        guard let settings else {
            return ResolvedTargets(calories: 2200, protein: nil, carbs: nil, fat: nil)
        }
        let calories: Double
        var protein: Double?, carbs: Double?, fat: Double?
        switch settings.targetMode {
        case .autoByWeight:
            calories = settings.calorieTargetKcal
            if let w = latestWeight {
                let auto = TargetCalculator.autoTargets(weightKg: w)
                protein = auto.protein
                carbs = auto.carbs
                fat = auto.fat
            }
        case .manual:
            calories = settings.manualCalorieKcal ?? settings.calorieTargetKcal
            protein = settings.manualProteinG
            carbs = settings.manualCarbsG
            fat = settings.manualFatG
        }
        return ResolvedTargets(calories: calories, protein: protein, carbs: carbs, fat: fat)
    }
}
