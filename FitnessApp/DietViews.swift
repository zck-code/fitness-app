import SwiftUI
import SwiftData
import FitnessCore

// MARK: - 饮食首页

struct DietView: View {
    @Environment(\.modelContext) private var modelContext
    @Query private var dietRecords: [DietRecord]
    @Query private var settingsList: [UserSettings]
    @Query(sort: \BodyMeasurement.date, order: .reverse) private var measurements: [BodyMeasurement]
    @Query(sort: \Recipe.name) private var recipes: [Recipe]

    @State private var selectedDate = Date()
    @State private var pendingFood: Food?
    @State private var pendingMeal: MealType = .lunch
    @State private var recipeMeal: MealType?
    @State private var showRecipeManager = false
    @State private var showFoodPickerForMeal: MealType?

    private var dayStart: Date { Calendar.current.startOfDay(for: selectedDate) }

    private var dayTotals: NutritionTotals {
        dietRecords.filter { Calendar.current.startOfDay(for: $0.date) == dayStart }
            .reduce(.zero) { $0 + $1.totals }
    }

    private var targets: ResolvedTargets {
        let w = measurements.first(where: { $0.metric == .weight })?.value
        return ResolvedTargets.resolve(settings: settingsList.first, latestWeight: w)
    }

    private var isToday: Bool { Calendar.current.isDateInToday(selectedDate) }

    func record(for meal: MealType) -> DietRecord? {
        dietRecords.first { Calendar.current.startOfDay(for: $0.date) == dayStart && $0.mealType == meal }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    dateNav
                    daySummary
                    ForEach(MealType.displayOrder, id: \.rawValue) { meal in
                        mealCard(meal: meal)
                    }
                    PressableCard(action: { showRecipeManager = true }) {
                        HStack(spacing: 12) {
                            Image(systemName: "book.fill").foregroundStyle(Theme.accent)
                            VStack(alignment: .leading, spacing: 2) {
                                Text("我的食谱").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                                Text("\(recipes.count) 套食谱，可一键添加整餐").font(.caption).foregroundStyle(Theme.textSecondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right").font(.caption).foregroundStyle(Theme.textSecondary)
                        }
                        .padding(16)
                        .background(RoundedRectangle(cornerRadius: 18).fill(Theme.card))
                        .overlay(RoundedRectangle(cornerRadius: 18).stroke(Theme.stroke))
                    }
                }
                .padding(16)
            }
            .appBackground()
            .navigationTitle("饮食")
            .toolbarBackground(Theme.background, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
            .sheet(item: $pendingFood) { food in
                GramsEntryView(food: food, meal: pendingMeal, date: selectedDate) { pendingFood = nil }
                    .presentationDetents([.medium, .large])
            }
            .sheet(item: $showFoodPickerForMeal) { meal in
                NavigationStack {
                    FoodListPickerView(onSelect: { food in
                        // 搜索键盘开着时先收键盘再关选择页、延迟弹克数页：
                        // 键盘 pin 住时做 sheet 转场会在 iOS 27 触发键盘布局约束崩溃
                        resignKeyboard()
                        pendingMeal = meal
                        showFoodPickerForMeal = nil
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { pendingFood = food }
                    })
                }
            }
            .sheet(item: $recipeMeal) { meal in
                RecipePickerSheet(meal: meal, date: selectedDate)
            }
            .sheet(isPresented: $showRecipeManager) {
                NavigationStack { RecipeManagerView() }
            }
        }
    }

    private var dateNav: some View {
        HStack(spacing: 10) {
            Button { selectedDate = Calendar.current.date(byAdding: .day, value: -1, to: selectedDate) ?? selectedDate } label: {
                Image(systemName: "chevron.left")
            }
            .buttonStyle(.bordered).tint(Theme.accent)
            DatePicker("日期", selection: $selectedDate, in: ...Date(), displayedComponents: .date)
                .labelsHidden()
                .opacity(0.02)
                .overlay(Text(dateNavLabel(selectedDate)).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary).lineLimit(1).allowsHitTesting(false))
                .frame(maxWidth: .infinity)
                .environment(\.colorScheme, .dark)
            Button { selectedDate = Calendar.current.date(byAdding: .day, value: 1, to: selectedDate) ?? selectedDate } label: {
                Image(systemName: "chevron.right")
            }
            .buttonStyle(.bordered).tint(Theme.accent)
            if !isToday {
                Button("今天") { selectedDate = Date() }
                    .font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
            }
        }
        .padding(12)
        .background(RoundedRectangle(cornerRadius: 16).fill(Theme.card))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.stroke))
    }

    private var daySummary: some View {
        let t = targets
        let totals = dayTotals
        return VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline) {
                Text("全天合计").font(.headline).foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("\(fmt(totals.calories)) / \(fmt(t.calories)) kcal")
                    .font(.caption.weight(.semibold)).foregroundStyle(Theme.textSecondary)
            }
            AnimatedNutrientBar(label: "热量", value: totals.calories, target: t.calories, unit: "kcal")
            AnimatedNutrientBar(label: "蛋白质", value: totals.protein, target: t.protein, unit: "g")
            AnimatedNutrientBar(label: "碳水", value: totals.carbs, target: t.carbs, unit: "g")
            AnimatedNutrientBar(label: "脂肪", value: totals.fat, target: t.fat, unit: "g")
            if t.protein == nil { Text("录入体重后宏量目标自动计算").font(.caption).foregroundStyle(Theme.textSecondary) }
        }
        .fitnessCard()
    }

    private func mealCard(meal: MealType) -> some View {
        let rec = record(for: meal)
        let items = (rec?.items ?? []).sorted(by: { $0.sortOrder < $1.sortOrder })
        let totals = rec?.totals ?? .zero
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(meal.rawValue).font(.headline).foregroundStyle(Theme.textPrimary)
                Spacer()
                Text("\(fmt(totals.calories)) kcal").font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
            }
            if items.isEmpty {
                Text("还没有记录").font(.subheadline).foregroundStyle(Theme.textSecondary)
            } else {
                ForEach(items, id: \.id) { item in
                    DietItemRow(item: item)
                }
                Text("蛋白质 \(fmt(totals.protein))g · 碳水 \(fmt(totals.carbs))g · 脂肪 \(fmt(totals.fat))g")
                    .font(.caption).foregroundStyle(Theme.textSecondary)
            }
            HStack(spacing: 10) {
                Button { showFoodPickerForMeal = meal } label: { Label("添加食物", systemImage: "plus") }
                    .font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
                Button { recipeMeal = meal } label: { Label("整餐食谱", systemImage: "book") }
                    .font(.caption.weight(.semibold)).foregroundStyle(Theme.accent)
                if let yesterday = Calendar.current.date(byAdding: .day, value: -1, to: dayStart),
                   dietRecords.contains(where: { Calendar.current.startOfDay(for: $0.date) == yesterday && $0.mealType == meal && !$0.items.isEmpty }) {
                    Button { copyYesterday(meal: meal, from: yesterday) } label: { Label("复制昨天", systemImage: "doc.on.doc") }
                        .font(.caption.weight(.semibold)).foregroundStyle(Theme.amber)
                }
            }
        }
        .fitnessCard()
    }

    @MainActor
    private func copyYesterday(meal: MealType, from date: Date) {
        _ = DietService.copyMeal(fromDate: date, toDate: dayStart, mealType: meal, in: modelContext)
        saveContext(modelContext)
    }
}

struct DietItemRow: View {
    @Environment(\.modelContext) private var modelContext
    var item: DietItem

    var body: some View {
        HStack(spacing: 10) {
            VStack(alignment: .leading, spacing: 2) {
                Text(item.foodNameSnapshot).font(.subheadline.weight(.medium)).foregroundStyle(Theme.textPrimary)
                Text("\(fmt(item.totals.calories)) kcal · P \(fmt(item.totals.protein)) C \(fmt(item.totals.carbs)) F \(fmt(item.totals.fat))")
                    .font(.caption2).foregroundStyle(Theme.textSecondary)
            }
            Spacer()
            TextField("克", value: Binding(
                get: { item.grams },
                set: { item.grams = $0; saveContext(modelContext) }
            ), format: .number.precision(.fractionLength(0...1)))
            .keyboardType(.decimalPad)
            .textFieldStyle(.roundedBorder)
            .frame(width: 76)
            .multilineTextAlignment(.center)
            Text("g").font(.caption).foregroundStyle(Theme.textSecondary)
            Button(role: .destructive) { deleteItem() } label: { Image(systemName: "trash").font(.caption) }
        }
    }

    @MainActor
    private func deleteItem() {
        item.dietRecord?.items.removeAll { $0.id == item.id }
        modelContext.delete(item)
        saveContext(modelContext)
    }
}

// MARK: - 克数录入

struct GramsEntryView: View {
    @Environment(\.modelContext) private var modelContext
    var food: Food
    var meal: MealType
    var date: Date
    var onDone: () -> Void

    @State private var gramsText = "100"
    @FocusState private var gramsFocused: Bool

    private var grams: Double { Double(gramsText) ?? 0 }
    private var preview: NutritionTotals { NutritionMath.totals(per100g: food.per100g, grams: grams) }

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(food.name).font(.title3.weight(.bold)).foregroundStyle(Theme.textPrimary)
                    Text("\(food.category) · \(food.measureState) · 每100g \(fmt(food.caloriesPer100g)) kcal").font(.caption).foregroundStyle(Theme.textSecondary)
                }
                HStack(spacing: 10) {
                    TextField("克数", text: $gramsText).keyboardType(.decimalPad)
                        .focused($gramsFocused)
                        .textFieldStyle(.roundedBorder).multilineTextAlignment(.center)
                    Text("g").foregroundStyle(Theme.textSecondary)
                    ForEach([50, 100, 150, 200, 250], id: \.self) { v in
                        Button("\(v)g") { gramsText = "\(v)" }
                            .font(.caption.weight(.semibold))
                            .padding(.horizontal, 8).padding(.vertical, 5)
                            .background(Capsule().fill(Theme.cardRaised)).foregroundStyle(Theme.accent)
                    }
                }
                VStack(alignment: .leading, spacing: 4) {
                    Text("摄入预览").font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                    Text("\(fmt(preview.calories)) kcal · 蛋白质 \(fmt(preview.protein))g · 碳水 \(fmt(preview.carbs))g · 脂肪 \(fmt(preview.fat))g")
                        .font(.subheadline).foregroundStyle(Theme.textSecondary)
                        .contentTransition(.numericText())
                    Text("加入 \(meal.rawValue) · \(dateShort(date))")
                        .font(.caption).foregroundStyle(Theme.textSecondary)
                }
                .fitnessCard()
                Button(action: confirm) {
                    Label("添加到\(meal.rawValue)", systemImage: "plus.circle.fill")
                        .font(.headline.weight(.bold)).frame(maxWidth: .infinity).padding(.vertical, 14)
                        .foregroundStyle(Color.black).background(RoundedRectangle(cornerRadius: 16).fill(Theme.accent))
                }
                .disabled(grams <= 0)
                .buttonStyle(PressableButtonStyle())
                Spacer()
            }
            .padding(16)
            .navigationTitle("记录克数")
            .inlineToolbarTitle()
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消", action: cancel) }
            }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func confirm() {
        DietService.addItem(food: food, grams: grams, date: date, mealType: meal, in: modelContext)
        saveContext(modelContext)
        closeAfterKeyboard()
    }

    /// 取消：同样先收键盘再关页，避免键盘开着时转场崩溃。
    @MainActor
    private func cancel() {
        closeAfterKeyboard()
    }

    /// 先收键盘、延迟一拍再关页（键盘收起动画完成后再做 sheet 转场）。
    @MainActor
    private func closeAfterKeyboard() {
        gramsFocused = false
        resignKeyboard()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { onDone() }
    }
}

// MARK: - 食物选择

enum FoodFilter: String, CaseIterable { case all = "全部"; case recent = "最近使用"; case favorites = "收藏" }

struct FoodListPickerView: View {
    var onSelect: (Food) -> Void
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Food.name) private var foods: [Food]
    @Query(sort: \DietItem.createdAt, order: .reverse) private var dietItems: [DietItem]

    @State private var search = ""
    @State private var filter: FoodFilter = .all
    @State private var category: String? = nil
    @State private var editingFood: Food?
    @State private var showCreateFood = false

    private var categories: [String] {
        Array(Set(foods.map(\.category))).sorted()
    }

    private var recentFoods: [Food] {
        var seen = Set<UUID>(); var result: [Food] = []
        for item in dietItems {
            guard let fid = item.foodID, !seen.contains(fid),
                  let f = foods.first(where: { $0.id == fid }) else { continue }
            seen.insert(fid); result.append(f)
        }
        return result
    }

    private var filtered: [Food] {
        var base: [Food]
        switch filter {
        case .all: base = foods
        case .recent: base = recentFoods
        case .favorites: base = foods.filter(\.isFavorite)
        }
        if let category { base = base.filter { $0.category == category } }
        if !search.isEmpty {
            base = base.filter { $0.name.localizedStandardContains(search) || $0.category.localizedStandardContains(search) }
        }
        return base
    }

    var body: some View {
        VStack(spacing: 0) {
            Picker("筛选", selection: $filter) {
                ForEach(FoodFilter.allCases, id: \.rawValue) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
            .padding(.horizontal, 16).padding(.vertical, 10)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    categoryChip("全部分类", value: nil)
                    ForEach(categories, id: \.self) { cat in categoryChip(cat, value: cat) }
                }
                .padding(.horizontal, 16).padding(.bottom, 8)
            }

            List {
                ForEach(filtered, id: \.id) { food in
                    HStack(spacing: 10) {
                        VStack(alignment: .leading, spacing: 2) {
                            HStack(spacing: 6) {
                                Text(food.name).foregroundStyle(Theme.textPrimary)
                                if food.isCustom {
                                    Text("自定义").font(.caption2).padding(.horizontal, 6).padding(.vertical, 2)
                                        .background(Capsule().fill(Theme.accent.opacity(0.2))).foregroundStyle(Theme.accent)
                                }
                            }
                            Text("\(food.category) · \(food.measureState.isEmpty ? "每100g" : food.measureState)").font(.caption).foregroundStyle(Theme.textSecondary)
                            Text("每100g：\(fmt(food.caloriesPer100g)) kcal · P \(fmt(food.proteinPer100g)) C \(fmt(food.carbsPer100g)) F \(fmt(food.fatPer100g))（可信度\(food.credibility.isEmpty ? "—" : food.credibility)）")
                                .font(.caption2).foregroundStyle(Theme.textSecondary)
                        }
                        Spacer()
                        Button { toggleFavorite(food) } label: {
                            Image(systemName: food.isFavorite ? "heart.fill" : "heart")
                                .foregroundStyle(food.isFavorite ? Theme.danger : Theme.textSecondary)
                        }
                        .buttonStyle(.plain)
                        Button { resignKeyboard(); editingFood = food } label: {
                            Image(systemName: "info.circle").foregroundStyle(Theme.textSecondary)
                        }
                        .buttonStyle(.plain)
                    }
                    .contentShape(Rectangle())
                    .onTapGesture { onSelect(food) }
                }
                if filtered.isEmpty {
                    Text(filter == .favorites ? "还没有收藏的食物，点击爱心即可收藏" : "没有找到食物")
                        .foregroundStyle(Theme.textSecondary)
                }
            }
            .listStyle(.plain)
            .scrollContentBackground(.hidden)
        }
        .background(Theme.background)
        .navigationTitle("选择食物")
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { resignKeyboard(); showCreateFood = true } label: { Label("新建自定义食物", systemImage: "plus") }
            }
        }
        .searchable(text: $search, prompt: "搜索食物名称或分类")
        .sheet(item: $editingFood) { food in FoodEditorView(existing: food) }
        .sheet(isPresented: $showCreateFood) { FoodEditorView(existing: nil) }
    }

    private func categoryChip(_ label: String, value: String?) -> some View {
        let selected = category == value
        return Button(label) { category = value }
            .font(.caption.weight(.semibold))
            .padding(.horizontal, 12).padding(.vertical, 6)
            .background(Capsule().fill(selected ? Theme.accent : Theme.card))
            .foregroundStyle(selected ? Color.black : Theme.textPrimary)
    }

    @MainActor
    private func toggleFavorite(_ food: Food) {
        food.isFavorite.toggle()
        saveContext(modelContext)
    }
}

extension FoodFilter: Identifiable { var id: String { rawValue } }

// MARK: - 自定义 / 编辑食物

struct FoodEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var existing: Food?

    @State private var name = ""
    @State private var category = "谷物与主食"
    @State private var measureState = "生重可食部"
    @State private var credibility = "中"
    @State private var caloriesText = ""
    @State private var proteinText = ""
    @State private var fatText = ""
    @State private var carbsText = ""
    @State private var sourceNote = ""
    @State private var referenceSource = ""
    @State private var sourceURL = ""
    @State private var macroStatus = ""
    @State private var macroNote = ""
    @State private var isFavorite = false
    @State private var confirmDelete = false

    private let categoryOptions = ["谷物与主食","薯类与淀粉","蔬菜菌藻类","水果类","肉禽蛋类","水产类","豆类与豆制品","乳品类","坚果与种子","食用油脂","调味品","饮品","其他"]
    private let measureOptions = ["生重可食部","熟重","干重","纯油脂","液体","其他"]

    var body: some View {
        NavigationStack {
            Form {
                Section("食物信息") {
                    TextField("名称", text: $name)
                    Picker("分类", selection: $category) {
                        ForEach(categoryOptions, id: \.self) { Text($0).tag($0) }
                    }
                    Picker("计量状态", selection: $measureState) {
                        ForEach(measureOptions, id: \.self) { Text($0).tag($0) }
                    }
                    Picker("可信度", selection: $credibility) {
                        ForEach(["高","中","低"], id: \.self) { Text($0).tag($0) }
                    }
                    Toggle("收藏", isOn: $isFavorite)
                }
                Section("每100g营养") {
                    field("热量 kcal", $caloriesText)
                    field("蛋白质 g", $proteinText)
                    field("脂肪 g", $fatText)
                    field("碳水化合物 g", $carbsText)
                }
                Section("来源说明") {
                    TextField("口径说明", text: $sourceNote, axis: .vertical)
                    TextField("参考来源", text: $referenceSource, axis: .vertical)
                    TextField("来源链接（可选）", text: $sourceURL)
                    TextField("宏量数据状态", text: $macroStatus)
                    TextField("宏量数据说明", text: $macroNote, axis: .vertical)
                }
                if existing != nil {
                    Section {
                        Button(role: .destructive) { confirmDelete = true } label: { Label("删除此食物", systemImage: "trash") }
                    } footer: { Text("历史饮食与食谱中已保存的快照不会受影响。") }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle(existing == nil ? "新建食物" : "编辑食物")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消") { dismissAfterKeyboard { dismiss() } } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") { save() }
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty || (Double(caloriesText) ?? -1) < 0)
                }
            }
            .onAppear {
                if let f = existing {
                    name = f.name; category = categoryOptions.contains(f.category) ? f.category : "其他"
                    measureState = measureOptions.contains(f.measureState) ? f.measureState : "其他"
                    credibility = ["高","中","低"].contains(f.credibility) ? f.credibility : "中"
                    caloriesText = fmt(f.caloriesPer100g); proteinText = fmt(f.proteinPer100g)
                    fatText = fmt(f.fatPer100g); carbsText = fmt(f.carbsPer100g)
                    sourceNote = f.sourceNote; referenceSource = f.referenceSource
                    sourceURL = f.sourceURL ?? ""; macroStatus = f.macroStatus; macroNote = f.macroNote
                    isFavorite = f.isFavorite
                }
            }
            .confirmationDialog("删除此食物？", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("删除", role: .destructive) { deleteExisting() }
                Button("取消", role: .cancel) {}
            } message: { Text("历史记录中的快照不会受影响。") }
        }
        .presentationBackground(Theme.background)
    }

    private func field(_ title: String, _ text: Binding<String>) -> some View {
        HStack {
            Text(title)
            Spacer()
            TextField("0", text: text).keyboardType(.decimalPad).multilineTextAlignment(.trailing).frame(width: 110)
        }
    }

    @MainActor
    private func save() {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        let cal = Double(caloriesText) ?? 0, pro = Double(proteinText) ?? 0
        let fat = Double(fatText) ?? 0, carbs = Double(carbsText) ?? 0
        if let f = existing {
            f.name = trimmed; f.category = category; f.measureState = measureState; f.credibility = credibility
            f.caloriesPer100g = cal; f.proteinPer100g = pro; f.fatPer100g = fat; f.carbsPer100g = carbs
            f.sourceNote = sourceNote; f.referenceSource = referenceSource
            f.sourceURL = sourceURL.isEmpty ? nil : sourceURL
            f.macroStatus = macroStatus; f.macroNote = macroNote; f.isFavorite = isFavorite
        } else {
            modelContext.insert(Food(
                name: trimmed, category: category, caloriesPer100g: cal, proteinPer100g: pro,
                fatPer100g: fat, carbsPer100g: carbs, measureState: measureState, credibility: credibility,
                sourceNote: sourceNote, referenceSource: referenceSource,
                sourceURL: sourceURL.isEmpty ? nil : sourceURL, macroStatus: macroStatus, macroNote: macroNote,
                isCustom: true, isFavorite: isFavorite
            ))
        }
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }

    @MainActor
    private func deleteExisting() {
        if let f = existing { modelContext.delete(f) }
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}

// MARK: - 食谱选择（整餐添加）

struct RecipePickerSheet: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var meal: MealType
    var date: Date
    @Query(sort: \Recipe.name) private var recipes: [Recipe]

    var body: some View {
        NavigationStack {
            List {
                if recipes.isEmpty {
                    Text("还没有食谱，请先在「我的食谱」中新建").foregroundStyle(Theme.textSecondary)
                }
                ForEach(recipes, id: \.id) { recipe in
                    Button { add(recipe) } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(recipe.name).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.textPrimary)
                            Text("\(recipe.items.count) 项 · \(fmt(recipe.totals.calories)) kcal · P \(fmt(recipe.totals.protein)) C \(fmt(recipe.totals.carbs)) F \(fmt(recipe.totals.fat))")
                                .font(.caption).foregroundStyle(Theme.textSecondary)
                            if let suggested = recipe.suggestedMealType {
                                Text("建议：\(suggested.rawValue)").font(.caption2).foregroundStyle(Theme.accent)
                            }
                        }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle("整餐添加到\(meal.rawValue)")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("取消") { dismiss() } } }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func add(_ recipe: Recipe) {
        DietService.addRecipe(recipe, date: date, mealType: meal, in: modelContext)
        saveContext(modelContext)
        dismiss()
    }
}

// MARK: - 食谱管理

struct RecipeManagerView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \Recipe.name) private var recipes: [Recipe]
    @State private var editing: Recipe?
    @State private var showCreate = false

    var body: some View {
        List {
            if recipes.isEmpty {
                Text("还没有食谱").foregroundStyle(Theme.textSecondary)
            }
            ForEach(recipes, id: \.id) { recipe in
                Button { editing = recipe } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(recipe.name).foregroundStyle(Theme.textPrimary)
                        Text("\(fmt(recipe.totals.calories)) kcal · P \(fmt(recipe.totals.protein)) C \(fmt(recipe.totals.carbs)) F \(fmt(recipe.totals.fat)) · \(recipe.items.count) 项")
                            .font(.caption).foregroundStyle(Theme.textSecondary)
                    }
                }
            }
            .onDelete { offsets in
                let sorted = recipes
                for i in offsets { modelContext.delete(sorted[i]) }
                saveContext(modelContext)
            }
        }
        .scrollContentBackground(.hidden)
        .background(Theme.background)
        .navigationTitle("我的食谱")
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) { Button { showCreate = true } label: { Image(systemName: "plus") } }
            ToolbarItem(placement: .cancellationAction) { DismissButton() }
        }
        .sheet(item: $editing) { recipe in RecipeEditorView(existing: recipe) }
        .sheet(isPresented: $showCreate) { RecipeEditorView(existing: nil) }
    }
}

struct DismissButton: View {
    @Environment(\.dismiss) private var dismiss
    var body: some View { Button("完成") { dismiss() } }
}

struct RecipeEditorView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss
    var existing: Recipe?

    @State private var name = ""
    @State private var mealRaw: String? = nil
    @State private var notes = ""
    @State private var isNew = false
    @State private var draftRecipe: Recipe?
    @State private var showFoodPicker = false
    @State private var confirmDelete = false

    private var recipe: Recipe? { existing ?? draftRecipe }
    private var items: [RecipeItem] { (recipe?.items ?? []).sorted(by: { $0.sortOrder < $1.sortOrder }) }
    private var totals: NutritionTotals { recipe?.totals ?? .zero }

    var body: some View {
        NavigationStack {
            Form {
                Section("食谱信息") {
                    TextField("食谱名称", text: $name)
                    Picker("建议餐次", selection: Binding(
                        get: { mealRaw ?? "" },
                        set: { mealRaw = $0.isEmpty ? nil : $0 }
                    )) {
                        Text("不指定").tag("")
                        ForEach(MealType.displayOrder, id: \.rawValue) { Text($0.rawValue).tag($0.rawValue) }
                    }
                    TextField("备注（可选）", text: $notes, axis: .vertical)
                }
                Section {
                    Text("合计 \(fmt(totals.calories)) kcal · P \(fmt(totals.protein)) C \(fmt(totals.carbs)) F \(fmt(totals.fat))")
                        .font(.subheadline.weight(.semibold)).foregroundStyle(Theme.accent)
                } header: { Text("营养合计（按当前克数）") }
                Section {
                    if items.isEmpty { Text("还没有食物，点击下方添加").foregroundStyle(Theme.textSecondary) }
                    ForEach(items, id: \.id) { item in
                        HStack(spacing: 10) {
                            Text(item.foodNameSnapshot).foregroundStyle(Theme.textPrimary)
                            Spacer()
                            TextField("克", value: Binding(
                                get: { item.grams },
                                set: { item.grams = $0; if !isNew { saveContext(modelContext) } }
                            ), format: .number.precision(.fractionLength(0...1)))
                            .keyboardType(.decimalPad).textFieldStyle(.roundedBorder).frame(width: 74)
                            .multilineTextAlignment(.center)
                            Text("g").font(.caption).foregroundStyle(Theme.textSecondary)
                            Button(role: .destructive) { removeItem(item) } label: { Image(systemName: "trash").font(.caption) }
                        }
                    }
                    Button { showFoodPicker = true } label: { Label("添加食物", systemImage: "plus") }
                } header: { Text("食物条目") }
                if existing != nil {
                    Section {
                        Button(role: .destructive) { confirmDelete = true } label: { Label("删除此食谱", systemImage: "trash") }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(Theme.background)
            .navigationTitle(existing == nil ? "新建食谱" : "编辑食谱")
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("取消") { dismissAfterKeyboard { dismiss() } } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") { save() }.disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear {
                if let ex = existing {
                    name = ex.name; mealRaw = ex.suggestedMealTypeRaw; notes = ex.notes ?? ""
                } else if draftRecipe == nil {
                    draftRecipe = Recipe(name: "")
                    isNew = true
                }
            }
            .sheet(isPresented: $showFoodPicker) {
                NavigationStack { FoodListPickerView(onSelect: { food in addFood(food) }) }
            }
            .confirmationDialog("删除此食谱？", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("删除", role: .destructive) { deleteExisting() }
                Button("取消", role: .cancel) {}
            }
        }
        .presentationBackground(Theme.background)
    }

    @MainActor
    private func addFood(_ food: Food) {
        guard let recipe else { return }
        let item = RecipeItem(
            foodID: food.id, foodSeedID: food.seedID, foodNameSnapshot: food.name,
            categorySnapshot: food.category, measureStateSnapshot: food.measureState,
            caloriesPer100gSnapshot: food.caloriesPer100g, proteinPer100gSnapshot: food.proteinPer100g,
            fatPer100gSnapshot: food.fatPer100g, carbsPer100gSnapshot: food.carbsPer100g,
            grams: 100, sortOrder: recipe.items.count
        )
        item.recipe = recipe
        recipe.items.append(item)
        if !isNew { modelContext.insert(item); saveContext(modelContext) }
        resignKeyboard()
        showFoodPicker = false
    }

    @MainActor
    private func removeItem(_ item: RecipeItem) {
        recipe?.items.removeAll { $0.id == item.id }
        if !isNew { modelContext.delete(item); saveContext(modelContext) }
    }

    @MainActor
    private func save() {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        if let ex = existing {
            ex.name = trimmed
            ex.suggestedMealTypeRaw = mealRaw
            ex.notes = notes.isEmpty ? nil : notes
            saveContext(modelContext)
        } else if let draft = draftRecipe {
            draft.name = trimmed
            draft.suggestedMealTypeRaw = mealRaw
            draft.notes = notes.isEmpty ? nil : notes
            modelContext.insert(draft)
            for item in draft.items { item.recipe = draft; modelContext.insert(item) }
            saveContext(modelContext)
        }
        dismissAfterKeyboard { dismiss() }
    }

    @MainActor
    private func deleteExisting() {
        if let ex = existing { modelContext.delete(ex) }
        saveContext(modelContext)
        dismissAfterKeyboard { dismiss() }
    }
}
