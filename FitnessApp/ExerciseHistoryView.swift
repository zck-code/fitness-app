import SwiftUI
import SwiftData
import Charts
import FitnessCore

private enum HistoryRange: String, CaseIterable, Identifiable {
    case month = "近1个月"
    case quarter = "近3个月"
    case halfYear = "近半年"
    case all = "全部"
    var id: String { rawValue }

    var cutoff: Date? {
        let cal = Calendar.current
        switch self {
        case .month: return cal.date(byAdding: .month, value: -1, to: .now)
        case .quarter: return cal.date(byAdding: .month, value: -3, to: .now)
        case .halfYear: return cal.date(byAdding: .month, value: -6, to: .now)
        case .all: return nil
        }
    }
}

/// 单个动作的历史进步页：近半年（可切换范围）的最大重量曲线、最大次数曲线与历史场次。
struct ExerciseHistoryView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \WorkoutSession.date, order: .reverse) private var sessions: [WorkoutSession]
    var exercise: Exercise

    @State private var range: HistoryRange = .halfYear

    private var points: [ExerciseHistoryPoint] {
        WorkoutService.exerciseHistory(
            exerciseID: exercise.id, exerciseName: exercise.name,
            since: range.cutoff, in: modelContext
        )
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                headerCard

                Picker("时间范围", selection: $range) {
                    ForEach(HistoryRange.allCases) { r in Text(r.rawValue).tag(r) }
                }
                .pickerStyle(.segmented)

                if points.isEmpty {
                    EmptyStateView(
                        systemImage: "chart.line.downtrend.xyaxis",
                        title: "暂无训练记录",
                        message: "这个时间段还没有练过\(exercise.name)。完成一次训练后，这里会生成进步曲线。"
                    )
                    .fitnessCard()
                } else {
                    weightCard
                    repsCard
                    historyListCard
                }
            }
            .padding(16)
        }
        .appBackground()
        .navigationTitle(exercise.name)
        .inlineToolbarTitle()
        .toolbarBackground(Theme.background, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
    }

    // MARK: - 头部统计

    private var headerCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Text(exercise.primaryMuscle)
                    .font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
                    .padding(.horizontal, 8).padding(.vertical, 4)
                    .background(Capsule().fill(Theme.accent.opacity(0.18)))
                if let eq = exercise.equipment, !eq.isEmpty {
                    Text(eq).font(.caption).foregroundStyle(Theme.textSecondary)
                }
                Spacer()
            }
            if points.isEmpty {
                Text("共 0 次有记录的训练")
                    .font(.subheadline).foregroundStyle(Theme.textSecondary)
            } else {
                HStack(spacing: 18) {
                    stat("训练次数", "\(points.count) 次")
                    stat("最高重量", "\(fmt(points.map(\.maxWeightKg).max() ?? 0)) kg")
                    stat("最近重量", "\(fmt(points.last?.maxWeightKg ?? 0)) kg")
                    Spacer()
                    if points.count > 1, let first = points.first, let last = points.last {
                        let delta = last.maxWeightKg - first.maxWeightKg
                        if delta != 0 {
                            Text("\(delta > 0 ? "+" : "")\(fmt(delta)) kg")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(delta > 0 ? Theme.accent : Theme.danger)
                                .padding(.horizontal, 8).padding(.vertical, 4)
                                .background(Capsule().fill((delta > 0 ? Theme.accent : Theme.danger).opacity(0.16)))
                        }
                    }
                }
                Text("与首次（\(dateShort(points.first?.date ?? Date()))）相比")
                    .font(.caption2).foregroundStyle(Theme.textSecondary)
            }
        }
        .fitnessCard()
    }

    private func stat(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(value).font(.title3.weight(.bold)).foregroundStyle(Theme.textPrimary).monospacedDigit()
            Text(label).font(.caption2).foregroundStyle(Theme.textSecondary)
        }
    }

    // MARK: - 曲线卡片

    private var weightCard: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Label("最大重量", systemImage: "scalemass.fill")
                    .font(.headline).foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("kg").font(.caption).foregroundStyle(Theme.textSecondary)
            }
            Chart(points) { point in
                AreaMark(
                    x: .value("日期", point.date),
                    y: .value("重量", point.maxWeightKg)
                )
                .foregroundStyle(Theme.accent.opacity(0.14))
                .interpolationMethod(.catmullRom)

                LineMark(
                    x: .value("日期", point.date),
                    y: .value("重量", point.maxWeightKg)
                )
                .foregroundStyle(Theme.accent)
                .lineStyle(StrokeStyle(lineWidth: 2.5))
                .interpolationMethod(.catmullRom)

                PointMark(
                    x: .value("日期", point.date),
                    y: .value("重量", point.maxWeightKg)
                )
                .foregroundStyle(Theme.accent)
                .symbolSize(56)
            }
            .chartYScale(domain: weightDomain)
            .chartXAxis {
                AxisMarks(values: .automatic(desiredCount: 4)) { _ in
                    AxisGridLine().foregroundStyle(Theme.stroke)
                    AxisValueLabel(format: .dateTime.locale(Locale(identifier: "zh_CN")).month().day())
                        .font(.caption2).foregroundStyle(Theme.textSecondary)
                }
            }
            .chartYAxis {
                AxisMarks(position: .leading) { _ in
                    AxisValueLabel().font(.caption2).foregroundStyle(Theme.textSecondary)
                }
            }
            .frame(height: 170)
        }
        .fitnessCard()
    }

    private var repsCard: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Label("单组最高次数", systemImage: "repeat")
                    .font(.headline).foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("次").font(.caption).foregroundStyle(Theme.textSecondary)
            }
            Chart(points) { point in
                AreaMark(
                    x: .value("日期", point.date),
                    y: .value("次数", point.maxReps)
                )
                .foregroundStyle(Theme.amber.opacity(0.14))
                .interpolationMethod(.catmullRom)

                LineMark(
                    x: .value("日期", point.date),
                    y: .value("次数", point.maxReps)
                )
                .foregroundStyle(Theme.amber)
                .lineStyle(StrokeStyle(lineWidth: 2.5))
                .interpolationMethod(.catmullRom)

                PointMark(
                    x: .value("日期", point.date),
                    y: .value("次数", point.maxReps)
                )
                .foregroundStyle(Theme.amber)
                .symbolSize(56)
            }
            .chartYScale(domain: repsDomain)
            .chartXAxis {
                AxisMarks(values: .automatic(desiredCount: 4)) { _ in
                    AxisGridLine().foregroundStyle(Theme.stroke)
                    AxisValueLabel(format: .dateTime.locale(Locale(identifier: "zh_CN")).month().day())
                        .font(.caption2).foregroundStyle(Theme.textSecondary)
                }
            }
            .chartYAxis {
                AxisMarks(position: .leading) { _ in
                    AxisValueLabel().font(.caption2).foregroundStyle(Theme.textSecondary)
                }
            }
            .frame(height: 150)
        }
        .fitnessCard()
    }

    private var weightDomain: ClosedRange<Double> {
        let vals = points.map(\.maxWeightKg)
        let lo = vals.min() ?? 0, hi = vals.max() ?? 0
        let span = max(hi - lo, 5)
        return max(0, lo - span * 0.25)...(hi + span * 0.25)
    }

    private var repsDomain: ClosedRange<Double> {
        let vals = points.map { Double($0.maxReps) }
        let lo = vals.min() ?? 0, hi = vals.max() ?? 0
        let span = max(hi - lo, 4)
        return max(0, lo - span * 0.25)...(hi + span * 0.25)
    }

    // MARK: - 历史场次列表

    private var historyListCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("训练记录（最近在前）").font(.headline).foregroundStyle(Theme.textPrimary)
            ForEach(Array(points.reversed().enumerated()), id: \.offset) { _, point in
                if let session = sessions.first(where: { $0.id == point.sessionID }) {
                    NavigationLink {
                        SessionDetailView(session: session, onContinue: {})
                    } label: {
                        HStack(spacing: 10) {
                            VStack(alignment: .leading, spacing: 3) {
                                HStack(spacing: 6) {
                                    Text(dateShort(point.date))
                                        .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                    Text(point.sessionTitle)
                                        .font(.caption).foregroundStyle(Theme.textSecondary)
                                }
                                Text(point.sets.map { "\(fmt($0.weightKg))kg×\($0.reps)" }.joined(separator: "、"))
                                    .font(.caption2).foregroundStyle(Theme.textSecondary)
                                    .lineLimit(2)
                            }
                            Spacer()
                            Text("\(fmt(point.maxWeightKg))kg")
                                .font(.subheadline.weight(.bold)).foregroundStyle(Theme.accent).monospacedDigit()
                            Image(systemName: "chevron.right")
                                .font(.caption).foregroundStyle(Theme.textSecondary)
                        }
                        .padding(.vertical, 2)
                    }
                    .buttonStyle(PressableButtonStyle())
                }
            }
        }
        .fitnessCard()
    }
}
