import SwiftUI
import SwiftData
import FitnessCore

enum AppTab: Hashable {
    case home, training, diet, body, profile
}

struct ContentView: View {
    @Environment(\.modelContext) private var modelContext
    @State private var selectedTab: AppTab = .home
    @State private var bodyPresetMetric: BodyMetric?
    @State private var seedError = false
    @State private var seedRetry = 0

    var body: some View {
        ZStack(alignment: .top) {
            TabView(selection: $selectedTab) {
                HomeView(selectedTab: $selectedTab, bodyPresetMetric: $bodyPresetMetric)
                    .tabItem { Label("首页", systemImage: "house.fill") }
                    .tag(AppTab.home)
                TrainingView()
                    .tabItem { Label("训练", systemImage: "dumbbell.fill") }
                    .tag(AppTab.training)
                DietView()
                    .tabItem { Label("饮食", systemImage: "fork.knife") }
                    .tag(AppTab.diet)
                BodyView(presetMetric: $bodyPresetMetric)
                    .tabItem { Label("身体", systemImage: "ruler") }
                    .tag(AppTab.body)
                ProfileView(onOpenBody: {
                    selectedTab = .body
                }, onOpenTraining: {
                    selectedTab = .training
                }, onOpenDiet: {
                    selectedTab = .diet
                })
                .tabItem { Label("我的", systemImage: "person.crop.circle.fill") }
                .tag(AppTab.profile)
            }
            .tint(Theme.accent)

            if seedError {
                HStack(spacing: 10) {
                    Image(systemName: "exclamationmark.triangle.fill")
                        .foregroundStyle(Theme.amber)
                    Text("内置食物数据导入失败，部分功能不可用")
                        .font(.footnote.weight(.medium))
                        .foregroundStyle(Theme.textPrimary)
                    Spacer()
                    Button("重试") {
                        seedError = false
                        seedRetry += 1
                    }
                    .font(.footnote.weight(.bold))
                    .foregroundStyle(Theme.accent)
                }
                .padding(12)
                .background(RoundedRectangle(cornerRadius: 14).fill(Theme.cardRaised))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(Theme.amber.opacity(0.5)))
                .padding(.horizontal, 16)
                .padding(.top, 54)
                .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .animation(.spring(response: 0.45, dampingFraction: 0.85), value: seedError)
        .task(id: seedRetry) {
            await importSeed()
        }
    }

    @MainActor
    private func importSeed() {
        guard let url = Bundle.main.url(forResource: "foods_seed", withExtension: "json"),
              let data = try? Data(contentsOf: url) else {
            seedError = true
            return
        }
        do {
            _ = try SeedImporter.importIfNeeded(context: modelContext, foodsJSON: data)
        } catch {
            seedError = true
        }
    }
}
