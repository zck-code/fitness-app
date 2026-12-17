import SwiftUI
import SwiftData
import FitnessCore

struct HomeView: View {
    @Binding var selectedTab: AppTab
    @Binding var bodyPresetMetric: BodyMetric?
    @Environment(\.modelContext) private var modelContext

    @Query(sort: \WorkoutSession.date, order: .reverse) private var sessions: [WorkoutSession]
    @Query(sort: \BodyMeasurement.date, order: .reverse) private var measurements: [BodyMeasurement]
    @Query private var settingsList: [UserSettings]
    @Query private var dietRecords: [DietRecord]

    @State private var appeared = false

    private var settings: UserSettings? { settingsList.first }

    private var latestWeight: Double? {
        measurements.first(where: { $0.metric == .weight })?.value
    }

    private var targets: ResolvedTargets {
        ResolvedTargets.resolve(settings: settings, latestWeight: latestWeight)
    }

    private var todayTotals: NutritionTotals {
        let today = Calendar.current.startOfDay(for: Date())
        return dietRecords
            .filter { Calendar.current.startOfDay(for: $0.date) == today }
            .reduce(.zero) { $0 + $1.totals }
    }

    private var greeting: String {
        let h = Calendar.current.component(.hour, from: Date())
        switch h {
        case 5..<12: return "早上好"
        case 12..<18: return "下午好"
        default: return "晚上好"
        }
    }

    private var todaysFinished: WorkoutSession? {
        let today = Calendar.current.startOfDay(for: Date())
        return sessions.first {
            $0.isFinished && Calendar.current.startOfDay(for: $0.date) == today
        }
    }

    private var lastFinished: WorkoutSession? {
        sessions.first(where: { $0.isFinished })
    }

    private var weekFinishedCount: Int {
        let cal = Calendar.current
        guard let monday = cal.date(from: cal.dateComponents([.yearForWeekOfYear, .weekOfYear], from: Date())) else { return 0 }
        return sessions.filter { $0.isFinished && $0.date >= monday }.count
    }

    func latest(_ metric: BodyMetric) -> BodyMeasurement? {
        measurements.first(where: { $0.metric == metric })
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    header
                    calorieCard
                    trainingCard
                    bodyCard
                    quickActions
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 16)
            }
            .appBackground()
            .navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(Theme.background, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
        }
        .onAppear {
            Task { @MainActor in
                _ = SettingsService.current(in: modelContext)
                try? modelContext.save()
            }
            withAnimation(.spring(response: 0.6, dampingFraction: 0.85)) { appeared = true }
        }
    }

    private func reveal(_ index: Int) -> some View {
        modifier(HomeRevealModifier(index: index, appeared: appeared))
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(dateFull(Date()))
                .font(.caption.weight(.medium))
                .foregroundStyle(Theme.lime)
            Text(greeting)
                .font(.system(size: 30, weight: .bold, design: .rounded))
                .foregroundStyle(Theme.textPrimary)
            Text("坚持记录，就是进步")
                .font(.subheadline)
                .foregroundStyle(Theme.textSecondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var calorieCard: some View {
        let t = targets
        let totals = todayTotals
        let remaining = t.calories - totals.calories
        return VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .firstTextBaseline) {
                Text("今日热量")
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                Spacer()
                Text(remaining >= 0 ? "还可摄入 \(fmt(remaining)) kcal" : "超出 \(fmt(-remaining)) kcal")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(remaining >= 0 ? Theme.lime : Theme.amber)
            }
            HStack(alignment: .lastTextBaseline, spacing: 6) {
                Text(fmt(totals.calories))
                    .font(.system(size: 44, weight: .bold, design: .rounded))
                    .foregroundStyle(Theme.textPrimary)
                    .contentTransition(.numericText())
                Text("/ \(fmt(t.calories)) kcal")
                    .font(.title3)
                    .foregroundStyle(Theme.textSecondary)
            }
            AnimatedNutrientBar(label: "蛋白质", value: totals.protein, target: t.protein, unit: "g", color: Theme.lime)
            AnimatedNutrientBar(label: "碳水", value: totals.carbs, target: t.carbs, unit: "g", color: Color(red: 0.55, green: 0.85, blue: 0.95))
            AnimatedNutrientBar(label: "脂肪", value: totals.fat, target: t.fat, unit: "g", color: Theme.amber)
            if t.protein == nil && settings?.targetMode == .autoByWeight {
                Text("录入今日体重后，宏量目标会自动计算")
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
            }
        }
        .fitnessCard()
    }

    private var trainingCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("今日训练")
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("本周已完成 \(weekFinishedCount) 次")
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
            }
            if let done = todaysFinished {
                HStack(spacing: 12) {
                    Image(systemName: "checkmark.circle.fill")
                        .font(.title2)
                        .foregroundStyle(Theme.lime)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(done.title)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(Theme.textPrimary)
                        Text("训练量 \(fmt(done.totalVolume)) · \(done.totalSets) 组")
                            .font(.caption)
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
            } else if let last = lastFinished {
                HStack(spacing: 12) {
                    Image(systemName: "dumbbell")
                        .font(.title3)
                        .foregroundStyle(Theme.lime)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("上次：\(last.title)")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(Theme.textPrimary)
                        Text("\(dateShort(last.date)) · 训练量 \(fmt(last.totalVolume))")
                            .font(.caption)
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
            } else {
                HStack(spacing: 12) {
                    Image(systemName: "dumbbell")
                        .foregroundStyle(Theme.textSecondary)
                    Text("还没有训练记录，从一次空白训练开始吧")
                        .font(.subheadline)
                        .foregroundStyle(Theme.textSecondary)
                }
            }
        }
        .fitnessCard()
    }

    private var bodyCard: some View {
        let rows: [(BodyMetric, BodyMeasurement?)] = [.weight, .waist, .chest, .bodyFatPercent].map { ($0, latest($0)) }
        let hasAny = rows.contains { $0.1 != nil }
        return VStack(alignment: .leading, spacing: 12) {
            Text("身体数据")
                .font(.headline)
                .foregroundStyle(Theme.textPrimary)
            if hasAny {
                ForEach(rows.compactMap { r -> (BodyMetric, BodyMeasurement)? in r.1.map { (r.0, $0) } }, id: \.0.rawValue) { metric, m in
                    HStack {
                        Text(metric.label)
                            .foregroundStyle(Theme.textSecondary)
                            .font(.subheadline)
                        Spacer()
                        Text("\(fmt(m.value)) \(metric.unit)")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(Theme.textPrimary)
                        Text(dateShort(m.date))
                            .font(.caption)
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
            } else {
                Text("暂无记录，添加体重或围度后会在这里显示最新值")
                    .font(.subheadline)
                    .foregroundStyle(Theme.textSecondary)
            }
        }
        .fitnessCard()
    }

    private var quickActions: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
            quickButton(title: "开始训练", subtitle: "记录一组训练", icon: "dumbbell.fill", color: Theme.lime) {
                selectedTab = .training
            }
            quickButton(title: "添加饮食", subtitle: "记录今日三餐", icon: "fork.knife", color: Color(red: 0.55, green: 0.85, blue: 0.95)) {
                selectedTab = .diet
            }
            quickButton(title: "记体重", subtitle: "称一下今天", icon: "scalemass.fill", color: Theme.amber) {
                bodyPresetMetric = .weight
                selectedTab = .body
            }
            quickButton(title: "记腰围", subtitle: "量一量腰围", icon: "ruler.fill", color: Color(red: 0.95, green: 0.6, blue: 0.85)) {
                bodyPresetMetric = .waist
                selectedTab = .body
            }
        }
    }

    private func quickButton(title: String, subtitle: String, icon: String, color: Color, action: @escaping () -> Void) -> some View {
        PressableCard(action: action) {
            VStack(alignment: .leading, spacing: 8) {
                Image(systemName: icon)
                    .font(.title3)
                    .foregroundStyle(color)
                Text(title)
                    .font(.headline)
                    .foregroundStyle(Theme.textPrimary)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(Theme.textSecondary)
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 20, style: .continuous).fill(Theme.card))
            .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).stroke(Theme.stroke))
        }
    }
}

private struct HomeRevealModifier: ViewModifier {
    var index: Int
    var appeared: Bool
    func body(content: Content) -> some View {
        content
            .opacity(appeared ? 1 : 0)
            .offset(y: appeared ? 0 : 18)
            .animation(.spring(response: 0.55, dampingFraction: 0.85).delay(Double(index) * 0.08), value: appeared)
    }
}
