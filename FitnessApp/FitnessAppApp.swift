import SwiftUI
import SwiftData
import FitnessCore

@main
struct FitnessAppApp: App {
    let container: ModelContainer

    init() {
        let schema = Schema(FitnessSchema.allModels)
        if let container = try? ModelContainer(for: schema) {
            self.container = container
        } else {
            let config = ModelConfiguration(schema: schema, isStoredInMemoryOnly: true)
            container = try! ModelContainer(for: schema, configurations: [config])
        }
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .preferredColorScheme(.dark)
                .tint(Theme.accent)
        }
        .modelContainer(container)
    }
}
