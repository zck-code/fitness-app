import SwiftUI
import SwiftData
import FitnessCore

struct MetricSelection: Hashable, Identifiable {
    var metric: BodyMetric
    var id: String { metric.rawValue }
}

// MARK: - 身体数据

struct BodyView: View {
    @Binding var presetMetric: BodyMetric?
    @Query(sort: \BodyMeasurement.date, order: .reverse) private var measurements: [BodyMeasurement]
    @State private var selected: MetricSelection?
    @State private var showQuickAdd = false

    private func latest(_ metric: BodyMetric) -> BodyMeasurement? {
        measurements.first(where: { $0.metric == metric })
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("点击任意指标查看历史记录并增删改")
                        .font(.caption).foregroundStyle(Theme.textSecondary)
                    VStack(spacing: 10) {
                        ForEach(BodyMetric.allCases, id: \.rawValue) { metric in
                            Button { selected = MetricSelection(metric: metric) } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: icon(for: metric))
                                        .foregroundStyle(Theme.accent)
                                        .frame(width: 30)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(metric.label).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                        if let m = latest(metric) {
                                            Text("最近 \(dateShort(m.date))").font(.caption).foregroundStyle(Theme.textSecondary)
                                        } else {
                                            Text("未记录").font(.caption).foregroundStyle(Theme.textSecondary)
                                        }
                                    }
                                    Spacer()
                                    if let m = latest(metric) {
                                        Text("\(fmt(m.value)) \(metric.unit)")
                                            .font(.headline).foregroundStyle(Theme.textPrimary)
                                            .contentTransition(.numericText())
                                    } else {
                                        Text("—").foregroundStyle(Theme.textSecondary)
                                    }
                                    Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.textSecondary)
                                }
                                .padding(16)
                                .background(RoundedRectangle(cornerRadius: 18).fill(Theme.card))
                                .overlay(RoundedRectangle(cornerRadius: 18).stroke(Theme.stroke))
                            }
                            .buttonStyle(PressableButtonStyle())
                        }
                    }
                }
                .padding(16)
            }
            .appBackground()
            .navigationTitle("身体数据")
            .toolbarBackground(Theme.background, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showQuickAdd = true } label: { Image(systemName: "plus.circle.fill") }
                }
            }
            .navigationDestination(item: $selected) { sel in
                MetricDetailView(metric: sel.metric)
            }
            .sheet(isPresented: $showQuickAdd) {
                MeasurementEditorView(metric: .weight, existing: nil)
            }
            .onAppear {
                if let preset = presetMetric {
                    selected = MetricSelection(metric: preset)
                    presetMetric = nil
                }
            }
            .onChange(of: presetMetric) { _, newValue in
                if let preset = newValue {
                    selected = MetricSelection(metric: preset)
                    presetMetric = nil
                }
            }
        }
    }

    private func icon(for metric: BodyMetric) -> String {
        switch metric {
        case .weight: return "scalemass.fill"
        case .waist: return "ruler"
        case .chest: return "figure.arms.open"
        case .shoulder: return "figure"
        case .leftArm, .rightArm: return "hand.raised.fill"
        case .leftThigh, .rightThigh: return "figure.strengthtraining.traditional"
        case .calf: return "figure.walk"
        case .bodyFatPercent: return "percent"
        }
    }
}

struct MetricDetailView: View {
    @Environment(\.modelContext) private var modelContext
    var metric: BodyMetric
    @Query(sort: \BodyMeasurement.date, order: .reverse) private var allMeasurements: [BodyMeasurement]
    @State private var editing: BodyMeasurement?
    @State private var showCreate = false

    private var items: [BodyMeasurement] { allMeasurements.filter { $0.metric == metric } }

    private var diffText: String? {
        guard items.count >= 2 else { return nil }
        let diff = items[0].value - items[1].value
        if abs(diff) < 0.005 { return "与上次持平" }
        let sign = diff > 0 ? "+" : "−"
        return "较上次 \(sign)\(fmt(abs(diff))) \(metric.unit)"
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                VStack(alignment: .leading, spacing: 6) {
                    if let latest = items.first {
                        HStack(alignment: .lastTextBaseline, spacing: 6) {
                            Text(fmt(latest.value)).font(.system(size: 40, weight: .bold, design: .rounded)).foregroundStyle(Theme.textPrimary)
                                .contentTransition(.numericText())
                            Text(metric.unit).foregroundStyle(Theme.textSecondary)
                        }
                        Text("\(dateShort(latest.date)) 记录").font(.caption).foregroundStyle(Theme.textSecondary)
                        if let diff = diffText {
                            Text(diff).font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
                        }
                    } else {
                        Text("还没有\(metric.label)记录").font(.headline).foregroundStyle(Theme.textPrimary)
                        Text("点击右上角添加第一条记录").font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                }
                .fitnessCard()

                VStack(spacing: 10) {
                    ForEach(items, id: \.id) { m in
                        Button { editing = m } label: {
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("\(fmt(m.value)) \(metric.unit)").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                    if let n = m.notes, !n.isEmpty { Text(n).font(.caption).foregroundStyle(Theme.textSecondary) }
                                }
                                Spacer()
                                Text(dateShort(m.date)).font(.caption).foregroundStyle(Theme.textSecondary)
                            }
                            .padding(14)
                            .background(RoundedRectangle(cornerRadius: 16).fill(Theme.card))
                            .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.stroke))
                        }
                    }
                }
                if items.isEmpty {
                    EmptyStateView(systemImage: "ruler", title: "暂无记录", message: "未测量时不会生成数据，记录后将按日期倒序显示。")
                        .fitnessCard()
                }
            }
            .padding(16)
        }
        .appBackground()
        .navigationTitle(metric.label)
        .inlineToolbarTitle()
        .toolbarBackground(Theme.background, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { showCreate = true } label: { Image(systemName: "plus") }
            }
        }
        .sheet(item: $editing) { m in MeasurementEditorView(metric: metric, existing: m) }
        .sheet(isPresented: $showCreate) { MeasurementEditorView(metric: metric, existing: nil) }
    }
}

struct MeasurementEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var metric: BodyMetric
    var existing: BodyMeasurement?

    @State private var date = Date()
    @State private var valueText = ""
    @State private var notes = ""
    @State private var confirmDelete = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    DatePicker("日期", selection: $date, displayedComponents: .date)
                    HStack {
                        Text("\(metric.label)（\(metric.unit)）")
                        Spacer()
                        TextField("数值", text: $valueText).keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing).frame(width: 130)
                    }
                    TextField("备注（可选）", text: $notes, axis: .vertical)
                }
                if existing != nil {
                    Section {
                        Button(role: .destructive) { confirmDelete = true } label: { Label("删除此条记录", systemImage: "trash") }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle(existing == nil ? "添加\(metric.label)" : "编辑\(metric.label)")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") { save() }.disabled((Double(valueText) ?? 0) <= 0)
                }
            }
            .onAppear {
                if let m = existing {
                    date = m.date; valueText = fmt(m.value); notes = m.notes ?? ""
                }
            }
            .confirmationDialog("删除这条记录？", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("删除", role: .destructive) { deleteExisting() }
                Button("取消", role: .cancel) {}
            }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func save() {
        guard let v = Double(valueText), v > 0 else { return }
        if let m = existing {
            m.date = date; m.value = v; m.notes = notes.isEmpty ? nil : notes
        } else {
            modelContext.insert(BodyMeasurement(date: date, metric: metric, value: v, notes: notes.isEmpty ? nil : notes))
        }
        saveContext(modelContext)
        dismiss()
    }

    @MainActor
    private func deleteExisting() {
        if let m = existing { modelContext.delete(m) }
        saveContext(modelContext)
        dismiss()
    }
}

// MARK: - 我的

struct ProfileView: View {
    @Environment(\.modelContext) private var modelContext
    var onOpenBody: () -> Void
    var onOpenTraining: () -> Void
    var onOpenDiet: () -> Void

    @Query(sort: \BodyMeasurement.date, order: .reverse) private var measurements: [BodyMeasurement]
    @Query(sort: \WorkoutSession.date, order: .reverse) private var sessions: [WorkoutSession]

    @State private var settings: UserSettings?
    @State private var heightText = ""
    @State private var ageText = ""
    @State private var trainingGoal = ""
    @State private var mode: TargetMode = .autoByWeight
    @State private var calorieText = "2200"
    @State private var manualProteinText = ""
    @State private var manualCarbsText = ""
    @State private var manualFatText = ""
    @State private var manualCalorieText = ""
    @State private var dataSizeText = "计算中…"
    @State private var confirmDeleteSession: WorkoutSession?
    @State private var savedFlash = false

    private var latestWeight: Double? { measurements.first(where: { $0.metric == .weight })?.value }
    private var inProgress: [WorkoutSession] { sessions.filter { !$0.isFinished } }

    private var resolved: ResolvedTargets {
        ResolvedTargets.resolve(settings: settings, latestWeight: latestWeight)
    }

    private var inconsistent: Bool {
        guard let p = resolved.protein, let c = resolved.carbs, let f = resolved.fat else { return false }
        return NutritionMath.isInconsistent(calorieTarget: resolved.calories, protein: p, fat: f, carbs: c)
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("个人资料") {
                    fieldRow("身高 cm", $heightText)
                    fieldRow("年龄", $ageText)
                    TextField("训练目标，如：增肌", text: $trainingGoal)
                    HStack {
                        Text("当前体重")
                        Spacer()
                        if let w = latestWeight {
                            Text("\(fmt(w)) kg").foregroundStyle(Theme.textSecondary)
                        } else {
                            Text("未记录").foregroundStyle(Theme.textSecondary)
                        }
                        Button("去记录") { onOpenBody() }.foregroundStyle(Theme.accent).font(.caption.weight(.semibold))
                    }
                }

                Section {
                    Picker("目标模式", selection: $mode) {
                        Text("按体重自动").tag(TargetMode.autoByWeight)
                        Text("手动设置").tag(TargetMode.manual)
                    }
                    .pickerStyle(.segmented)
                    if mode == .manual {
                        fieldRow("手动热量 kcal（留空用总热量）", $manualCalorieText)
                        fieldRow("手动蛋白质 g", $manualProteinText)
                        fieldRow("手动碳水 g", $manualCarbsText)
                        fieldRow("手动脂肪 g", $manualFatText)
                    }
                    fieldRow("热量目标 kcal", $calorieText)
                    VStack(alignment: .leading, spacing: 4) {
                        Text(currentTargetText).font(.caption).foregroundStyle(Theme.textSecondary)
                        if inconsistent {
                            Label("三大营养素按 4/4/9 折算与热量目标差异较大，已按你的设定显示，不会擅自改数值。", systemImage: "exclamationmark.triangle.fill")
                                .font(.caption).foregroundStyle(Theme.amber)
                        }
                        if mode == .autoByWeight && latestWeight == nil {
                            Text("录入体重后自动计算：蛋白质 ×2g、碳水 ×3.5g、脂肪 ×0.8g。")
                                .font(.caption).foregroundStyle(Theme.textSecondary)
                        }
                    }
                    Button { saveSettings() } label: {
                        HStack {
                            Text("保存设置")
                            if savedFlash { Image(systemName: "checkmark").foregroundStyle(Theme.accent) }
                        }
                    }
                    .foregroundStyle(Theme.accent).font(.subheadline.weight(.semibold))
                } header: { Text("营养目标") }

                Section("快捷入口") {
                    Button { onOpenTraining() } label: { Label("去训练", systemImage: "dumbbell") }
                    Button { onOpenDiet() } label: { Label("去饮食", systemImage: "fork.knife") }
                    Button { onOpenBody() } label: { Label("去身体数据", systemImage: "ruler") }
                }

                Section("数据") {
                    HStack {
                        Text("本地数据大小")
                        Spacer()
                        Text(dataSizeText).foregroundStyle(Theme.textSecondary)
                    }
                    HStack {
                        Text("导出全部数据（ZIP）")
                        Spacer()
                        Text("第三阶段开放").font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                    .foregroundStyle(Theme.textSecondary)
                    if inProgress.isEmpty {
                        Text("没有进行中的训练").foregroundStyle(Theme.textSecondary)
                    }
                    ForEach(inProgress, id: \.id) { session in
                        HStack {
                            Text(session.title)
                            Spacer()
                            Button(role: .destructive) { confirmDeleteSession = session } label: {
                                Label("删除进行中训练", systemImage: "trash").font(.caption)
                            }
                        }
                    }
                }

                Section {
                    Text("数据仅保存在本机，无需注册登录。删除进行中训练后无法恢复，其余历史记录请在对应页面中修改。")
                        .font(.caption).foregroundStyle(Theme.textSecondary)
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle("我的")
            .toolbarBackground(Theme.background, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
            .task { await load() }
            .confirmationDialog("删除此进行中训练？", item: $confirmDeleteSession, titleVisibility: .visible) { session in
                Button("删除", role: .destructive) { deleteSession(session) }
                Button("取消", role: .cancel) {}
            } message: { _ in Text("此操作不可撤销。") }
        }
    }

    private var currentTargetText: String {
        let r = resolved
        func v(_ x: Double?) -> String { x.map { fmt($0) } ?? "—" }
        return "当前生效：热量 \(fmt(r.calories)) kcal · 蛋白质 \(v(r.protein))g · 碳水 \(v(r.carbs))g · 脂肪 \(v(r.fat))g"
    }

    private func fieldRow(_ title: String, _ text: Binding<String>) -> some View {
        HStack {
            Text(title)
            Spacer()
            TextField("—", text: text).keyboardType(.decimalPad)
                .multilineTextAlignment(.trailing).frame(width: 120)
        }
    }

    @MainActor
    private func load() {
        let s = SettingsService.current(in: modelContext)
        try? modelContext.save()
        settings = s
        heightText = s.heightCm.map { fmt($0) } ?? ""
        ageText = s.age.map { "\($0)" } ?? ""
        trainingGoal = s.trainingGoal
        mode = s.targetMode
        calorieText = fmt(s.calorieTargetKcal)
        manualProteinText = s.manualProteinG.map { fmt($0) } ?? ""
        manualCarbsText = s.manualCarbsG.map { fmt($0) } ?? ""
        manualFatText = s.manualFatG.map { fmt($0) } ?? ""
        manualCalorieText = s.manualCalorieKcal.map { fmt($0) } ?? ""
        computeDataSize()
    }

    @MainActor
    private func computeDataSize() {
        let configs = modelContext.container.configurations
        guard let url = configs.first?.url else { dataSizeText = "未知"; return }
        let size = (try? FileManager.default.attributesOfItem(atPath: url.path)[.size] as? NSNumber)?.int64Value ?? 0
        if size == 0 { dataSizeText = "未知" } else { dataSizeText = ByteCountFormatter.string(fromByteCount: size, countStyle: .file) }
    }

    @MainActor
    private func saveSettings() {
        guard let s = settings else { return }
        s.heightCm = Double(heightText)
        s.age = Int(ageText)
        s.trainingGoal = trainingGoal
        s.targetMode = mode
        if let c = Double(calorieText), c > 0 { s.calorieTargetKcal = c }
        s.manualProteinG = Double(manualProteinText)
        s.manualCarbsG = Double(manualCarbsText)
        s.manualFatG = Double(manualFatText)
        s.manualCalorieKcal = Double(manualCalorieText)
        saveContext(modelContext)
        withAnimation { savedFlash = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { savedFlash = false }
    }

    @MainActor
    private func deleteSession(_ session: WorkoutSession) {
        modelContext.delete(session)
        saveContext(modelContext)
    }
}
