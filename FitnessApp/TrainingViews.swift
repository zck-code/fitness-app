import SwiftUI
import SwiftData
import FitnessCore

@MainActor
func saveContext(_ ctx: ModelContext) { try? ctx.save() }

/// 秒数 → 时钟文本（<1小时为 mm:ss，否则 h:mm:ss）
private func formatClock(_ totalSeconds: Int) -> String {
    let s = max(0, totalSeconds)
    let h = s / 3600, m = (s % 3600) / 60, sec = s % 60
    return h > 0
        ? String(format: "%d:%02d:%02d", h, m, sec)
        : String(format: "%02d:%02d", m, sec)
}

// MARK: - 训练首页

struct TrainingView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \WorkoutPlan.sortOrder) private var plans: [WorkoutPlan]
    @Query(sort: \WorkoutSession.date, order: .reverse) private var sessions: [WorkoutSession]
    @Query(sort: \Exercise.name) private var exercises: [Exercise]

    @State private var activeSession: WorkoutSession?
    @State private var detailSession: WorkoutSession?
    @State private var selectedPlan: WorkoutPlan?
    @State private var showPlanEditor = false
    @State private var showLibrary = false
    @State private var showNewWorkoutSheet = false

    private var inProgress: [WorkoutSession] { sessions.filter { !$0.isFinished } }
    private var finished: [WorkoutSession] { sessions.filter { $0.isFinished } }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    startSection
                    if !inProgress.isEmpty { inProgressSection }
                    plansSection
                    historySection
                }
                .padding(16)
            }
            .appBackground()
            .navigationTitle("训练")
            .toolbarBackground(Theme.background, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        Button { showPlanEditor = true } label: { Label("新建训练计划", systemImage: "calendar.badge.plus") }
                        Button { showLibrary = true } label: { Label("动作库", systemImage: "list.bullet") }
                    } label: {
                        Image(systemName: "plus.circle.fill").font(.title3)
                    }
                }
            }
            .navigationDestination(item: $activeSession) { session in
                ActiveWorkoutView(session: session)
            }
            .navigationDestination(item: $detailSession) { session in
                SessionDetailView(session: session, onContinue: { activeSession = session })
            }
            .navigationDestination(item: $selectedPlan) { plan in
                PlanDetailView(plan: plan, onStart: { s in activeSession = s })
            }
            .sheet(isPresented: $showPlanEditor) {
                PlanEditorView(existing: nil)
            }
            .sheet(isPresented: $showLibrary) {
                NavigationStack { ExerciseLibraryView() }
            }
            .sheet(isPresented: $showNewWorkoutSheet) {
                NewWorkoutSheetView { bodyPart in
                    startNew(bodyPart: bodyPart)
                }
                .presentationDetents([.medium])
            }

        }
    }

    private var startSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("开始训练")
                .font(.headline).foregroundStyle(Theme.textPrimary)
            HStack(spacing: 12) {
                PressableCard(action: { showNewWorkoutSheet = true }) {
                    VStack(alignment: .leading, spacing: 8) {
                        Image(systemName: "plus.dumbbell").font(.title3).foregroundStyle(Theme.accent)
                        Text("新建训练").font(.headline).foregroundStyle(Theme.textPrimary)
                        Text("选部位，自动生成训练名称").font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                    .padding(16).frame(maxWidth: .infinity, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 20).fill(Theme.card))
                    .overlay(RoundedRectangle(cornerRadius: 20).stroke(Theme.stroke))
                }
                PressableCard(action: { showLibrary = true }) {
                    VStack(alignment: .leading, spacing: 8) {
                        Image(systemName: "figure.strengthtraining.traditional").font(.title3).foregroundStyle(Theme.amber)
                        Text("动作库").font(.headline).foregroundStyle(Theme.textPrimary)
                        Text("20 个预置动作，可自定义").font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                    .padding(16).frame(maxWidth: .infinity, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 20).fill(Theme.card))
                    .overlay(RoundedRectangle(cornerRadius: 20).stroke(Theme.stroke))
                }
            }
        }
    }

    private var inProgressSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("进行中的训练").font(.headline).foregroundStyle(Theme.textPrimary)
            ForEach(inProgress, id: \.id) { session in
                PressableCard(action: { activeSession = session }) {
                    HStack(spacing: 12) {
                        Image(systemName: "figure.run").foregroundStyle(Theme.accent)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(session.title).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                            Text("\(dateShort(session.date)) 开始 · 可继续记录").font(.caption).foregroundStyle(Theme.textSecondary)
                        }
                        Spacer()
                        Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                    .padding(16)
                    .background(RoundedRectangle(cornerRadius: 18).fill(Theme.cardRaised))
                    .overlay(RoundedRectangle(cornerRadius: 18).stroke(Theme.accent.opacity(0.35)))
                }
            }
        }
    }

    private var plansSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("训练计划").font(.headline).foregroundStyle(Theme.textPrimary)
                Spacer()
                Button("新建计划") { showPlanEditor = true }
                    .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
            }
            if plans.isEmpty {
                EmptyStateView(systemImage: "calendar", title: "还没有训练计划", message: "新建计划后，可按训练日安排动作与目标组数。")
                    .fitnessCard()
            } else {
                VStack(spacing: 10) {
                    ForEach(plans, id: \.id) { plan in
                        PressableCard(action: { selectedPlan = plan }) {
                            HStack(spacing: 12) {
                                Image(systemName: "calendar.badge.checkmark").foregroundStyle(Theme.accent)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(plan.name).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                    if let goal = plan.goalNote, !goal.isEmpty {
                                        Text(goal).font(.caption).foregroundStyle(Theme.textSecondary).lineLimit(1)
                                    }
                                    Text("\(plan.days.count) 个训练日").font(.caption).foregroundStyle(Theme.textSecondary)
                                }
                                Spacer()
                                Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.textSecondary)
                            }
                            .padding(16)
                            .background(RoundedRectangle(cornerRadius: 18).fill(Theme.card))
                            .overlay(RoundedRectangle(cornerRadius: 18).stroke(Theme.stroke))
                        }
                    }
                }
            }
        }
    }

    private var historySection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("历史训练").font(.headline).foregroundStyle(Theme.textPrimary)
            if finished.isEmpty {
                EmptyStateView(systemImage: "clock.arrow.circlepath", title: "暂无历史训练", message: "完成一次训练后，记录会保存在这里。")
                    .fitnessCard()
            } else {
                VStack(spacing: 10) {
                    ForEach(finished, id: \.id) { session in
                        PressableCard(action: { detailSession = session }) {
                            HStack(spacing: 12) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(session.title).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                    Text(dateShort(session.date)).font(.caption).foregroundStyle(Theme.textSecondary)
                                }
                                Spacer()
                                Text("共 \(session.totalSets) 组").font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
                                Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.textSecondary)
                            }
                            .padding(16)
                            .background(RoundedRectangle(cornerRadius: 18).fill(Theme.card))
                            .overlay(RoundedRectangle(cornerRadius: 18).stroke(Theme.stroke))
                        }
                    }
                }
            }
        }
    }

    @MainActor
    private func startNew(bodyPart: String) {
        let title = WorkoutService.defaultTitle(bodyPart: bodyPart)
        let session = WorkoutService.startBlank(title: title, in: modelContext)
        saveContext(modelContext)
        activeSession = session
    }
}

// MARK: - 创建训练（选择部位）

struct NewWorkoutSheetView: View {
    @Environment(\.dismiss) private var dismiss
    var onSelect: (String) -> Void

    private let options: [(part: String, sub: String, icon: String, tint: Color)] = [
        ("胸部+二头", "胸肌 · 二头肌", "dumbbell.fill", Theme.accent),
        ("背部+三头", "背部 · 三头肌", "flame.fill", Theme.amber),
        ("肩部", "三角肌", "bolt.fill", Theme.danger),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text("创建训练").font(.title2.weight(.bold)).foregroundStyle(Theme.textPrimary)
                Text("选择今天练的部位，名称自动生成，训练中可添加任意动作")
                    .font(.caption).foregroundStyle(Theme.textSecondary)
            }
            ForEach(options, id: \.part) { option in
                Button {
                    onSelect(option.part)
                    dismiss()
                } label: {
                    HStack(spacing: 12) {
                        Image(systemName: option.icon)
                            .font(.headline)
                            .foregroundStyle(option.tint)
                            .frame(width: 44, height: 44)
                            .background(Circle().fill(option.tint.opacity(0.16)))
                        VStack(alignment: .leading, spacing: 3) {
                            Text(option.part).font(.headline).foregroundStyle(Theme.textPrimary)
                            Text(option.sub).font(.caption).foregroundStyle(Theme.textSecondary)
                            Text(WorkoutService.defaultTitle(bodyPart: option.part))
                                .font(.caption2).foregroundStyle(option.tint)
                        }
                        Spacer()
                        Image(systemName: "chevron.right")
                            .font(.caption.weight(.bold)).foregroundStyle(Theme.textSecondary)
                    }
                    .padding(14)
                    .background(RoundedRectangle(cornerRadius: 16).fill(Theme.cardRaised))
                    .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.stroke))
                }
                .buttonStyle(PressableButtonStyle())
            }
            Spacer()
        }
        .padding(20)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .appBackground()
    }
}

// MARK: - 计划详情

struct PlanDetailView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var plan: WorkoutPlan
    var onStart: (WorkoutSession) -> Void

    @State private var showEditPlan = false
    @State private var editingDay: PlanDay?
    @State private var confirmDeletePlan = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if let goal = plan.goalNote, !goal.isEmpty {
                    Text(goal).font(.subheadline).foregroundStyle(Theme.textSecondary)
                }
                HStack {
                    Text("训练日").font(.headline).foregroundStyle(Theme.textPrimary)
                    Spacer()
                    Button("添加训练日") { addDay() }
                        .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
                }
                if plan.days.isEmpty {
                    EmptyStateView(systemImage: "calendar.badge.plus", title: "还没有训练日", message: "添加训练日后，为每个训练日配置动作。")
                        .fitnessCard()
                } else {
                    VStack(spacing: 10) {
                        ForEach(plan.days.sorted(by: { $0.sortOrder < $1.sortOrder }), id: \.id) { day in
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(day.name).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                        Text(day.isRestDay ? "休息日" : "\(day.planExercises.count) 个动作").font(.caption).foregroundStyle(Theme.textSecondary)
                                    }
                                    Spacer()
                                    if !day.isRestDay && !day.planExercises.isEmpty {
                                        Button("开始训练") { start(day: day) }
                                            .font(.caption.weight(.bold))
                                            .padding(.horizontal, 12).padding(.vertical, 8)
                                            .background(Capsule().fill(Theme.accent))
                                            .foregroundStyle(Color.black)
                                    }
                                    Button("编辑") { editingDay = day }
                                        .font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
                                }
                                if !day.isRestDay {
                                    ForEach(day.planExercises.sorted(by: { $0.sortOrder < $1.sortOrder }), id: \.id) { pe in
                                        HStack {
                                            Text(pe.exerciseNameSnapshot).font(.caption).foregroundStyle(Theme.textPrimary)
                                            Spacer()
                                            Text("\(pe.targetSets) 组\(repsText(pe))").font(.caption).foregroundStyle(Theme.textSecondary)
                                        }
                                    }
                                }
                            }
                            .padding(16)
                            .background(RoundedRectangle(cornerRadius: 18).fill(Theme.card))
                            .overlay(RoundedRectangle(cornerRadius: 18).stroke(Theme.stroke))
                        }
                    }
                }
                Button(role: .destructive) { confirmDeletePlan = true } label: {
                    Label("删除此计划（不删除历史训练）", systemImage: "trash")
                        .frame(maxWidth: .infinity)
                }
                .padding(14)
                .foregroundStyle(Theme.danger)
                .background(RoundedRectangle(cornerRadius: 16).fill(Theme.card))
            }
            .padding(16)
        }
        .appBackground()
        .navigationTitle(plan.name)
        .inlineToolbarTitle()
        .toolbarBackground(Theme.background, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button("编辑计划") { showEditPlan = true }
            }
        }
        .sheet(isPresented: $showEditPlan) { PlanEditorView(existing: plan) }
        .sheet(item: $editingDay) { day in
            NavigationStack { DayEditorView(plan: plan, day: day) }
        }
        .confirmationDialog("删除此计划？", isPresented: $confirmDeletePlan, titleVisibility: .visible) {
            Button("删除计划", role: .destructive) { deletePlan() }
            Button("取消", role: .cancel) {}
        } message: {
            Text("将删除计划模板及其训练日配置，历史训练记录会保留。")
        }
    }

    private func repsText(_ pe: PlanExercise) -> String {
        if let lo = pe.targetRepsMin, let hi = pe.targetRepsMax { return " · \(lo)–\(hi) 次" }
        if let lo = pe.targetRepsMin { return " · \(lo) 次起" }
        return ""
    }

    @MainActor
    private func addDay() {
        let day = PlanDay(name: "训练日 \(plan.days.count + 1)", sortOrder: plan.days.count)
        day.plan = plan
        plan.days.append(day)
        modelContext.insert(day)
        saveContext(modelContext)
        editingDay = day
    }

    @MainActor
    private func deletePlan() {
        modelContext.delete(plan)
        saveContext(modelContext)
        dismiss()
    }

    @MainActor
    private func start(day: PlanDay) {
        let session = WorkoutService.startFromPlanDay(day, plan: plan, in: modelContext)
        saveContext(modelContext)
        dismiss()
        onStart(session)
    }
}

extension View {
    func inlineToolbarTitle() -> some View { navigationBarTitleDisplayMode(.inline) }
}

// MARK: - 计划编辑

struct PlanEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var existing: WorkoutPlan?

    @State private var name = ""
    @State private var goalNote = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("计划信息") {
                    TextField("计划名称，如：增肌计划", text: $name)
                    TextField("目标备注（可选）", text: $goalNote, axis: .vertical)
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle(existing == nil ? "新建计划" : "编辑计划")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消") { dismissAfterKeyboard { dismiss() } } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") { save() }.disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear {
                if let existing { name = existing.name; goalNote = existing.goalNote ?? "" }
            }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func save() {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        if let existing {
            existing.name = trimmed
            existing.goalNote = goalNote.isEmpty ? nil : goalNote
        } else {
            modelContext.insert(WorkoutPlan(name: trimmed, goalNote: goalNote.isEmpty ? nil : goalNote))
        }
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}

// MARK: - 训练日编辑

struct DayEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var plan: WorkoutPlan
    var day: PlanDay

    @State private var showExercisePicker = false
    @State private var editingPlanExercise: PlanExercise?
    @State private var confirmDeleteDay = false

    var body: some View {
        List {
            Section {
                TextField("训练日名称", text: Binding(
                    get: { day.name },
                    set: { day.name = $0; saveContext(modelContext) }
                ))
                Toggle("休息日", isOn: Binding(
                    get: { day.isRestDay },
                    set: { day.isRestDay = $0; saveContext(modelContext) }
                ))
                Picker("星期", selection: Binding(
                    get: { day.weekday ?? 0 },
                    set: { day.weekday = $0 == 0 ? nil : $0; saveContext(modelContext) }
                )) {
                    Text("不指定").tag(0)
                    ForEach(1...7, id: \.self) { Text(["周一","周二","周三","周四","周五","周六","周日"][$0 - 1]).tag($0) }
                }
            } header: { Text("训练日") }

            Section {
                if day.planExercises.isEmpty {
                    Text("还没有动作，点击下方添加").foregroundStyle(Theme.textSecondary)
                }
                ForEach(day.planExercises.sorted(by: { $0.sortOrder < $1.sortOrder }), id: \.id) { pe in
                    Button { editingPlanExercise = pe } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(pe.exerciseNameSnapshot).foregroundStyle(Theme.textPrimary)
                                Text(targetSummary(pe)).font(.caption).foregroundStyle(Theme.textSecondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.textSecondary)
                        }
                    }
                }
                .onDelete { offsets in
                    let sorted = day.planExercises.sorted(by: { $0.sortOrder < $1.sortOrder })
                    for i in offsets { remove(pe: sorted[i]) }
                }
                .onMove { indices, dest in move(indices: indices, to: dest) }
                Button { resignKeyboard(); showExercisePicker = true } label: { Label("添加动作", systemImage: "plus") }
            } header: { Text("动作（左滑删除，长按拖动排序）") }

            Section {
                Button(role: .destructive) { confirmDeleteDay = true } label: { Label("删除此训练日", systemImage: "trash") }
            }
        }
        .scrollContentBackground(.hidden)
        .background(Theme.background)
        .navigationTitle("编辑训练日")
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .confirmationAction) { Button("完成") { dismissAfterKeyboard { dismiss() } } }
            ToolbarItem(placement: .topBarTrailing) { EditButton() }
        }
        .sheet(isPresented: $showExercisePicker) {
            NavigationStack {
                ExercisePickerList { exercise in
                    addExercise(exercise)
                    showExercisePicker = false
                }
            }
        }
        .sheet(item: $editingPlanExercise) { pe in
            PlanExerciseEditorView(planExercise: pe)
        }
        .confirmationDialog("删除此训练日？", isPresented: $confirmDeleteDay, titleVisibility: .visible) {
            Button("删除训练日", role: .destructive) { deleteDay() }
            Button("取消", role: .cancel) {}
        } message: { Text("该训练日下的动作配置也会一并删除，历史训练不受影响。") }
    }

    private func targetSummary(_ pe: PlanExercise) -> String {
        var parts = ["\(pe.targetSets) 组"]
        if let lo = pe.targetRepsMin, let hi = pe.targetRepsMax { parts.append("\(lo)–\(hi) 次") }
        else if let lo = pe.targetRepsMin { parts.append("\(lo) 次起") }
        if let w = pe.targetWeightKg { parts.append("目标 \(fmt(w)) kg") }
        if let r = pe.restSeconds { parts.append("休息 \(r)s") }
        return parts.joined(separator: " · ")
    }

    @MainActor
    private func addExercise(_ exercise: Exercise) {
        let pe = PlanExercise(
            exerciseID: exercise.id, exerciseNameSnapshot: exercise.name,
            primaryMuscleSnapshot: exercise.primaryMuscle,
            targetSets: 3, sortOrder: day.planExercises.count
        )
        pe.planDay = day
        day.planExercises.append(pe)
        modelContext.insert(pe)
        saveContext(modelContext)
    }

    @MainActor
    private func remove(pe: PlanExercise) {
        day.planExercises.removeAll { $0.id == pe.id }
        modelContext.delete(pe)
        normalizeOrder()
        saveContext(modelContext)
    }

    @MainActor
    private func move(indices: IndexSet, to destination: Int) {
        var sorted = day.planExercises.sorted(by: { $0.sortOrder < $1.sortOrder })
        sorted.move(fromOffsets: indices, toOffset: destination)
        for (i, pe) in sorted.enumerated() { pe.sortOrder = i }
        saveContext(modelContext)
    }

    @MainActor
    private func normalizeOrder() {
        for (i, pe) in day.planExercises.sorted(by: { $0.sortOrder < $1.sortOrder }).enumerated() { pe.sortOrder = i }
    }

    @MainActor
    private func deleteDay() {
        plan.days.removeAll { $0.id == day.id }
        modelContext.delete(day)
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}

// MARK: - 计划动作编辑

struct PlanExerciseEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var planExercise: PlanExercise

    @State private var targetSets = 3
    @State private var hasRepsRange = false
    @State private var repsMin = 8
    @State private var repsMax = 12
    @State private var hasWeight = false
    @State private var weightText = ""
    @State private var hasRest = false
    @State private var restText = ""
    @State private var notes = ""

    var body: some View {
        NavigationStack {
            Form {
                Section(planExercise.exerciseNameSnapshot) {
                    Stepper("目标组数：\(targetSets) 组", value: $targetSets, in: 1...20)
                    Toggle("设置次数范围", isOn: $hasRepsRange)
                    if hasRepsRange {
                        Stepper("最少次数：\(repsMin)", value: $repsMin, in: 1...100)
                        Stepper("最多次数：\(repsMax)", value: $repsMax, in: 1...100)
                    }
                    Toggle("设置目标重量", isOn: $hasWeight)
                    if hasWeight {
                        TextField("目标重量 kg", text: $weightText).keyboardType(.decimalPad)
                    }
                    Toggle("设置组间休息", isOn: $hasRest)
                    if hasRest {
                        TextField("休息秒数", text: $restText).keyboardType(.numberPad)
                    }
                    TextField("备注（可选）", text: $notes, axis: .vertical)
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle("配置动作")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消") { dismissAfterKeyboard { dismiss() } } }
                ToolbarItem(placement: .confirmationAction) { Button("保存") { save() } }
            }
            .onAppear {
                targetSets = planExercise.targetSets
                if let lo = planExercise.targetRepsMin {
                    hasRepsRange = true; repsMin = lo; repsMax = planExercise.targetRepsMax ?? lo
                }
                if let w = planExercise.targetWeightKg { hasWeight = true; weightText = fmt(w) }
                if let r = planExercise.restSeconds { hasRest = true; restText = "\(r)" }
                notes = planExercise.notes ?? ""
            }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func save() {
        planExercise.targetSets = targetSets
        if hasRepsRange {
            planExercise.targetRepsMin = min(repsMin, repsMax)
            planExercise.targetRepsMax = max(repsMin, repsMax)
        } else {
            planExercise.targetRepsMin = nil
            planExercise.targetRepsMax = nil
        }
        planExercise.targetWeightKg = hasWeight ? Double(weightText) : nil
        planExercise.restSeconds = hasRest ? Int(restText) : nil
        planExercise.notes = notes.isEmpty ? nil : notes
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}

// MARK: - 动作选择列表（通用）

struct ExercisePickerList: View {
    var onSelect: (Exercise) -> Void
    @Query(sort: \Exercise.name) private var exercises: [Exercise]
    @State private var search = ""

    private var filtered: [Exercise] {
        if search.isEmpty { return exercises }
        return exercises.filter { $0.name.localizedStandardContains(search) || $0.primaryMuscle.localizedStandardContains(search) }
    }

    var body: some View {
        List {
            ForEach(MuscleGroup.allCases, id: \.rawValue) { group in
                let items = filtered.filter { $0.primaryMuscle == group.rawValue }
                if !items.isEmpty {
                    Section(group.rawValue) {
                        ForEach(items, id: \.id) { ex in
                            Button { resignKeyboard(); onSelect(ex) } label: {
                                HStack {
                                    Text(ex.name).foregroundStyle(Theme.textPrimary)
                                    if ex.isCustom {
                                        Text("自定义").font(.caption2).padding(.horizontal, 6).padding(.vertical, 2)
                                            .background(Capsule().fill(Theme.accent.opacity(0.2))).foregroundStyle(Theme.accent)
                                    }
                                    Spacer()
                                    Image(systemName: "plus.circle").foregroundStyle(Theme.accent)
                                }
                            }
                        }
                    }
                }
            }
        }
        .scrollContentBackground(.hidden)
        .background(Theme.background)
        .navigationTitle("选择动作")
        .toolbarColorScheme(.dark, for: .navigationBar)
        .searchable(text: $search, prompt: "搜索动作或肌群")
    }
}

// MARK: - 动作库

struct ExerciseLibraryView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Exercise.name) private var exercises: [Exercise]
    @State private var search = ""
    @State private var editing: Exercise?
    @State private var historyExercise: Exercise?
    @State private var showCreate = false

    private var filtered: [Exercise] {
        if search.isEmpty { return exercises }
        return exercises.filter { $0.name.localizedStandardContains(search) || $0.primaryMuscle.localizedStandardContains(search) }
    }

    var body: some View {
        List {
            ForEach(MuscleGroup.allCases, id: \.rawValue) { group in
                let items = filtered.filter { $0.primaryMuscle == group.rawValue }
                if !items.isEmpty {
                    Section {
                        ForEach(items, id: \.id) { ex in
                            HStack {
                                Button { resignKeyboard(); editing = ex } label: {
                                    HStack {
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(ex.name).foregroundStyle(Theme.textPrimary)
                                            if let eq = ex.equipment, !eq.isEmpty {
                                                Text(eq).font(.caption).foregroundStyle(Theme.textSecondary)
                                            }
                                        }
                                        if ex.isCustom {
                                            Text("自定义").font(.caption2).padding(.horizontal, 6).padding(.vertical, 2)
                                                .background(Capsule().fill(Theme.accent.opacity(0.2))).foregroundStyle(Theme.accent)
                                        }
                                    }
                                }
                                Spacer()
                                Button { resignKeyboard(); historyExercise = ex } label: {
                                    Image(systemName: "chart.line.uptrend.xyaxis")
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundStyle(Theme.accent)
                                        .frame(width: 32, height: 32)
                                        .background(Circle().fill(Theme.cardRaised))
                                }
                                .buttonStyle(PressableButtonStyle())
                                .accessibilityLabel("查看\(ex.name)的进步曲线")
                            }
                        }
                    } header: { Text(group.rawValue) }
                }
            }
        }
        .scrollContentBackground(.hidden)
        .background(Theme.background)
        .navigationTitle("动作库")
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { resignKeyboard(); showCreate = true } label: { Image(systemName: "plus") }
            }
        }
        .searchable(text: $search, prompt: "搜索动作或肌群")
        .sheet(item: $editing) { ex in ExerciseEditorView(existing: ex) }
        .sheet(isPresented: $showCreate) { ExerciseEditorView(existing: nil) }
        .navigationDestination(item: $historyExercise) { ex in
            ExerciseHistoryView(exercise: ex)
        }
    }
}

struct ExerciseEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var existing: Exercise?

    @State private var name = ""
    @State private var muscle: MuscleGroup = .chest
    @State private var secondaryText = ""
    @State private var equipment = ""
    @State private var exerciseType = ""
    @State private var notes = ""
    @State private var confirmDelete = false

    var body: some View {
        NavigationStack {
            Form {
                Section("基本信息") {
                    TextField("动作名称", text: $name)
                    Picker("主要肌群", selection: $muscle) {
                        ForEach(MuscleGroup.allCases, id: \.rawValue) { Text($0.rawValue).tag($0) }
                    }
                    TextField("辅助肌群（多个用、分隔，如：三头肌）", text: $secondaryText)
                    TextField("器械（可选，如：哑铃/绳索）", text: $equipment)
                    TextField("类型（可选）", text: $exerciseType)
                    TextField("备注（可选）", text: $notes, axis: .vertical)
                }
                if existing != nil {
                    Section {
                        Button(role: .destructive) { confirmDelete = true } label: { Label("删除此动作", systemImage: "trash") }
                    } footer: {
                        Text("删除后，历史训练中的该动作快照仍会保留。")
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle(existing == nil ? "新建动作" : "编辑动作")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消") { dismissAfterKeyboard { dismiss() } } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") { save() }.disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear {
                if let ex = existing {
                    name = ex.name
                    muscle = MuscleGroup(rawValue: ex.primaryMuscle) ?? .chest
                    secondaryText = ex.secondaryMuscles.joined(separator: "、")
                    equipment = ex.equipment ?? ""
                    exerciseType = ex.exerciseType ?? ""
                    notes = ex.notes ?? ""
                }
            }
            .confirmationDialog("删除此动作？", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("删除", role: .destructive) { deleteExisting() }
                Button("取消", role: .cancel) {}
            } message: { Text("历史训练快照不会受影响。") }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func save() {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        let secondary = secondaryText.split(separator: "、").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        if let ex = existing {
            ex.name = trimmed
            ex.primaryMuscle = muscle.rawValue
            ex.secondaryMuscles = secondary
            ex.equipment = equipment.isEmpty ? nil : equipment
            ex.exerciseType = exerciseType.isEmpty ? nil : exerciseType
            ex.notes = notes.isEmpty ? nil : notes
        } else {
            modelContext.insert(Exercise(
                name: trimmed, primaryMuscle: muscle.rawValue, secondaryMuscles: secondary,
                equipment: equipment.isEmpty ? nil : equipment,
                exerciseType: exerciseType.isEmpty ? nil : exerciseType,
                notes: notes.isEmpty ? nil : notes, isCustom: true
            ))
        }
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }

    @MainActor
    private func deleteExisting() {
        if let ex = existing { modelContext.delete(ex) }
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}

// MARK: - 训练记录（练完一组记一组）

struct EntryEditorCard: View {
    @Environment(\.modelContext) private var modelContext
    var entry: WorkoutExerciseEntry

    @State private var suggestion: [WorkoutSet] = []
    @State private var currentWeight: Double = 20
    @State private var currentReps: Int = 10
    @State private var initialized = false
    @State private var editingSet: WorkoutSet?
    @State private var loggedPulse = 0
    @State private var showCompleteConfirm = false

    private var sortedSets: [WorkoutSet] { entry.sets.sorted(by: { $0.setIndex < $1.setIndex }) }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(entry.exerciseNameSnapshot).font(.headline).foregroundStyle(Theme.textPrimary)
                    Text(entry.primaryMuscleSnapshot).font(.caption).foregroundStyle(Theme.textSecondary)
                    actionTimer
                }
                Spacer()
                if entry.isCompleted {
                    Label("已完成", systemImage: "checkmark.seal.fill")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(Color.black)
                        .padding(.horizontal, 10).padding(.vertical, 5)
                        .background(Capsule().fill(Theme.accent))
                } else if !sortedSets.isEmpty {
                    Text("已记 \(sortedSets.count) 组")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(Theme.accent)
                        .padding(.horizontal, 10).padding(.vertical, 5)
                        .background(Capsule().fill(Theme.accent.opacity(0.18)))
                }
            }

            if entry.isCompleted {
                completedSection
            } else {
                if sortedSets.isEmpty, let first = suggestion.first {
                    Text("上次第一组 \(fmt(first.weightKg))kg × \(first.reps) 次，练完点下方记录")
                        .font(.caption).foregroundStyle(Theme.textSecondary)
                }

                if !sortedSets.isEmpty {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 92), spacing: 8)], spacing: 8) {
                        ForEach(Array(sortedSets.enumerated()), id: \.offset) { idx, set in
                            Button { editingSet = set } label: {
                                Text("\(idx + 1). \(fmt(set.weightKg))kg×\(set.reps)" + (set.restSecondsBefore.map { " · 休\($0)秒" } ?? ""))
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(Theme.textPrimary)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 8)
                                    .background(RoundedRectangle(cornerRadius: 10).fill(Theme.accent.opacity(0.16)))
                            }
                            .buttonStyle(PressableButtonStyle())
                        }
                    }
                    .animation(.spring(response: 0.4, dampingFraction: 0.8), value: sortedSets.count)
                }

                restBanner

                loggerPanel

                HStack(spacing: 10) {
                    Button(role: .destructive) { deleteLastSet() } label: {
                        Label("删最后一组", systemImage: "delete.left").font(.caption.weight(.semibold))
                    }
                    .disabled(sortedSets.isEmpty)
                    Spacer()
                    if !sortedSets.isEmpty {
                        Text("点已记组可修改").font(.caption2).foregroundStyle(Theme.textSecondary)
                    }
                }

                if entry.session?.isFinished != true {
                    Button { showCompleteConfirm = true } label: {
                        Label("完成本动作", systemImage: "flag.checkered")
                            .font(.headline.weight(.semibold))
                            .frame(maxWidth: .infinity).padding(.vertical, 12)
                            .foregroundStyle(Theme.accent)
                            .background(RoundedRectangle(cornerRadius: 14).stroke(Theme.accent.opacity(0.55)))
                    }
                    .buttonStyle(PressableButtonStyle())
                    .disabled(sortedSets.isEmpty)
                    .opacity(sortedSets.isEmpty ? 0.4 : 1)
                }
            }
        }
        .fitnessCard()
        .task { initializeIfNeeded() }
        .sensoryFeedback(.success, trigger: loggedPulse)
        .sheet(item: $editingSet) { set in
            SetEditSheet(set: set) { deleteSet(set) }
                .presentationDetents([.medium])
        }
        .alert("完成本动作？", isPresented: $showCompleteConfirm) {
            Button("取消", role: .cancel) {}
            Button("完成本动作") { completeCurrentExercise() }
        } message: {
            Text("完成后该动作不可再修改，计时器将停止并定格用时。")
        }
    }

    /// 动作计时：进行中实时累计；点“完成本动作”后定格，不再走字。
    @ViewBuilder
    private var actionTimer: some View {
        if !entry.isCompleted, entry.session?.isFinished == false,
           let start = entry.startedAt ?? sortedSets.first?.recordedAt {
            TimelineView(.periodic(from: .now, by: 1)) { context in
                let elapsed = max(0, Int(context.date.timeIntervalSince(start)))
                Label(formatClock(elapsed), systemImage: "timer")
                    .font(.caption2).foregroundStyle(Theme.textSecondary)
                    .monospacedDigit()
            }
        }
    }

    /// 已完成的动作：组标签只读，显示定格用时与末组后休息，不可再变动。
    @ViewBuilder
    private var completedSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            if !sortedSets.isEmpty {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 92), spacing: 8)], spacing: 8) {
                    ForEach(Array(sortedSets.enumerated()), id: \.offset) { idx, set in
                        Text("\(idx + 1). \(fmt(set.weightKg))kg×\(set.reps)" + (set.restSecondsBefore.map { " · 休\($0)秒" } ?? ""))
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(Theme.textPrimary)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 8)
                            .background(RoundedRectangle(cornerRadius: 10).fill(Theme.accent.opacity(0.16)))
                    }
                }
            }
            HStack(spacing: 14) {
                if let duration = entry.durationSeconds {
                    Label("用时 \(formatClock(duration))", systemImage: "timer")
                        .font(.caption.weight(.semibold)).foregroundStyle(Theme.textPrimary).monospacedDigit()
                }
                if let rest = entry.restSecondsAfter {
                    Label("末组后休息 \(rest) 秒", systemImage: "hourglass")
                        .font(.caption).foregroundStyle(Theme.textSecondary).monospacedDigit()
                }
                Spacer()
                Label("已锁定", systemImage: "lock.fill")
                    .font(.caption2).foregroundStyle(Theme.textSecondary)
            }
        }
        .transition(.opacity.combined(with: .scale(scale: 0.98)))
    }

    @MainActor
    private func completeCurrentExercise() {
        WorkoutService.completeExercise(entry, in: modelContext)
        loggedPulse += 1
    }

    private var loggerPanel: some View {
        VStack(spacing: 12) {
            HStack(spacing: 14) {
                VStack(spacing: 6) {
                    Text("重量 kg").font(.caption2).foregroundStyle(Theme.textSecondary)
                    HStack(spacing: 8) {
                        stepButton("minus") { currentWeight = max(0, currentWeight - 2.5) }
                        TextField("0", value: $currentWeight, format: .number.precision(.fractionLength(0...1)))
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.center)
                            .font(.title3.weight(.bold))
                            .foregroundStyle(Theme.textPrimary)
                            .frame(width: 62)
                        stepButton("plus") { currentWeight += 2.5 }
                    }
                }
                Text("×").font(.title3).foregroundStyle(Theme.textSecondary)
                VStack(spacing: 6) {
                    Text("次数").font(.caption2).foregroundStyle(Theme.textSecondary)
                    HStack(spacing: 8) {
                        stepButton("minus") { currentReps = max(0, currentReps - 1) }
                        TextField("0", value: $currentReps, format: .number)
                            .keyboardType(.numberPad)
                            .multilineTextAlignment(.center)
                            .font(.title3.weight(.bold))
                            .foregroundStyle(Theme.textPrimary)
                            .frame(width: 52)
                        stepButton("plus") { currentReps += 1 }
                    }
                }
            }

            HStack(spacing: 8) {
                ForEach([6, 8, 10, 12, 15], id: \.self) { r in
                    Button { currentReps = r } label: {
                        Text("\(r)")
                            .font(.caption.weight(.semibold))
                            .frame(maxWidth: .infinity).padding(.vertical, 7)
                            .foregroundStyle(currentReps == r ? Color.black : Theme.textPrimary)
                            .background(Capsule().fill(currentReps == r ? Theme.accent : Theme.card))
                    }
                    .buttonStyle(PressableButtonStyle())
                }
            }

            Button { logSet() } label: {
                Label("完成本组并记录（第 \(sortedSets.count + 1) 组）", systemImage: "checkmark")
                    .font(.headline.weight(.bold))
                    .frame(maxWidth: .infinity).padding(.vertical, 14)
                    .foregroundStyle(Color.black)
                    .background(RoundedRectangle(cornerRadius: 14).fill(Theme.accent))
            }
            .buttonStyle(PressableButtonStyle())
            .disabled(currentReps <= 0)
            .opacity(currentReps <= 0 ? 0.4 : 1)
        }
        .padding(14)
        .background(RoundedRectangle(cornerRadius: 16).fill(Theme.cardRaised))
    }

    @ViewBuilder
    private func stepButton(_ systemImage: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: systemImage)
                .font(.caption.weight(.bold))
                .foregroundStyle(Theme.textPrimary)
                .frame(width: 32, height: 32)
                .background(Circle().fill(Theme.card))
        }
        .buttonStyle(PressableButtonStyle())
    }

    @MainActor
    private func initializeIfNeeded() {
        guard !initialized else { return }
        initialized = true
        suggestion = WorkoutService.lastPerformanceSets(
            exerciseID: entry.exerciseID,
            exerciseName: entry.exerciseNameSnapshot,
            in: modelContext
        )
        if let last = sortedSets.last {
            currentWeight = last.weightKg
            currentReps = last.reps > 0 ? last.reps : 10
        } else if let first = suggestion.first {
            currentWeight = first.weightKg
            currentReps = first.reps
        } else {
            currentWeight = 20
            currentReps = 10
        }
    }

    /// 组间休息计时条：上一组点记录起实时累计，记完下一组自动停表并把秒数存到新组上。
    /// 仅进行中的训练显示；超过 6 小时视为隔天续练，不再计入休息。
    @ViewBuilder
    private var restBanner: some View {
        if entry.session?.isFinished == false,
           let recordedAt = sortedSets.last?.recordedAt {
            TimelineView(.periodic(from: .now, by: 1)) { context in
                let elapsed = max(0, Int(context.date.timeIntervalSince(recordedAt)))
                let target = entry.targetRestSeconds.flatMap { $0 > 0 ? $0 : nil }
                let overTarget = target.map { elapsed > $0 } ?? false
                VStack(alignment: .leading, spacing: 7) {
                    HStack(spacing: 8) {
                        Image(systemName: "timer")
                            .foregroundStyle(overTarget ? Theme.amber : Theme.accent)
                        Text("组间休息 \(formatClock(elapsed))")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(Theme.textPrimary)
                            .monospacedDigit()
                        if let target {
                            Text(overTarget ? "已超过目标 \(formatClock(target))" : "目标 \(formatClock(target))")
                                .font(.caption).foregroundStyle(overTarget ? Theme.amber : Theme.textSecondary)
                        }
                        Spacer()
                        Text("练完点记录停表").font(.caption2).foregroundStyle(Theme.textSecondary)
                    }
                    if let target, target > 0 {
                        GeometryReader { geo in
                            ZStack(alignment: .leading) {
                                Capsule().fill(Theme.card).frame(height: 6)
                                Capsule()
                                    .fill(overTarget ? Theme.amber : Theme.accent)
                                    .frame(width: geo.size.width * min(Double(elapsed) / Double(target), 1), height: 6)
                            }
                        }
                        .frame(height: 6)
                        .animation(.linear(duration: 0.5), value: elapsed)
                    }
                }
                .padding(12)
                .background(RoundedRectangle(cornerRadius: 14).fill(Theme.accent.opacity(0.10)))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(Theme.accent.opacity(0.25)))
                .transition(.opacity.combined(with: .scale(scale: 0.98)))
            }
        }
    }

    @MainActor
    private func logSet() {
        guard !entry.isCompleted else { return }
        let now = Date()
        let nextIndex = sortedSets.count
        // 休息秒数 = 上一组记录时间到本组记录时间的间隔（隔天续练超过 6 小时不计）
        var rest = WorkoutService.restSeconds(from: sortedSets.last?.recordedAt, to: now)
        if let r = rest, r > 6 * 3600 { rest = nil }
        let set = WorkoutSet(
            setIndex: nextIndex, weightKg: max(0, currentWeight), reps: max(0, currentReps),
            recordedAt: now, restSecondsBefore: rest
        )
        set.entry = entry
        entry.sets.append(set)
        modelContext.insert(set)
        saveContext(modelContext)
        loggedPulse += 1
        // 下一组：次数带出上次同组表现，重量保持当前（可继续用 +/- 提重）
        if nextIndex + 1 < suggestion.count {
            currentReps = suggestion[nextIndex + 1].reps
        }
    }

    @MainActor
    private func deleteLastSet() {
        guard let last = sortedSets.last else { return }
        deleteSet(last)
    }

    @MainActor
    private func deleteSet(_ set: WorkoutSet) {
        guard !entry.isCompleted else { return }
        entry.sets.removeAll { $0.id == set.id }
        modelContext.delete(set)
        normalize()
        saveContext(modelContext)
    }

    @MainActor
    private func normalize() {
        for (i, s) in entry.sets.sorted(by: { $0.setIndex < $1.setIndex }).enumerated() { s.setIndex = i }
    }
}

/// 点已记组时修改单组
struct SetEditSheet: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var set: WorkoutSet
    var onDelete: () -> Void
    @State private var weight: Double
    @State private var reps: Int

    init(set: WorkoutSet, onDelete: @escaping () -> Void) {
        self.set = set
        self.onDelete = onDelete
        _weight = State(initialValue: set.weightKg)
        _reps = State(initialValue: set.reps)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Text("修改本组").font(.headline).foregroundStyle(Theme.textPrimary)
            if let rest = set.restSecondsBefore {
                Label("本组前组间休息 \(formatClock(rest))（\(rest) 秒）", systemImage: "timer")
                    .font(.caption).foregroundStyle(Theme.textSecondary)
            }
            HStack {
                Text("重量").foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("\(fmt(weight)) kg").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textSecondary)
                Stepper("", value: $weight, in: 0...1000, step: 2.5).labelsHidden()
            }
            HStack {
                Text("次数").foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("\(reps) 次").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textSecondary)
                Stepper("", value: $reps, in: 0...200).labelsHidden()
            }
            HStack(spacing: 12) {
                TextField("重量 kg", value: $weight, format: .number.precision(.fractionLength(0...1)))
                    .keyboardType(.decimalPad).textFieldStyle(.roundedBorder).multilineTextAlignment(.center)
                TextField("次数", value: $reps, format: .number)
                    .keyboardType(.numberPad).textFieldStyle(.roundedBorder).multilineTextAlignment(.center)
            }
            Button {
                set.weightKg = max(0, weight)
                set.reps = max(0, reps)
                saveContext(modelContext)
                dismissAfterKeyboard { dismiss() }
            } label: {
                Text("保存修改").font(.headline.weight(.bold)).frame(maxWidth: .infinity).padding(.vertical, 13)
                    .foregroundStyle(Color.black).background(RoundedRectangle(cornerRadius: 12).fill(Theme.accent))
            }
            .buttonStyle(PressableButtonStyle())
            Button(role: .destructive) { onDelete(); dismissAfterKeyboard { dismiss() } } label: {
                Label("删除本组", systemImage: "trash").frame(maxWidth: .infinity)
            }
            Spacer()
        }
        .padding(20)
        .appBackground()
    }
}

// MARK: - 进行中训练

struct ActiveWorkoutView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var session: WorkoutSession

    @State private var showPicker = false
    @State private var confirmFinish = false
    @State private var nowTick = Date()

    private var sortedEntries: [WorkoutExerciseEntry] { session.entries.sorted(by: { $0.sortOrder < $1.sortOrder }) }

    private var elapsedText: String {
        let end = session.endedAt ?? nowTick
        let secs = max(0, Int(end.timeIntervalSince(session.startedAt)))
        return String(format: "%02d:%02d:%02d", secs / 3600, (secs % 3600) / 60, secs % 60)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                VStack(alignment: .leading, spacing: 8) {
                    TextField("训练标题", text: Binding(
                        get: { session.title },
                        set: { session.title = $0; saveContext(modelContext) }
                    ))
                    .font(.title2.weight(.bold))
                    .foregroundStyle(Theme.textPrimary)
                    HStack(spacing: 16) {
                        Label(elapsedText, systemImage: "timer")
                        Label("\(session.totalSets) 组", systemImage: "list.number")
                    }
                    .font(.caption.weight(.medium))
                    .foregroundStyle(Theme.textSecondary)
                    .contentTransition(.numericText())
                    Text("自动保存 · 退出后可继续训练")
                        .font(.caption2).foregroundStyle(Theme.textSecondary)
                }
                .fitnessCard()

                if sortedEntries.isEmpty {
                    EmptyStateView(systemImage: "plus.dumbbell", title: "还没有动作", message: "点击下方添加第一个动作，开始记录每一组。")
                        .fitnessCard()
                }
                ForEach(sortedEntries, id: \.id) { entry in
                    EntryEditorCard(entry: entry)
                }

                Button { showPicker = true } label: {
                    Label("添加动作", systemImage: "plus.circle.fill")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .foregroundStyle(Theme.accent)
                        .background(RoundedRectangle(cornerRadius: 16).fill(Theme.card))
                        .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.accent.opacity(0.4)))
                }
                .buttonStyle(PressableButtonStyle())

                Button { confirmFinish = true } label: {
                    Label("完成训练", systemImage: "checkmark.circle.fill")
                        .font(.headline.weight(.bold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                        .foregroundStyle(Color.black)
                        .background(RoundedRectangle(cornerRadius: 16).fill(Theme.accent))
                }
                .buttonStyle(PressableButtonStyle())
            }
            .padding(16)
        }
        .appBackground()
        .navigationTitle("训练中")
        .inlineToolbarTitle()
        .toolbarBackground(Theme.background, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .onReceive(Timer.publish(every: 1, on: .main, in: .common).autoconnect()) { nowTick = $0 }
        .sheet(isPresented: $showPicker) {
            NavigationStack {
                ExercisePickerList { exercise in addExercise(exercise) }
            }
        }
        .confirmationDialog("完成本次训练？", isPresented: $confirmFinish, titleVisibility: .visible) {
            Button("完成训练") { finish() }
            Button("继续训练", role: .cancel) {}
        } message: {
            Text("未填写的组将被移除。")
        }
    }

    @MainActor
    private func addExercise(_ exercise: Exercise) {
        _ = WorkoutService.addExercise(to: session, exercise: exercise, in: modelContext)
        saveContext(modelContext)
        showPicker = false
    }

    @MainActor
    private func finish() {
        for entry in session.entries {
            let empty = entry.sets.filter { !$0.isFilled }
            for s in empty {
                entry.sets.removeAll { $0.id == s.id }
                modelContext.delete(s)
            }
        }
        WorkoutService.finish(session, in: modelContext)
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}

// MARK: - 历史训练详情

struct SessionDetailView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var session: WorkoutSession
    var onContinue: () -> Void

    @State private var confirmDelete = false
    @State private var showPicker = false

    private var sortedEntries: [WorkoutExerciseEntry] { session.entries.sorted(by: { $0.sortOrder < $1.sortOrder }) }
    private var durationText: String {
        guard let secs = session.durationSeconds else { return "—" }
        return String(format: "%02d:%02d:%02d", secs / 3600, (secs % 3600) / 60, secs % 60)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                VStack(alignment: .leading, spacing: 8) {
                    Text(session.title).font(.title2.weight(.bold)).foregroundStyle(Theme.textPrimary)
                    if let plan = session.sourcePlanNameSnapshot {
                        Text("来自计划：\(plan)\(session.sourcePlanDayNameSnapshot.map { " · \($0)" } ?? "")")
                            .font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                    HStack(spacing: 16) {
                        Label(dateShort(session.date), systemImage: "calendar")
                        Label(durationText, systemImage: "timer")
                        Label("共 \(session.totalSets) 组", systemImage: "list.number")
                    }
                    .font(.caption).foregroundStyle(Theme.textSecondary)
                }
                .fitnessCard()

                if sortedEntries.isEmpty {
                    EmptyStateView(systemImage: "dumbbell", title: "暂无已记录组数", message: "已完成的训练未记录有效组。")
                        .fitnessCard()
                }
                ForEach(sortedEntries, id: \.id) { entry in
                    EntryEditorCard(entry: entry)
                }

                if !session.isFinished {
                    Button { resignKeyboard(); onContinue(); dismiss() } label: {
                        Label("继续训练", systemImage: "play.circle.fill")
                            .frame(maxWidth: .infinity).padding(.vertical, 14)
                            .foregroundStyle(Color.black)
                            .background(RoundedRectangle(cornerRadius: 16).fill(Theme.accent))
                    }
                }

                Button(role: .destructive) { confirmDelete = true } label: {
                    Label(session.isFinished ? "删除此条训练记录" : "删除此次进行中训练", systemImage: "trash")
                        .frame(maxWidth: .infinity).padding(14)
                }
                .background(RoundedRectangle(cornerRadius: 16).fill(Theme.card))
                .foregroundStyle(Theme.danger)
            }
            .padding(16)
        }
        .appBackground()
        .navigationTitle("训练详情")
        .inlineToolbarTitle()
        .toolbarBackground(Theme.background, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .confirmationDialog("删除此训练记录？", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("删除", role: .destructive) { deleteSession() }
            Button("取消", role: .cancel) {}
        } message: { Text("此操作不可撤销。") }
    }

    @MainActor
    private func deleteSession() {
        modelContext.delete(session)
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}
