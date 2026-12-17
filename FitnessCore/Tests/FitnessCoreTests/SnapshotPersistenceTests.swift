import XCTest
import SwiftData
@testable import FitnessCore

@MainActor
final class SnapshotPersistenceTests: XCTestCase {
    private var container: ModelContainer!

    override func setUp() async throws {
        container = try ModelContainer(
            for: Schema(FitnessSchema.allModels),
            configurations: ModelConfiguration(isStoredInMemoryOnly: true)
        )
    }

    private func seedData() throws -> Data {
        let root = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent().deletingLastPathComponent()
            .deletingLastPathComponent().deletingLastPathComponent()
        return try Data(contentsOf: root.appendingPathComponent("FitnessApp/Resources/foods_seed.json"))
    }

    private func fetch<T: PersistentModel>(_ type: T.Type, in context: ModelContext) -> [T] {
        (try? context.fetch(FetchDescriptor<T>())) ?? []
    }

    func testSeedImportIsIdempotentAndCounts() throws {
        let ctx = container.mainContext
        let first = try SeedImporter.importIfNeeded(context: ctx, foodsJSON: seedData())
        XCTAssertEqual(first, 179)
        let second = try SeedImporter.importIfNeeded(context: ctx, foodsJSON: seedData())
        XCTAssertEqual(second, 0)
        XCTAssertEqual(fetch(Food.self, in: ctx).count, 179)
        XCTAssertEqual(fetch(Exercise.self, in: ctx).count, 20)
        XCTAssertEqual(fetch(Recipe.self, in: ctx).count, 4)
        XCTAssertEqual(fetch(WorkoutSession.self, in: ctx).count, 14)
        let lunchA = try XCTUnwrap(fetch(Recipe.self, in: ctx).first { $0.name.contains("午餐A") })
        XCTAssertEqual(lunchA.items.count, 4)
        XCTAssertEqual(fetch(WorkoutSession.self, in: ctx).count, 14)
    }

    func testHistorySeedContent() throws {
        let ctx = container.mainContext
        _ = try SeedImporter.importIfNeeded(context: ctx, foodsJSON: seedData())
        let descriptor = FetchDescriptor<WorkoutSession>(sortBy: [SortDescriptor(\.date)])
        let sessions = try ctx.fetch(descriptor)
        XCTAssertEqual(sessions.count, 14)

        let first = try XCTUnwrap(sessions.first)
        XCTAssertEqual(first.title, "11月26日训练")
        XCTAssertTrue(first.isFinished)
        XCTAssertEqual(first.sourcePlanNameSnapshot, "历史记录导入")
        let shoulder = try XCTUnwrap(first.entries.first { $0.exerciseNameSnapshot == "器械肩推" })
        let shoulderSets = shoulder.sets.sorted(by: { $0.setIndex < $1.setIndex })
        XCTAssertEqual(shoulderSets.map(\.weightKg), [30, 30, 30, 25, 25])
        XCTAssertEqual(shoulderSets.map(\.reps), [10, 10, 10, 10, 10])
        XCTAssertNotNil(shoulder.exerciseID)

        let last = try XCTUnwrap(sessions.last)
        XCTAssertEqual(last.title, "12月16日训练")
        let incline = try XCTUnwrap(last.entries.first { $0.exerciseNameSnapshot == "上斜卧推" })
        let inclineSets = incline.sets.sorted(by: { $0.setIndex < $1.setIndex })
        XCTAssertEqual(inclineSets.map(\.weightKg), [42.5, 45, 45, 50, 50, 50, 50])
        XCTAssertEqual(inclineSets.map(\.reps), [10, 10, 10, 10, 10, 10, 10])
        XCTAssertEqual(inclineSets[1].restSecondsBefore, 180)
    }

    func testDeletePlanKeepsSessionHistory() throws {
        let ctx = container.mainContext
        let exercise = Exercise(name: "上斜卧推", primaryMuscle: "胸肌")
        ctx.insert(exercise)
        let plan = WorkoutPlan(name: "计划A：增肌训练")
        let day = PlanDay(name: "胸部", sortOrder: 0)
        day.plan = plan
        plan.days.append(day)
        let planExercise = PlanExercise(
            exerciseID: exercise.id, exerciseNameSnapshot: exercise.name,
            primaryMuscleSnapshot: "胸肌", targetSets: 2
        )
        planExercise.planDay = day
        day.planExercises.append(planExercise)
        ctx.insert(plan); ctx.insert(day); ctx.insert(planExercise)
        try ctx.save()

        let session = WorkoutService.startFromPlanDay(day, plan: plan, in: ctx)
        WorkoutService.finish(session, in: ctx)
        try ctx.save()
        let sessionID = session.id

        ctx.delete(plan)
        try ctx.save()

        let sessions = fetch(WorkoutSession.self, in: ctx)
        XCTAssertEqual(sessions.count, 1)
        XCTAssertEqual(sessions.first?.id, sessionID)
        XCTAssertEqual(sessions.first?.sourcePlanNameSnapshot, "计划A：增肌训练")
        XCTAssertEqual(sessions.first?.entries.first?.exerciseNameSnapshot, "上斜卧推")
    }

    func testDietItemSnapshotSurvivesFoodEditAndDelete() throws {
        let ctx = container.mainContext
        _ = try SeedImporter.importIfNeeded(context: ctx, foodsJSON: seedData())
        let chicken = try XCTUnwrap(fetch(Food.self, in: ctx).first { $0.name == "鸡胸肉" })
        let date = Date()
        let item = DietService.addItem(food: chicken, grams: 250, date: date, mealType: .lunch, in: ctx)
        try ctx.save()
        XCTAssertEqual(item.totals.calories, 295, accuracy: 0.001)
        XCTAssertEqual(item.totals.protein, 61.5, accuracy: 0.001)
        XCTAssertEqual(DietService.dayTotals(date: date, in: ctx).calories, 295, accuracy: 0.001)

        chicken.proteinPer100g = 999
        try ctx.save()
        XCTAssertEqual(item.totals.protein, 61.5, accuracy: 0.001)

        ctx.delete(chicken)
        try ctx.save()
        XCTAssertEqual(fetch(DietItem.self, in: ctx).count, 1)
        XCTAssertTrue(fetch(Food.self, in: ctx).allSatisfy { $0.name != "鸡胸肉" })
    }

    func testStartFromPlanLeavesSetsEmptyAndLastPerformanceAvailable() throws {
        let ctx = container.mainContext
        let exercise = Exercise(name: "上斜卧推", primaryMuscle: "胸肌")
        ctx.insert(exercise)
        // 第一次训练：50kg×10, 50kg×10, 50kg×8
        let first = WorkoutService.startBlank(title: "胸部", in: ctx)
        let entry = WorkoutService.addExercise(to: first, exercise: exercise, in: ctx)
        for (i, reps) in [10, 10, 8].enumerated() {
            let set = WorkoutSet(setIndex: i, weightKg: 50, reps: reps)
            set.entry = entry
            entry.sets.append(set)
            ctx.insert(set)
        }
        WorkoutService.finish(first, in: ctx, now: Date().addingTimeInterval(3600))
        try ctx.save()

        let plan = WorkoutPlan(name: "计划A")
        let day = PlanDay(name: "胸部")
        day.plan = plan; plan.days.append(day)
        let planExercise = PlanExercise(
            exerciseID: exercise.id, exerciseNameSnapshot: exercise.name,
            primaryMuscleSnapshot: "胸肌", targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, restSeconds: 90
        )
        planExercise.planDay = day; day.planExercises.append(planExercise)
        ctx.insert(plan); ctx.insert(day); ctx.insert(planExercise)
        try ctx.save()

        let second = WorkoutService.startFromPlanDay(day, plan: plan, in: ctx)
        // 新逻辑：从计划开始不预建组，练完一组记一组；上次表现由 lastPerformanceSets 提供建议值
        XCTAssertEqual(second.entries.count, 1)
        XCTAssertEqual(second.entries.first?.sets.count, 0)
        XCTAssertEqual(second.entries.first?.targetRestSeconds, 90)
        let last = WorkoutService.lastPerformanceSets(
            exerciseID: exercise.id, exerciseName: exercise.name, in: ctx
        )
        XCTAssertEqual(last.map(\.reps), [10, 10, 8])
        XCTAssertEqual(last.map(\.weightKg), [50, 50, 50])
    }

    func testDefaultTitleAndRestSeconds() {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(secondsFromGMT: 0)!
        let date = cal.date(from: DateComponents(year: 2026, month: 12, day: 17, hour: 18))!
        XCTAssertEqual(
            WorkoutService.defaultTitle(bodyPart: "胸部+二头", date: date, calendar: cal),
            "12月17日胸部+二头当日训练"
        )
        XCTAssertEqual(
            WorkoutService.defaultTitle(bodyPart: "肩部", date: date, calendar: cal),
            "12月17日肩部当日训练"
        )
        XCTAssertEqual(WorkoutService.restSeconds(from: date, to: date.addingTimeInterval(95)), 95)
        XCTAssertNil(WorkoutService.restSeconds(from: nil, to: date))
        XCTAssertNil(WorkoutService.restSeconds(from: date, to: date))
    }

    func testCompleteExerciseLocksAndEndsTimer() throws {
        let ctx = container.mainContext
        let exercise = Exercise(name: "上斜卧推", primaryMuscle: "胸肌")
        ctx.insert(exercise)
        let t0 = Date(timeIntervalSince1970: 1_700_000_000)
        let session = WorkoutService.startBlank(title: "胸部", in: ctx, now: t0)
        let entry = WorkoutService.addExercise(to: session, exercise: exercise, in: ctx, now: t0)
        XCTAssertEqual(entry.startedAt, t0)
        XCTAssertFalse(entry.isCompleted)
        // 两组：第 1 组 t0+60 记，组间休息 80 秒，第 2 组 t0+140 记
        let s1 = WorkoutSet(setIndex: 0, weightKg: 50, reps: 10, recordedAt: t0.addingTimeInterval(60))
        let s2 = WorkoutSet(setIndex: 1, weightKg: 50, reps: 8, recordedAt: t0.addingTimeInterval(140), restSecondsBefore: 80)
        for s in [s1, s2] { s.entry = entry; entry.sets.append(s); ctx.insert(s) }
        try ctx.save()

        // t0+230 点完成本动作：末组后休息 90 秒，动作总用时 230 秒
        WorkoutService.completeExercise(entry, in: ctx, now: t0.addingTimeInterval(230))
        XCTAssertTrue(entry.isCompleted)
        XCTAssertEqual(entry.completedAt, t0.addingTimeInterval(230))
        XCTAssertEqual(entry.restSecondsAfter, 90)
        XCTAssertEqual(entry.durationSeconds, 230)

        // 重复点击不覆盖已定格数据
        WorkoutService.completeExercise(entry, in: ctx, now: t0.addingTimeInterval(999))
        XCTAssertEqual(entry.completedAt, t0.addingTimeInterval(230))
        XCTAssertEqual(entry.restSecondsAfter, 90)
    }

    func testCompleteExerciseWithoutSetsHasNoRestAfter() throws {
        let ctx = container.mainContext
        let exercise = Exercise(name: "器械肩推", primaryMuscle: "三角肌")
        ctx.insert(exercise)
        let t0 = Date(timeIntervalSince1970: 1_700_000_000)
        let session = WorkoutService.startBlank(title: "肩部", in: ctx, now: t0)
        let entry = WorkoutService.addExercise(to: session, exercise: exercise, in: ctx, now: t0)
        WorkoutService.completeExercise(entry, in: ctx, now: t0.addingTimeInterval(120))
        XCTAssertTrue(entry.isCompleted)
        XCTAssertNil(entry.restSecondsAfter)
        XCTAssertEqual(entry.durationSeconds, 120)
    }

    func testExerciseHistoryPointsAndRangeFilter() throws {
        let ctx = container.mainContext
        let exercise = Exercise(name: "上斜卧推", primaryMuscle: "胸肌")
        ctx.insert(exercise)
        let now = Date(timeIntervalSince1970: 1_700_000_000)
        func makeSession(daysAgo: Double, sets: [(Double, Int)]) {
            let t = now.addingTimeInterval(-daysAgo * 86400)
            let session = WorkoutService.startBlank(title: "胸部训练", in: ctx, now: t)
            let entry = WorkoutService.addExercise(to: session, exercise: exercise, in: ctx, now: t)
            for (i, s) in sets.enumerated() {
                let set = WorkoutSet(setIndex: i, weightKg: s.0, reps: s.1)
                set.entry = entry
                entry.sets.append(set)
                ctx.insert(set)
            }
            WorkoutService.finish(session, in: ctx, now: t.addingTimeInterval(3600))
        }
        makeSession(daysAgo: 200, sets: [(40, 10), (40, 10)])
        makeSession(daysAgo: 10, sets: [(50, 10), (50, 8)])
        makeSession(daysAgo: 5, sets: [(55, 6), (50, 12)])
        try ctx.save()

        // 近半年：只含最近 2 次，升序，汇总正确
        let halfYearSince = now.addingTimeInterval(-180 * 86400)
        let points = WorkoutService.exerciseHistory(exerciseID: exercise.id, exerciseName: exercise.name, since: halfYearSince, in: ctx)
        XCTAssertEqual(points.count, 2)
        XCTAssertEqual(points.map(\.maxWeightKg), [50, 55])
        XCTAssertEqual(points.map(\.repsAtMaxWeight), [10, 6])
        XCTAssertEqual(points.map(\.maxReps), [10, 12])
        XCTAssertEqual(points.map(\.setCount), [2, 2])
        XCTAssertTrue(points[0].date < points[1].date)

        // 全部：含 200 天前那次
        let all = WorkoutService.exerciseHistory(exerciseID: exercise.id, exerciseName: exercise.name, since: nil, in: ctx)
        XCTAssertEqual(all.count, 3)
        XCTAssertEqual(all.first?.maxWeightKg, 40)

        // 无记录的动作返回空
        let none = WorkoutService.exerciseHistory(exerciseID: UUID(), exerciseName: "不存在的动作", since: nil, in: ctx)
        XCTAssertTrue(none.isEmpty)
    }

    func testPersistenceAcrossContainers() throws {
        let url = FileManager.default.temporaryDirectory
            .appendingPathComponent("fitness-test-\(UUID().uuidString).store")
        defer { try? FileManager.default.removeItem(at: url) }
        let config = ModelConfiguration(url: url)
        let writer = try ModelContainer(for: Schema(FitnessSchema.allModels), configurations: config)
        let ctx = writer.mainContext
        _ = try SeedImporter.importIfNeeded(context: ctx, foodsJSON: seedData())
        ctx.insert(BodyMeasurement(metric: .weight, value: 70.5))
        ctx.insert(BodyMeasurement(metric: .waist, value: 82))
        try ctx.save()

        let reader = try ModelContainer(for: Schema(FitnessSchema.allModels), configurations: ModelConfiguration(url: url))
        let readCtx = reader.mainContext
        XCTAssertEqual(fetch(Food.self, in: readCtx).count, 179)
        let measurements = fetch(BodyMeasurement.self, in: readCtx)
        XCTAssertEqual(measurements.count, 2)
        XCTAssertEqual(measurements.first { $0.metric == .weight }?.value, 70.5)
    }
}
