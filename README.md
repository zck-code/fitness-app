# 健身记录（FitnessApp）

个人健身管理 App，仅 iOS 原生（SwiftUI + SwiftData），数据全部保存在本机，无账号、无服务器。
当前为第一阶段：首页、训练（含计划与动作库）、饮食（179 种内置食物 + 食谱）、身体数据、我的。
图表统计与 ZIP 导出为后续阶段，尚未实现。

## 环境要求

- macOS，Xcode 27（在 App Store 搜索 Xcode 安装）
- XcodeGen（生成工程文件）：`brew install xcodegen`
- iPhone（iOS 17 及以上）或模拟器

## 重新生成工程并构建

```bash
cd /Users/zhangchengkun/FitnessApp
xcodegen generate
swift test   # 核心逻辑测试（营养计算、种子、快照不变性等）
xcodebuild -project FitnessApp.xcodeproj -scheme FitnessApp \
  -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
```

## 装到自己 iPhone（免费，每 7 天需重签）

本 App 未加入付费开发者计划，使用免费 Apple ID 签名后，App 有效期 7 天，
过期后重新覆盖安装即可续期。**覆盖安装前不要先卸载旧 App**，否则本机数据可能丢失。

### 方法一：Xcode 直连安装（最简单，需 Mac 在场时）

1. 用数据线连接 iPhone 与 Mac，在 iPhone 上点「信任」。
2. 打开 `FitnessApp.xcodeproj`，选中 FitnessApp Target → Signing & Capabilities，
   勾选 Automatic manage signing，Team 选择你的个人 Apple ID（免费）。
3. Bundle Identifier 保持 `com.personal.fitness`（如被占用可改后四位自定义）。
4. 顶部设备选择你的 iPhone，点击运行（▶）即可安装。

### 方法二：导出 .ipa + SideStore（不开 Mac 也能自动续签，推荐长期使用）

1. 在 Xcode 中按方法一完成签名设置后，选择菜单 Product → Archive，
   导出 `.ipa` 文件（Distribute App → Development / Custom）。
2. 在 Mac 上安装 SideStore（官网 sidestore.io），按其文档用数据线在 iPhone 上装好 SideStore 本身；
   SideStore 在 iOS 15 以上可借助 LocalDevVPN 在 Wi-Fi 下自动刷新签名，不依赖 Mac 常开。
3. 把导出的 `FitnessApp.ipa` 发送到 iPhone，在 SideStore 中「Install App」并用免费 Apple ID 签名安装。
4. 保持 SideStore 的自动刷新开启，回到 Wi-Fi 环境后会自动续签 7 天有效期。

注意事项：

- 免费签名同一时间最多 3 个侧载 App（SideStore 本身算 1 个），每周最多申请 10 个 App ID。
- 手机连续 7 天以上不联网时签名会过期，联网后在 SideStore 中重新签名即可（同样要覆盖安装、不要先卸载）。
- 付费 Apple Developer Program（99 美元/年）可免除以上限制并支持 TestFlight/App Store，本项目当前不付费。

## 数据说明

- 全部数据保存在 iPhone 本机 SwiftData 数据库中，卸载 App 会删除数据，请勿在重签前卸载。
- 内置 179 种中国常见食物（热量与蛋白质、脂肪、碳水），每条附计量状态、可信度与来源说明；
  饮食与食谱记录保存的是条目快照，后期编辑或删除食物不会改变历史记录。
- 训练历史保存动作名称、肌群、每组重量与次数的快照，删除计划不影响历史记录。
- 不包含 RIR / 剩余次数相关的任何字段或功能。

## 项目结构

- `FitnessCore/`：核心库（枚举、营养计算、SwiftData 模型、种子数据、服务层）+ 单元测试
- `FitnessApp/`：SwiftUI 界面（五页：首页/训练/饮食/身体/我的）
- `FitnessApp/Resources/foods_seed.json`：179 种食物种子数据（`Scripts/convert_seed.py` 生成）
- `docs/superpowers/specs/`：设计文档
- `docs/superpowers/plans/`：实施计划

## 开发与重新导入食物库

```bash
python3 Scripts/convert_seed.py   # 默认读取 ~/Downloads/健身App_食物营养库_含热量蛋白脂肪碳水.json
swift test
```
