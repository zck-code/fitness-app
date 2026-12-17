// 自动生成于 scripts/gen-seed.mjs，请勿直接编辑——改数据请改脚本后重新生成。
// 来源：FitnessApp/Resources/foods_seed.json 与 FitnessCore SeedData.swift（提交 cef0ef0）。

export interface FoodSeed {
  seedID: string;
  name: string;
  category: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  measureState: string;
  credibility: string;
  sourceNote: string;
  referenceSource: string;
  sourceURL: string | null;
  macroStatus: string;
  macroNote: string;
}

export interface SeedExercise {
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string | null;
}

export interface SeedRecipeItem {
  name: string;
  grams: number;
}

export interface SeedRecipe {
  name: string;
  suggestedMealType: string;
  notes: string | null;
  items: SeedRecipeItem[];
}

export interface SeedHistoryExercise {
  name: string;
  sets: [number, number][];
}

export interface SeedHistorySession {
  month: number;
  day: number;
  exercises: SeedHistoryExercise[];
}

export const SEED_FOODS: FoodSeed[] = [
 {
  "seedID": "food_001",
  "name": "大米（普通粳米/稻米）",
  "category": "谷物与主食",
  "caloriesPer100g": 346,
  "proteinPer100g": 7.4,
  "fatPer100g": 0.8,
  "carbsPer100g": 77.2,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：大米346 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_002",
  "name": "籼米",
  "category": "谷物与主食",
  "caloriesPer100g": 348,
  "proteinPer100g": 7.9,
  "fatPer100g": 0.9,
  "carbsPer100g": 77,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "不同品种有差异；按干米计。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_003",
  "name": "紫米（紫红糯米/血糯米）",
  "category": "谷物与主食",
  "caloriesPer100g": 346,
  "proteinPer100g": 8.3,
  "fatPer100g": 2,
  "carbsPer100g": 73.5,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按紫红糯米代表值；品牌和品种会有差异。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_004",
  "name": "黑米",
  "category": "谷物与主食",
  "caloriesPer100g": 341,
  "proteinPer100g": 9.4,
  "fatPer100g": 2.5,
  "carbsPer100g": 72,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按干黑米计。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_005",
  "name": "糙米",
  "category": "谷物与主食",
  "caloriesPer100g": 348,
  "proteinPer100g": 7.7,
  "fatPer100g": 2.7,
  "carbsPer100g": 75,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按干糙米计。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_006",
  "name": "糯米（江米）",
  "category": "谷物与主食",
  "caloriesPer100g": 348,
  "proteinPer100g": 7.3,
  "fatPer100g": 1,
  "carbsPer100g": 78.3,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：糯米348 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_007",
  "name": "燕麦（原味干燕麦片/燕麦粒）",
  "category": "谷物与主食",
  "caloriesPer100g": 338,
  "proteinPer100g": 13.2,
  "fatPer100g": 6.5,
  "carbsPer100g": 61.6,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "不同燕麦片加工方式和品牌会不同。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_008",
  "name": "小米",
  "category": "谷物与主食",
  "caloriesPer100g": 358,
  "proteinPer100g": 9,
  "fatPer100g": 3.1,
  "carbsPer100g": 73,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：小米358 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_009",
  "name": "玉米粒（黄，干）",
  "category": "谷物与主食",
  "caloriesPer100g": 335,
  "proteinPer100g": 8.7,
  "fatPer100g": 3.8,
  "carbsPer100g": 70,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：玉米（黄）335 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_010",
  "name": "玉米（鲜，生）",
  "category": "谷物与主食",
  "caloriesPer100g": 112,
  "proteinPer100g": 4,
  "fatPer100g": 1.2,
  "carbsPer100g": 19.5,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "鲜玉米籽粒可食部；不要按带芯整穗重量直接套用。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_011",
  "name": "小麦粉（标准粉）",
  "category": "谷物与主食",
  "caloriesPer100g": 344,
  "proteinPer100g": 11.2,
  "fatPer100g": 1.5,
  "carbsPer100g": 73.6,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：面粉（标准粉）344 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_012",
  "name": "小麦粉（富强粉）",
  "category": "谷物与主食",
  "caloriesPer100g": 347,
  "proteinPer100g": 11.5,
  "fatPer100g": 1,
  "carbsPer100g": 74,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：面粉（富强粉）347 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_013",
  "name": "荞麦",
  "category": "谷物与主食",
  "caloriesPer100g": 337,
  "proteinPer100g": 9.6,
  "fatPer100g": 2.3,
  "carbsPer100g": 70.6,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按干荞麦籽粒代表值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_014",
  "name": "荞麦面（干）",
  "category": "谷物与主食",
  "caloriesPer100g": 340,
  "proteinPer100g": 12.6,
  "fatPer100g": 3.1,
  "carbsPer100g": 68,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "不同配方和荞麦含量差异较大。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_015",
  "name": "薏米（薏仁）",
  "category": "谷物与主食",
  "caloriesPer100g": 361,
  "proteinPer100g": 12.8,
  "fatPer100g": 3.3,
  "carbsPer100g": 69.1,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按干薏仁计。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_016",
  "name": "挂面（干）",
  "category": "谷物与主食",
  "caloriesPer100g": 347,
  "proteinPer100g": 10.3,
  "fatPer100g": 1.1,
  "carbsPer100g": 74,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：挂面（精白粉）347 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_017",
  "name": "面条（生湿面）",
  "category": "谷物与主食",
  "caloriesPer100g": 280,
  "proteinPer100g": 8.5,
  "fatPer100g": 1.6,
  "carbsPer100g": 55.7,
  "measureState": "生重-湿面",
  "credibility": "中",
  "sourceNote": "未经煮制的湿面；与干挂面不同。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_018",
  "name": "面条（干切面）",
  "category": "谷物与主食",
  "caloriesPer100g": 355,
  "proteinPer100g": 11,
  "fatPer100g": 1.6,
  "carbsPer100g": 73,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "干面条；品牌配方会有差异。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_019",
  "name": "意大利面（干）",
  "category": "谷物与主食",
  "caloriesPer100g": 351,
  "proteinPer100g": 13,
  "fatPer100g": 1.5,
  "carbsPer100g": 71,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按干意面计；煮熟后吸水，不能沿用此值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_020",
  "name": "米粉（干）",
  "category": "谷物与主食",
  "caloriesPer100g": 349,
  "proteinPer100g": 7,
  "fatPer100g": 0.8,
  "carbsPer100g": 79,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "干米粉；湿米粉、熟米粉另计。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_021",
  "name": "馒头（熟）",
  "category": "谷物与主食",
  "caloriesPer100g": 223,
  "proteinPer100g": 7,
  "fatPer100g": 1.1,
  "carbsPer100g": 47,
  "measureState": "熟重-成品",
  "credibility": "中",
  "sourceNote": "成品参考值；不同配方和含水量不同。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_022",
  "name": "包子（熟，普通肉包）",
  "category": "谷物与主食",
  "caloriesPer100g": 220,
  "proteinPer100g": 8.5,
  "fatPer100g": 9.5,
  "carbsPer100g": 23.5,
  "measureState": "熟重-成品",
  "credibility": "低",
  "sourceNote": "馅料、面皮和大小差异很大，建议按具体配方建食谱。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_023",
  "name": "饺子（熟，普通猪肉馅）",
  "category": "谷物与主食",
  "caloriesPer100g": 200,
  "proteinPer100g": 8,
  "fatPer100g": 9,
  "carbsPer100g": 22,
  "measureState": "熟重-成品",
  "credibility": "低",
  "sourceNote": "馅料肥瘦、皮厚和煮制吸水量差异大，建议按配方计算。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_024",
  "name": "米饭（蒸熟）",
  "category": "谷物与主食",
  "caloriesPer100g": 116,
  "proteinPer100g": 2.6,
  "fatPer100g": 0.3,
  "carbsPer100g": 25.9,
  "measureState": "熟重-成品",
  "credibility": "高",
  "sourceNote": "疾控中心附录E及食物成分表代表值；不能用于干大米。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_025",
  "name": "白米粥（熟）",
  "category": "谷物与主食",
  "caloriesPer100g": 46,
  "proteinPer100g": 1,
  "fatPer100g": 0.1,
  "carbsPer100g": 10.2,
  "measureState": "熟重-成品",
  "credibility": "中",
  "sourceNote": "稀稠程度差异很大，按普通米粥参考。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_026",
  "name": "紫薯",
  "category": "薯类与淀粉",
  "caloriesPer100g": 86,
  "proteinPer100g": 1.6,
  "fatPer100g": 0.2,
  "carbsPer100g": 20.1,
  "measureState": "生重-可食部",
  "credibility": "低",
  "sourceNote": "按生重可食部暂设86 kcal/100g；公开资料对紫薯存在82–106 kcal差异，可能与品种和生熟口径不同有关，建议用户可编辑。",
  "referenceSource": "公开营养资料交叉参考；数值存在生熟/品种差异",
  "sourceURL": "https://mip.pingguolv.com/ask/JrihkdckkJiB.html",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_027",
  "name": "红薯（甘薯，红心）",
  "category": "薯类与淀粉",
  "caloriesPer100g": 99,
  "proteinPer100g": 1.1,
  "fatPer100g": 0.2,
  "carbsPer100g": 23,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：甘薯（红心）99 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_028",
  "name": "土豆",
  "category": "薯类与淀粉",
  "caloriesPer100g": 76,
  "proteinPer100g": 2,
  "fatPer100g": 0.2,
  "carbsPer100g": 17.5,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：土豆76 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_029",
  "name": "山药",
  "category": "薯类与淀粉",
  "caloriesPer100g": 56,
  "proteinPer100g": 1.9,
  "fatPer100g": 0.2,
  "carbsPer100g": 12.4,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：山药56 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_030",
  "name": "芋头",
  "category": "薯类与淀粉",
  "caloriesPer100g": 79,
  "proteinPer100g": 2.2,
  "fatPer100g": 0.2,
  "carbsPer100g": 17.1,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：芋头79 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_031",
  "name": "莲藕",
  "category": "薯类与淀粉",
  "caloriesPer100g": 70,
  "proteinPer100g": 1.9,
  "fatPer100g": 0.1,
  "carbsPer100g": 16.2,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：藕70 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_032",
  "name": "木薯",
  "category": "薯类与淀粉",
  "caloriesPer100g": 112,
  "proteinPer100g": 1.4,
  "fatPer100g": 0.3,
  "carbsPer100g": 27.8,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "生木薯需充分去毒处理后食用；仅作营养记录。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_033",
  "name": "鸡胸肉",
  "category": "肉禽蛋",
  "caloriesPer100g": 118,
  "proteinPer100g": 24.6,
  "fatPer100g": 1.9,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "中",
  "sourceNote": "生鸡胸肉代表值；不同去皮/修脂程度略有差异。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_034",
  "name": "鸡腿肉（去骨可食部）",
  "category": "肉禽蛋",
  "caloriesPer100g": 146,
  "proteinPer100g": 20.1,
  "fatPer100g": 7.2,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "中",
  "sourceNote": "按普通鸡腿肉代表值；去皮与带皮差异明显。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_035",
  "name": "鸡肉（代表值）",
  "category": "肉禽蛋",
  "caloriesPer100g": 167,
  "proteinPer100g": 20.3,
  "fatPer100g": 9.1,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鸡167 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_036",
  "name": "鸡翅",
  "category": "肉禽蛋",
  "caloriesPer100g": 202,
  "proteinPer100g": 17.4,
  "fatPer100g": 14.5,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "带皮鸡翅代表值；去皮后热量更低。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_037",
  "name": "鸡爪",
  "category": "肉禽蛋",
  "caloriesPer100g": 254,
  "proteinPer100g": 23.9,
  "fatPer100g": 16.4,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "骨头占比较高；建议按去骨可食部或熟后实际可食量记录。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_038",
  "name": "鸭肉（代表值）",
  "category": "肉禽蛋",
  "caloriesPer100g": 240,
  "proteinPer100g": 15.5,
  "fatPer100g": 19.7,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鸭240 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_039",
  "name": "鸭胸肉",
  "category": "肉禽蛋",
  "caloriesPer100g": 90,
  "proteinPer100g": 20.5,
  "fatPer100g": 2,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "中",
  "sourceNote": "去皮鸭胸代表值；带皮会明显增加热量。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_040",
  "name": "牛肉（瘦）",
  "category": "肉禽蛋",
  "caloriesPer100g": 106,
  "proteinPer100g": 20.2,
  "fatPer100g": 2.3,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：牛肉（瘦）106 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_041",
  "name": "牛腱子（偏瘦）",
  "category": "肉禽蛋",
  "caloriesPer100g": 120,
  "proteinPer100g": 20.1,
  "fatPer100g": 4,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "部位和筋膜比例会影响数值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_042",
  "name": "牛里脊（偏瘦）",
  "category": "肉禽蛋",
  "caloriesPer100g": 106,
  "proteinPer100g": 22,
  "fatPer100g": 2,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "按瘦牛肉代表值近似。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_043",
  "name": "牛腩（肥瘦混合）",
  "category": "肉禽蛋",
  "caloriesPer100g": 200,
  "proteinPer100g": 17.1,
  "fatPer100g": 14.2,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "低",
  "sourceNote": "肥瘦比例差异很大，建议按购买部位或包装标签调整。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_044",
  "name": "猪肉（瘦）",
  "category": "肉禽蛋",
  "caloriesPer100g": 143,
  "proteinPer100g": 20.3,
  "fatPer100g": 6.2,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：猪肉（瘦）143 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_045",
  "name": "猪里脊（偏瘦）",
  "category": "肉禽蛋",
  "caloriesPer100g": 143,
  "proteinPer100g": 20.7,
  "fatPer100g": 6.2,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "按瘦猪肉代表值近似。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_046",
  "name": "猪五花肉",
  "category": "肉禽蛋",
  "caloriesPer100g": 518,
  "proteinPer100g": 9.3,
  "fatPer100g": 53,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "低",
  "sourceNote": "肥瘦比例变化极大，应优先采用具体包装或部位数据。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_047",
  "name": "羊肉（瘦）",
  "category": "肉禽蛋",
  "caloriesPer100g": 118,
  "proteinPer100g": 20.5,
  "fatPer100g": 5.5,
  "carbsPer100g": 0,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：羊肉（瘦）118 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_048",
  "name": "牛肝",
  "category": "肉禽蛋",
  "caloriesPer100g": 139,
  "proteinPer100g": 19.2,
  "fatPer100g": 3.5,
  "carbsPer100g": 3.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：牛肝139 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_049",
  "name": "猪肝",
  "category": "肉禽蛋",
  "caloriesPer100g": 129,
  "proteinPer100g": 19.3,
  "fatPer100g": 3.5,
  "carbsPer100g": 2.5,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：猪肝129 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_050",
  "name": "鸡蛋（全蛋）",
  "category": "肉禽蛋",
  "caloriesPer100g": 138,
  "proteinPer100g": 13.1,
  "fatPer100g": 9,
  "carbsPer100g": 1.1,
  "measureState": "生重-去壳可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鸡蛋138 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_051",
  "name": "鸡蛋清",
  "category": "肉禽蛋",
  "caloriesPer100g": 50,
  "proteinPer100g": 11,
  "fatPer100g": 0.2,
  "carbsPer100g": 0.7,
  "measureState": "生重-去壳可食部",
  "credibility": "中",
  "sourceNote": "蛋清单独计重；按生蛋清参考值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_052",
  "name": "鸡蛋黄",
  "category": "肉禽蛋",
  "caloriesPer100g": 328,
  "proteinPer100g": 15.9,
  "fatPer100g": 26.5,
  "carbsPer100g": 3.6,
  "measureState": "生重-去壳可食部",
  "credibility": "中",
  "sourceNote": "蛋黄单独计重；按生蛋黄参考值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_053",
  "name": "鸭蛋",
  "category": "肉禽蛋",
  "caloriesPer100g": 180,
  "proteinPer100g": 12.6,
  "fatPer100g": 13,
  "carbsPer100g": 3.4,
  "measureState": "生重-去壳可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鸭蛋180 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_054",
  "name": "鹌鹑蛋",
  "category": "肉禽蛋",
  "caloriesPer100g": 160,
  "proteinPer100g": 12.7,
  "fatPer100g": 13.1,
  "carbsPer100g": 0.6,
  "measureState": "生重-去壳可食部",
  "credibility": "中",
  "sourceNote": "去壳可食部参考值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_055",
  "name": "咸鸭蛋",
  "category": "肉禽蛋",
  "caloriesPer100g": 190,
  "proteinPer100g": 14.5,
  "fatPer100g": 14,
  "carbsPer100g": 2.1,
  "measureState": "熟制-去壳可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：咸鸭蛋190 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_056",
  "name": "鲫鱼",
  "category": "水产",
  "caloriesPer100g": 108,
  "proteinPer100g": 17.1,
  "fatPer100g": 2.7,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鲫鱼108 kcal/100g；按可食鱼肉。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_057",
  "name": "草鱼",
  "category": "水产",
  "caloriesPer100g": 112,
  "proteinPer100g": 16.6,
  "fatPer100g": 5.2,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：草鱼112 kcal/100g；按可食鱼肉。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_058",
  "name": "鲤鱼",
  "category": "水产",
  "caloriesPer100g": 109,
  "proteinPer100g": 17.6,
  "fatPer100g": 3.1,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鲤鱼109 kcal/100g；按可食鱼肉。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_059",
  "name": "带鱼",
  "category": "水产",
  "caloriesPer100g": 127,
  "proteinPer100g": 17.7,
  "fatPer100g": 4.9,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：带鱼127 kcal/100g；按可食部分。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_060",
  "name": "三文鱼",
  "category": "水产",
  "caloriesPer100g": 208,
  "proteinPer100g": 20.4,
  "fatPer100g": 13.4,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "中",
  "sourceNote": "油脂含量随品种和部位变化较大。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_061",
  "name": "鲈鱼",
  "category": "水产",
  "caloriesPer100g": 105,
  "proteinPer100g": 18.6,
  "fatPer100g": 3.4,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "低",
  "sourceNote": "按常见鲜鲈鱼可食部估算，品种差异明显。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_062",
  "name": "黄鱼",
  "category": "水产",
  "caloriesPer100g": 97,
  "proteinPer100g": 17.7,
  "fatPer100g": 2.5,
  "carbsPer100g": 0,
  "measureState": "生重-去骨可食部",
  "credibility": "低",
  "sourceNote": "按常见鲜黄鱼可食部分估算。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_063",
  "name": "虾（对虾）",
  "category": "水产",
  "caloriesPer100g": 93,
  "proteinPer100g": 18.6,
  "fatPer100g": 0.8,
  "carbsPer100g": 0,
  "measureState": "生重-去壳可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：对虾93 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_064",
  "name": "基围虾",
  "category": "水产",
  "caloriesPer100g": 93,
  "proteinPer100g": 18.6,
  "fatPer100g": 0.8,
  "carbsPer100g": 0,
  "measureState": "生重-去壳可食部",
  "credibility": "中",
  "sourceNote": "按对虾代表值近似；需去头壳后称可食部分。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_065",
  "name": "鱿鱼",
  "category": "水产",
  "caloriesPer100g": 75,
  "proteinPer100g": 16.5,
  "fatPer100g": 0.8,
  "carbsPer100g": 0,
  "measureState": "生重-去内脏可食部",
  "credibility": "中",
  "sourceNote": "按鲜鱿鱼可食部参考。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_066",
  "name": "生蚝（牡蛎）",
  "category": "水产",
  "caloriesPer100g": 57,
  "proteinPer100g": 10.9,
  "fatPer100g": 1.5,
  "carbsPer100g": 4.7,
  "measureState": "生重-去壳可食部",
  "credibility": "低",
  "sourceNote": "品种和季节差异明显。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_067",
  "name": "螃蟹肉",
  "category": "水产",
  "caloriesPer100g": 103,
  "proteinPer100g": 20.5,
  "fatPer100g": 2.6,
  "carbsPer100g": 0,
  "measureState": "熟制-去壳可食部",
  "credibility": "低",
  "sourceNote": "按熟蟹肉参考；带壳整蟹重量不可直接套用。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_068",
  "name": "黄豆（大豆）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 359,
  "proteinPer100g": 35,
  "fatPer100g": 16,
  "carbsPer100g": 34,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：黄豆359 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_069",
  "name": "黑豆",
  "category": "豆类与豆制品",
  "caloriesPer100g": 381,
  "proteinPer100g": 36,
  "fatPer100g": 15,
  "carbsPer100g": 33,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：黑豆381 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_070",
  "name": "绿豆",
  "category": "豆类与豆制品",
  "caloriesPer100g": 316,
  "proteinPer100g": 23.8,
  "fatPer100g": 1.2,
  "carbsPer100g": 55.5,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：绿豆316 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_071",
  "name": "红豆（赤小豆）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 324,
  "proteinPer100g": 20.2,
  "fatPer100g": 0.6,
  "carbsPer100g": 63,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "干豆代表值；不同品种有差异。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_072",
  "name": "毛豆（鲜黄豆）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 131,
  "proteinPer100g": 13.1,
  "fatPer100g": 5,
  "carbsPer100g": 10,
  "measureState": "生重-去荚可食部",
  "credibility": "中",
  "sourceNote": "按去荚鲜豆仁计。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_073",
  "name": "豆浆（无糖）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 13,
  "proteinPer100g": 1.2,
  "fatPer100g": 0.7,
  "carbsPer100g": 0.8,
  "measureState": "成品液体",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：豆浆13 kcal/100g；不同浓度和品牌差异较大。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_074",
  "name": "豆腐（南豆腐/嫩豆腐）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 57,
  "proteinPer100g": 5.7,
  "fatPer100g": 3,
  "carbsPer100g": 2,
  "measureState": "成品-沥水后",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：豆腐（南）57 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_075",
  "name": "北豆腐（老豆腐）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 116,
  "proteinPer100g": 12.2,
  "fatPer100g": 6.5,
  "carbsPer100g": 3.4,
  "measureState": "成品-沥水后",
  "credibility": "中",
  "sourceNote": "不同凝固剂和含水量差异明显。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_076",
  "name": "豆腐干",
  "category": "豆类与豆制品",
  "caloriesPer100g": 140,
  "proteinPer100g": 16.2,
  "fatPer100g": 3.6,
  "carbsPer100g": 11.5,
  "measureState": "成品-沥水后",
  "credibility": "中",
  "sourceNote": "品种、含水量和调味会影响热量。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_077",
  "name": "豆皮（鲜）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 200,
  "proteinPer100g": 24.5,
  "fatPer100g": 13,
  "carbsPer100g": 6,
  "measureState": "成品-可食部",
  "credibility": "低",
  "sourceNote": "鲜豆皮含水量差异较大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_078",
  "name": "腐竹（干）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 472,
  "proteinPer100g": 44.6,
  "fatPer100g": 21.7,
  "carbsPer100g": 21.5,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "干腐竹；泡发后每100g热量会下降。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_079",
  "name": "绿豆芽",
  "category": "豆类与豆制品",
  "caloriesPer100g": 18,
  "proteinPer100g": 2.1,
  "fatPer100g": 0.2,
  "carbsPer100g": 2.1,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：绿豆芽18 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_080",
  "name": "黄豆芽",
  "category": "豆类与豆制品",
  "caloriesPer100g": 44,
  "proteinPer100g": 4.5,
  "fatPer100g": 1.6,
  "carbsPer100g": 3.5,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：黄豆芽44 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_081",
  "name": "豌豆（鲜）",
  "category": "豆类与豆制品",
  "caloriesPer100g": 29,
  "proteinPer100g": 4.7,
  "fatPer100g": 0.4,
  "carbsPer100g": 4.8,
  "measureState": "生重-去荚可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：豌豆29 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_082",
  "name": "纯牛奶（全脂）",
  "category": "乳品",
  "caloriesPer100g": 54,
  "proteinPer100g": 3,
  "fatPer100g": 3.2,
  "carbsPer100g": 3.4,
  "measureState": "成品液体",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：牛奶54 kcal/100g；以包装营养标签优先。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_083",
  "name": "低脂牛奶",
  "category": "乳品",
  "caloriesPer100g": 46,
  "proteinPer100g": 3.3,
  "fatPer100g": 1.5,
  "carbsPer100g": 4.9,
  "measureState": "成品液体",
  "credibility": "低",
  "sourceNote": "典型值，不同品牌脂肪含量不同。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_084",
  "name": "脱脂牛奶",
  "category": "乳品",
  "caloriesPer100g": 34,
  "proteinPer100g": 3.4,
  "fatPer100g": 0.1,
  "carbsPer100g": 5,
  "measureState": "成品液体",
  "credibility": "低",
  "sourceNote": "典型值，以包装营养标签优先。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_085",
  "name": "酸奶（普通原味）",
  "category": "乳品",
  "caloriesPer100g": 72,
  "proteinPer100g": 3.2,
  "fatPer100g": 3.2,
  "carbsPer100g": 9.3,
  "measureState": "成品",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：酸奶72 kcal/100g；含糖/无糖差异大。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_086",
  "name": "无糖酸奶",
  "category": "乳品",
  "caloriesPer100g": 60,
  "proteinPer100g": 3.5,
  "fatPer100g": 3,
  "carbsPer100g": 4.5,
  "measureState": "成品",
  "credibility": "低",
  "sourceNote": "不同菌种、脂肪和固形物含量差异明显。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_087",
  "name": "希腊酸奶（原味无糖）",
  "category": "乳品",
  "caloriesPer100g": 59,
  "proteinPer100g": 10.3,
  "fatPer100g": 0.4,
  "carbsPer100g": 3.6,
  "measureState": "成品",
  "credibility": "低",
  "sourceNote": "市场产品差异明显，建议每个品牌建立独立条目。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_088",
  "name": "奶粉（全脂）",
  "category": "乳品",
  "caloriesPer100g": 478,
  "proteinPer100g": 20,
  "fatPer100g": 25,
  "carbsPer100g": 39,
  "measureState": "干粉",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：全脂奶粉478 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_089",
  "name": "奶酪（普通全脂）",
  "category": "乳品",
  "caloriesPer100g": 328,
  "proteinPer100g": 25,
  "fatPer100g": 25,
  "carbsPer100g": 2,
  "measureState": "成品",
  "credibility": "低",
  "sourceNote": "奶酪种类差异巨大，优先使用包装标签。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_090",
  "name": "西兰花",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 36,
  "proteinPer100g": 2.8,
  "fatPer100g": 0.4,
  "carbsPer100g": 6.6,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "按鲜西兰花可食部代表值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_091",
  "name": "菠菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 24,
  "proteinPer100g": 2.6,
  "fatPer100g": 0.4,
  "carbsPer100g": 2.8,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：菠菜24 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_092",
  "name": "生菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 13,
  "proteinPer100g": 1.3,
  "fatPer100g": 0.2,
  "carbsPer100g": 2.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：生菜13 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_093",
  "name": "小白菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 15,
  "proteinPer100g": 1.5,
  "fatPer100g": 0.3,
  "carbsPer100g": 2.7,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：小白菜15 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_094",
  "name": "油麦菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 15,
  "proteinPer100g": 1.4,
  "fatPer100g": 0.4,
  "carbsPer100g": 2.5,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "叶菜品种和水分有差异；按普通叶菜参考。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_095",
  "name": "上海青",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 15,
  "proteinPer100g": 1.5,
  "fatPer100g": 0.3,
  "carbsPer100g": 2.7,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "近似小白菜代表值。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_096",
  "name": "黄瓜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 15,
  "proteinPer100g": 0.8,
  "fatPer100g": 0.2,
  "carbsPer100g": 2.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：黄瓜15 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_097",
  "name": "番茄（西红柿）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 19,
  "proteinPer100g": 0.9,
  "fatPer100g": 0.2,
  "carbsPer100g": 3.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：西红柿19 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_098",
  "name": "青椒（柿子椒）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 22,
  "proteinPer100g": 1,
  "fatPer100g": 0.2,
  "carbsPer100g": 5.4,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：柿子椒22 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_099",
  "name": "彩椒",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 26,
  "proteinPer100g": 0.9,
  "fatPer100g": 0.2,
  "carbsPer100g": 6,
  "measureState": "生重-可食部",
  "credibility": "低",
  "sourceNote": "不同颜色和品种略有差异。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_100",
  "name": "洋葱",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 39,
  "proteinPer100g": 1.1,
  "fatPer100g": 0.1,
  "carbsPer100g": 9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：洋葱39 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_101",
  "name": "胡萝卜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 37,
  "proteinPer100g": 1,
  "fatPer100g": 0.2,
  "carbsPer100g": 8.8,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：胡萝卜37 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_102",
  "name": "白萝卜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 20,
  "proteinPer100g": 0.8,
  "fatPer100g": 0.1,
  "carbsPer100g": 4.1,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：白萝卜20 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_103",
  "name": "西葫芦",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 18,
  "proteinPer100g": 1.2,
  "fatPer100g": 0.2,
  "carbsPer100g": 3.3,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：西葫芦18 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_104",
  "name": "茄子",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 21,
  "proteinPer100g": 1.1,
  "fatPer100g": 0.2,
  "carbsPer100g": 4.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：茄子21 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_105",
  "name": "菜花（花椰菜）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 24,
  "proteinPer100g": 1.9,
  "fatPer100g": 0.3,
  "carbsPer100g": 4.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：菜花24 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_106",
  "name": "芹菜（茎）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 20,
  "proteinPer100g": 1.2,
  "fatPer100g": 0.2,
  "carbsPer100g": 3.7,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：芹菜（茎）20 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_107",
  "name": "包菜（圆白菜）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 22,
  "proteinPer100g": 1.5,
  "fatPer100g": 0.2,
  "carbsPer100g": 4.6,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：圆白菜22 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_108",
  "name": "大白菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 15,
  "proteinPer100g": 1.5,
  "fatPer100g": 0.2,
  "carbsPer100g": 2.4,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：大白菜15 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_109",
  "name": "空心菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 20,
  "proteinPer100g": 2.2,
  "fatPer100g": 0.3,
  "carbsPer100g": 3.6,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "叶菜类参考值；按生鲜可食部。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_110",
  "name": "芦笋",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 18,
  "proteinPer100g": 2.2,
  "fatPer100g": 0.1,
  "carbsPer100g": 3.9,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：芦笋18 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_111",
  "name": "冬瓜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 11,
  "proteinPer100g": 0.4,
  "fatPer100g": 0.1,
  "carbsPer100g": 2.6,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：冬瓜11 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_112",
  "name": "南瓜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 26,
  "proteinPer100g": 1,
  "fatPer100g": 0.1,
  "carbsPer100g": 5.3,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "品种差异较大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_113",
  "name": "苦瓜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 19,
  "proteinPer100g": 1,
  "fatPer100g": 0.1,
  "carbsPer100g": 3.5,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：苦瓜19 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_114",
  "name": "丝瓜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 20,
  "proteinPer100g": 1,
  "fatPer100g": 0.2,
  "carbsPer100g": 4.2,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：丝瓜20 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_115",
  "name": "韭菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 26,
  "proteinPer100g": 2.4,
  "fatPer100g": 0.4,
  "carbsPer100g": 4.6,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：韭菜26 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_116",
  "name": "大葱",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 30,
  "proteinPer100g": 1.7,
  "fatPer100g": 0.3,
  "carbsPer100g": 5.2,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：大葱30 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_117",
  "name": "蒜苗",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 37,
  "proteinPer100g": 2.1,
  "fatPer100g": 0.4,
  "carbsPer100g": 7.5,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：蒜苗37 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_118",
  "name": "香菜",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 31,
  "proteinPer100g": 1.8,
  "fatPer100g": 0.4,
  "carbsPer100g": 5,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：香菜31 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_119",
  "name": "香菇（鲜）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 26,
  "proteinPer100g": 2.2,
  "fatPer100g": 0.3,
  "carbsPer100g": 5.2,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "鲜香菇；干香菇热量高很多，必须独立建条目。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_120",
  "name": "香菇（干）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 212,
  "proteinPer100g": 20,
  "fatPer100g": 1.5,
  "carbsPer100g": 55,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：冬菇（干）212 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "干制菌类膳食纤维占比较高；总碳水与热量按4/4/9换算可能不完全吻合。"
 },
 {
  "seedID": "food_121",
  "name": "金针菇",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 32,
  "proteinPer100g": 2.4,
  "fatPer100g": 0.4,
  "carbsPer100g": 6,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "鲜金针菇参考值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_122",
  "name": "平菇",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 20,
  "proteinPer100g": 1.9,
  "fatPer100g": 0.3,
  "carbsPer100g": 4.1,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "鲜平菇参考值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_123",
  "name": "木耳（干）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 265,
  "proteinPer100g": 12.1,
  "fatPer100g": 1.5,
  "carbsPer100g": 65,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "干木耳；泡发后重量不能套用。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "干制菌类膳食纤维占比较高；总碳水与热量按4/4/9换算可能不完全吻合。"
 },
 {
  "seedID": "food_124",
  "name": "海带（鲜/湿）",
  "category": "蔬菜菌藻",
  "caloriesPer100g": 13,
  "proteinPer100g": 0.7,
  "fatPer100g": 0.1,
  "carbsPer100g": 2.1,
  "measureState": "生重-可食部",
  "credibility": "低",
  "sourceNote": "盐渍海带和干海带差异很大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_125",
  "name": "苹果（带皮可食部）",
  "category": "水果",
  "caloriesPer100g": 45,
  "proteinPer100g": 0.2,
  "fatPer100g": 0.2,
  "carbsPer100g": 12.3,
  "measureState": "生重-可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：苹果（富士）45 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_126",
  "name": "香蕉",
  "category": "水果",
  "caloriesPer100g": 91,
  "proteinPer100g": 1.4,
  "fatPer100g": 0.2,
  "carbsPer100g": 22,
  "measureState": "生重-去皮可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：香蕉91 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_127",
  "name": "橙子",
  "category": "水果",
  "caloriesPer100g": 48,
  "proteinPer100g": 0.8,
  "fatPer100g": 0.2,
  "carbsPer100g": 11.1,
  "measureState": "生重-去皮可食部",
  "credibility": "中",
  "sourceNote": "按普通橙可食部参考。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_128",
  "name": "橘子",
  "category": "水果",
  "caloriesPer100g": 44,
  "proteinPer100g": 0.8,
  "fatPer100g": 0.2,
  "carbsPer100g": 10.2,
  "measureState": "生重-去皮可食部",
  "credibility": "中",
  "sourceNote": "按普通柑橘可食部参考。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_129",
  "name": "梨",
  "category": "水果",
  "caloriesPer100g": 43,
  "proteinPer100g": 0.4,
  "fatPer100g": 0.1,
  "carbsPer100g": 11.4,
  "measureState": "生重-去核可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：鸭梨43 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_130",
  "name": "葡萄",
  "category": "水果",
  "caloriesPer100g": 43,
  "proteinPer100g": 0.5,
  "fatPer100g": 0.2,
  "carbsPer100g": 10.3,
  "measureState": "生重-去梗可食部",
  "credibility": "中",
  "sourceNote": "品种甜度差异明显。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_131",
  "name": "西瓜",
  "category": "水果",
  "caloriesPer100g": 34,
  "proteinPer100g": 0.6,
  "fatPer100g": 0.1,
  "carbsPer100g": 8.1,
  "measureState": "生重-去皮可食部",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：西瓜34 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_132",
  "name": "哈密瓜",
  "category": "水果",
  "caloriesPer100g": 34,
  "proteinPer100g": 0.8,
  "fatPer100g": 0.2,
  "carbsPer100g": 7.9,
  "measureState": "生重-去皮去籽可食部",
  "credibility": "低",
  "sourceNote": "品种成熟度差异明显。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_133",
  "name": "猕猴桃",
  "category": "水果",
  "caloriesPer100g": 61,
  "proteinPer100g": 1.1,
  "fatPer100g": 0.6,
  "carbsPer100g": 14.5,
  "measureState": "生重-去皮可食部",
  "credibility": "中",
  "sourceNote": "常见绿心猕猴桃代表值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_134",
  "name": "草莓",
  "category": "水果",
  "caloriesPer100g": 32,
  "proteinPer100g": 1,
  "fatPer100g": 0.3,
  "carbsPer100g": 7.1,
  "measureState": "生重-去蒂可食部",
  "credibility": "中",
  "sourceNote": "常见鲜草莓代表值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_135",
  "name": "蓝莓",
  "category": "水果",
  "caloriesPer100g": 57,
  "proteinPer100g": 0.7,
  "fatPer100g": 0.3,
  "carbsPer100g": 14.5,
  "measureState": "生重-可食部",
  "credibility": "中",
  "sourceNote": "鲜蓝莓代表值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_136",
  "name": "芒果",
  "category": "水果",
  "caloriesPer100g": 35,
  "proteinPer100g": 0.6,
  "fatPer100g": 0.2,
  "carbsPer100g": 8.3,
  "measureState": "生重-去皮去核可食部",
  "credibility": "低",
  "sourceNote": "品种和成熟度差异较大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_137",
  "name": "火龙果",
  "category": "水果",
  "caloriesPer100g": 51,
  "proteinPer100g": 1.1,
  "fatPer100g": 0.2,
  "carbsPer100g": 11.6,
  "measureState": "生重-去皮可食部",
  "credibility": "中",
  "sourceNote": "白心/红心品种略有不同。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_138",
  "name": "菠萝",
  "category": "水果",
  "caloriesPer100g": 44,
  "proteinPer100g": 0.5,
  "fatPer100g": 0.1,
  "carbsPer100g": 10.8,
  "measureState": "生重-去皮去芯可食部",
  "credibility": "中",
  "sourceNote": "按鲜菠萝可食部参考。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_139",
  "name": "柚子",
  "category": "水果",
  "caloriesPer100g": 38,
  "proteinPer100g": 0.8,
  "fatPer100g": 0.2,
  "carbsPer100g": 9.5,
  "measureState": "生重-去皮可食部",
  "credibility": "低",
  "sourceNote": "品种差异较大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_140",
  "name": "桃子",
  "category": "水果",
  "caloriesPer100g": 42,
  "proteinPer100g": 0.9,
  "fatPer100g": 0.1,
  "carbsPer100g": 10.1,
  "measureState": "生重-去核可食部",
  "credibility": "中",
  "sourceNote": "鲜桃参考值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_141",
  "name": "樱桃",
  "category": "水果",
  "caloriesPer100g": 63,
  "proteinPer100g": 1.1,
  "fatPer100g": 0.2,
  "carbsPer100g": 16,
  "measureState": "生重-去核可食部",
  "credibility": "中",
  "sourceNote": "按果肉可食部分。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_142",
  "name": "榴莲",
  "category": "水果",
  "caloriesPer100g": 150,
  "proteinPer100g": 2.6,
  "fatPer100g": 3.3,
  "carbsPer100g": 27.1,
  "measureState": "生重-去壳可食部",
  "credibility": "低",
  "sourceNote": "品种和成熟度差异明显。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_143",
  "name": "核桃仁（干）",
  "category": "坚果种子",
  "caloriesPer100g": 646,
  "proteinPer100g": 14.9,
  "fatPer100g": 58.8,
  "carbsPer100g": 19.1,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "干核桃仁参考值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_144",
  "name": "杏仁",
  "category": "坚果种子",
  "caloriesPer100g": 578,
  "proteinPer100g": 21.2,
  "fatPer100g": 50.6,
  "carbsPer100g": 21.7,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "不同品种、烘烤状态有差异。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_145",
  "name": "腰果",
  "category": "坚果种子",
  "caloriesPer100g": 615,
  "proteinPer100g": 17.3,
  "fatPer100g": 43.9,
  "carbsPer100g": 30.2,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "熟制腰果代表值；盐焗/油炸需按标签。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_146",
  "name": "花生仁（生）",
  "category": "坚果种子",
  "caloriesPer100g": 574,
  "proteinPer100g": 24.8,
  "fatPer100g": 44.3,
  "carbsPer100g": 21.7,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "生花生仁参考值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_147",
  "name": "瓜子仁（葵花籽）",
  "category": "坚果种子",
  "caloriesPer100g": 615,
  "proteinPer100g": 19.1,
  "fatPer100g": 53.4,
  "carbsPer100g": 18.6,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "去壳籽仁；带壳重量不能直接套用。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_148",
  "name": "开心果（熟）",
  "category": "坚果种子",
  "caloriesPer100g": 631,
  "proteinPer100g": 20.6,
  "fatPer100g": 53.5,
  "carbsPer100g": 21.6,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "去壳可食仁；盐焗产品以包装为准。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_149",
  "name": "巴旦木",
  "category": "坚果种子",
  "caloriesPer100g": 578,
  "proteinPer100g": 21.2,
  "fatPer100g": 50.6,
  "carbsPer100g": 21.7,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "按杏仁类代表值近似，产品差异需注意。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_150",
  "name": "南瓜子仁",
  "category": "坚果种子",
  "caloriesPer100g": 576,
  "proteinPer100g": 33.2,
  "fatPer100g": 48.8,
  "carbsPer100g": 4.7,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "去壳籽仁。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_151",
  "name": "芝麻（白）",
  "category": "坚果种子",
  "caloriesPer100g": 536,
  "proteinPer100g": 19.1,
  "fatPer100g": 46.1,
  "carbsPer100g": 24,
  "measureState": "干重-可食部",
  "credibility": "中",
  "sourceNote": "干白芝麻代表值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_152",
  "name": "栗子（鲜）",
  "category": "坚果种子",
  "caloriesPer100g": 188,
  "proteinPer100g": 4.2,
  "fatPer100g": 0.7,
  "carbsPer100g": 44.8,
  "measureState": "生重-去壳可食部",
  "credibility": "中",
  "sourceNote": "鲜板栗；糖炒栗子等熟制品另计。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_153",
  "name": "花生油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g；不同精炼油品牌数值略有差异。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_154",
  "name": "大豆油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_155",
  "name": "菜籽油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_156",
  "name": "玉米油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_157",
  "name": "葵花籽油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_158",
  "name": "橄榄油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g；特级初榨与精炼油能量接近。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_159",
  "name": "芝麻油（香油）",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_160",
  "name": "亚麻籽油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_161",
  "name": "米糠油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_162",
  "name": "茶籽油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_163",
  "name": "棕榈油",
  "category": "食用油与油脂",
  "caloriesPer100g": 900,
  "proteinPer100g": 0,
  "fatPer100g": 100,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "纯脂肪近似值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_164",
  "name": "椰子油",
  "category": "食用油与油脂",
  "caloriesPer100g": 899,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "约9 kcal/g。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_165",
  "name": "猪油（炼）",
  "category": "食用油与油脂",
  "caloriesPer100g": 897,
  "proteinPer100g": 0,
  "fatPer100g": 99.7,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "高",
  "sourceNote": "疾控中心附录E同系列资料；炼制猪油约897 kcal/100g。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_166",
  "name": "黄油",
  "category": "食用油与油脂",
  "caloriesPer100g": 744,
  "proteinPer100g": 0.5,
  "fatPer100g": 82,
  "carbsPer100g": 1.5,
  "measureState": "成品-可食部",
  "credibility": "低",
  "sourceNote": "黄油含水，和纯油不同；以包装标签为准。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_167",
  "name": "牛油（炼）",
  "category": "食用油与油脂",
  "caloriesPer100g": 898,
  "proteinPer100g": 0,
  "fatPer100g": 99.8,
  "carbsPer100g": 0,
  "measureState": "纯油重量",
  "credibility": "中",
  "sourceNote": "炼制牛油参考值。",
  "referenceSource": "《中国食物成分表》标准版第6版代表值整理页（第三方展示）",
  "sourceURL": "https://ico5.net/chareliang/",
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_168",
  "name": "生抽（普通）",
  "category": "调味品与其他",
  "caloriesPer100g": 63,
  "proteinPer100g": 5.6,
  "fatPer100g": 0,
  "carbsPer100g": 5.6,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "钠含量高且品牌差异较大；优先录入瓶身标签。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_169",
  "name": "老抽（普通）",
  "category": "调味品与其他",
  "caloriesPer100g": 70,
  "proteinPer100g": 5.6,
  "fatPer100g": 0.1,
  "carbsPer100g": 11.5,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "含糖和配方差异较大；优先录入瓶身标签。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_170",
  "name": "蚝油",
  "category": "调味品与其他",
  "caloriesPer100g": 114,
  "proteinPer100g": 3.8,
  "fatPer100g": 0.3,
  "carbsPer100g": 22,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "品牌和含糖量差异大；按包装标签。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_171",
  "name": "番茄酱（调味酱）",
  "category": "调味品与其他",
  "caloriesPer100g": 112,
  "proteinPer100g": 1.2,
  "fatPer100g": 0.2,
  "carbsPer100g": 25,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "注意区分番茄酱、番茄沙司和无添加番茄泥。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_172",
  "name": "沙拉酱（蛋黄酱类）",
  "category": "调味品与其他",
  "caloriesPer100g": 680,
  "proteinPer100g": 0.9,
  "fatPer100g": 75,
  "carbsPer100g": 4,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "产品差异极大；必须按包装标签。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_173",
  "name": "芝麻酱",
  "category": "调味品与其他",
  "caloriesPer100g": 630,
  "proteinPer100g": 19.2,
  "fatPer100g": 54.1,
  "carbsPer100g": 16.8,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "纯芝麻酱参考，调味复合酱差异较大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_174",
  "name": "食醋",
  "category": "调味品与其他",
  "caloriesPer100g": 5,
  "proteinPer100g": 0.4,
  "fatPer100g": 0,
  "carbsPer100g": 0.6,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "不同醋种、添加糖差异较大。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_175",
  "name": "白砂糖",
  "category": "调味品与其他",
  "caloriesPer100g": 400,
  "proteinPer100g": 0,
  "fatPer100g": 0,
  "carbsPer100g": 100,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "按纯蔗糖近似值。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 },
 {
  "seedID": "food_176",
  "name": "蜂蜜",
  "category": "调味品与其他",
  "caloriesPer100g": 321,
  "proteinPer100g": 0.3,
  "fatPer100g": 0,
  "carbsPer100g": 80.3,
  "measureState": "成品",
  "credibility": "中",
  "sourceNote": "含水量和花源会有差异。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_177",
  "name": "玉米淀粉",
  "category": "调味品与其他",
  "caloriesPer100g": 345,
  "proteinPer100g": 0.3,
  "fatPer100g": 0.1,
  "carbsPer100g": 85,
  "measureState": "干重",
  "credibility": "高",
  "sourceNote": "疾控中心附录E：玉米淀粉345 kcal/100g。",
  "referenceSource": "中国疾控中心 WS/T 557—2017 附录E（常见食物每100g能量表）",
  "sourceURL": "https://www.chinacdc.cn/jkyj/yyyjk2/jswj13949/201708/P020240905519502563399.pdf",
  "macroStatus": "通用参考值",
  "macroNote": "每100g代表性参考值；天然食物受品种、部位、可食部分及含水量影响，存在合理波动。"
 },
 {
  "seedID": "food_178",
  "name": "豆瓣酱",
  "category": "调味品与其他",
  "caloriesPer100g": 120,
  "proteinPer100g": 6,
  "fatPer100g": 4,
  "carbsPer100g": 18,
  "measureState": "成品调味品",
  "credibility": "低",
  "sourceNote": "品牌、含油量和糖分差异大；按包装标签。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "配方参考值",
  "macroNote": "配方/品牌/含水量差异较大；优先使用具体包装营养标签或按实际食谱计算。"
 },
 {
  "seedID": "food_179",
  "name": "食盐",
  "category": "调味品与其他",
  "caloriesPer100g": 0,
  "proteinPer100g": 0,
  "fatPer100g": 0,
  "carbsPer100g": 0,
  "measureState": "干重",
  "credibility": "中",
  "sourceNote": "食盐无可利用能量；钠不为零，另计钠字段。",
  "referenceSource": "食品包装标签典型值/通用估算；应优先用实际品牌标签",
  "sourceURL": null,
  "macroStatus": "通用参考值",
  "macroNote": "成分相对稳定的单一原料参考值；实际产品仍以包装标签为准。"
 }
];

export const SEED_EXERCISES: SeedExercise[] = [
 {
  "name": "器械肩推",
  "primaryMuscle": "三角肌",
  "secondaryMuscles": [],
  "equipment": "器械"
 },
 {
  "name": "哑铃侧平举",
  "primaryMuscle": "三角肌",
  "secondaryMuscles": [],
  "equipment": "哑铃"
 },
 {
  "name": "反向蝴蝶机",
  "primaryMuscle": "三角肌",
  "secondaryMuscles": [],
  "equipment": "蝴蝶机"
 },
 {
  "name": "前平举",
  "primaryMuscle": "三角肌",
  "secondaryMuscles": [],
  "equipment": null
 },
 {
  "name": "上斜卧推",
  "primaryMuscle": "胸肌",
  "secondaryMuscles": [],
  "equipment": null
 },
 {
  "name": "器械坐姿推胸",
  "primaryMuscle": "胸肌",
  "secondaryMuscles": [],
  "equipment": "器械"
 },
 {
  "name": "飞鸟机夹胸",
  "primaryMuscle": "胸肌",
  "secondaryMuscles": [],
  "equipment": "飞鸟机"
 },
 {
  "name": "下斜卧推",
  "primaryMuscle": "胸肌",
  "secondaryMuscles": [],
  "equipment": null
 },
 {
  "name": "器械下胸推",
  "primaryMuscle": "胸肌",
  "secondaryMuscles": [],
  "equipment": "器械"
 },
 {
  "name": "高位下拉",
  "primaryMuscle": "背部",
  "secondaryMuscles": [],
  "equipment": null
 },
 {
  "name": "坐姿绳索划船",
  "primaryMuscle": "背部",
  "secondaryMuscles": [],
  "equipment": "绳索"
 },
 {
  "name": "直臂下压",
  "primaryMuscle": "背部",
  "secondaryMuscles": [],
  "equipment": "绳索"
 },
 {
  "name": "坐姿直杆弯举",
  "primaryMuscle": "二头肌",
  "secondaryMuscles": [],
  "equipment": "直杆"
 },
 {
  "name": "绳索弯举",
  "primaryMuscle": "二头肌",
  "secondaryMuscles": [],
  "equipment": "绳索"
 },
 {
  "name": "绳索锤式弯举",
  "primaryMuscle": "二头肌",
  "secondaryMuscles": [],
  "equipment": "绳索"
 },
 {
  "name": "绳索颈后臂屈伸",
  "primaryMuscle": "三头肌",
  "secondaryMuscles": [],
  "equipment": "绳索"
 },
 {
  "name": "直杆下压",
  "primaryMuscle": "三头肌",
  "secondaryMuscles": [],
  "equipment": "直杆"
 },
 {
  "name": "掌心朝上腕弯举",
  "primaryMuscle": "小臂",
  "secondaryMuscles": [],
  "equipment": null
 },
 {
  "name": "掌心朝下腕弯举",
  "primaryMuscle": "小臂",
  "secondaryMuscles": [],
  "equipment": null
 },
 {
  "name": "坐姿器械卷腹",
  "primaryMuscle": "腹肌",
  "secondaryMuscles": [],
  "equipment": "器械"
 }
];

export const SEED_RECIPES: SeedRecipe[] = [
 {
  "name": "午餐A：紫薯版本",
  "suggestedMealType": "午餐",
  "notes": "鸡蛋 2个（约100g，可食部）",
  "items": [
   {
    "name": "鸡蛋（全蛋）",
    "grams": 100
   },
   {
    "name": "鸡腿肉",
    "grams": 200
   },
   {
    "name": "西兰花",
    "grams": 250
   },
   {
    "name": "紫薯",
    "grams": 570
   }
  ]
 },
 {
  "name": "晚餐A：紫薯版本",
  "suggestedMealType": "晚餐",
  "notes": "鸡蛋 2个（约100g，可食部）",
  "items": [
   {
    "name": "鸡胸肉",
    "grams": 250
   },
   {
    "name": "青椒",
    "grams": 200
   },
   {
    "name": "鸡蛋（全蛋）",
    "grams": 100
   },
   {
    "name": "紫薯",
    "grams": 550
   }
  ]
 },
 {
  "name": "午餐B：紫米版本",
  "suggestedMealType": "午餐",
  "notes": "紫米为干重；鸡蛋 2个（约100g，可食部）；食用油按花生油 10g，油品种可改",
  "items": [
   {
    "name": "鸡蛋（全蛋）",
    "grams": 100
   },
   {
    "name": "鸡腿肉",
    "grams": 200
   },
   {
    "name": "西兰花",
    "grams": 250
   },
   {
    "name": "紫米",
    "grams": 140
   },
   {
    "name": "花生油",
    "grams": 10
   }
  ]
 },
 {
  "name": "晚餐B：紫米版本",
  "suggestedMealType": "晚餐",
  "notes": "紫米为干重；鸡蛋 2个（约100g，可食部）；食用油按花生油 10g，油品种可改",
  "items": [
   {
    "name": "鸡胸肉",
    "grams": 250
   },
   {
    "name": "青椒",
    "grams": 200
   },
   {
    "name": "鸡蛋（全蛋）",
    "grams": 100
   },
   {
    "name": "紫米",
    "grams": 140
   },
   {
    "name": "花生油",
    "grams": 10
   }
  ]
 }
];

export const SEED_HISTORY: SeedHistorySession[] = [
 {
  "month": 11,
  "day": 26,
  "exercises": [
   {
    "name": "器械肩推",
    "sets": [
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      25,
      10
     ],
     [
      25,
      10
     ]
    ]
   },
   {
    "name": "哑铃侧平举",
    "sets": [
     [
      6,
      12
     ],
     [
      6,
      12
     ],
     [
      6,
      12
     ],
     [
      4,
      12
     ],
     [
      4,
      12
     ]
    ]
   }
  ]
 },
 {
  "month": 11,
  "day": 28,
  "exercises": [
   {
    "name": "上斜卧推",
    "sets": [
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ]
    ]
   },
   {
    "name": "下斜卧推",
    "sets": [
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ]
    ]
   },
   {
    "name": "飞鸟机夹胸",
    "sets": [
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ]
    ]
   },
   {
    "name": "坐姿直杆弯举",
    "sets": [
     [
      20,
      12
     ],
     [
      20,
      12
     ],
     [
      20,
      12
     ]
    ]
   },
   {
    "name": "绳索锤式弯举",
    "sets": [
     [
      10,
      12
     ]
    ]
   }
  ]
 },
 {
  "month": 11,
  "day": 29,
  "exercises": [
   {
    "name": "高位下拉",
    "sets": [
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      7
     ],
     [
      60,
      7
     ]
    ]
   },
   {
    "name": "坐姿绳索划船",
    "sets": [
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ]
    ]
   },
   {
    "name": "绳索颈后臂屈伸",
    "sets": [
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ]
    ]
   },
   {
    "name": "直杆下压",
    "sets": [
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ]
    ]
   },
   {
    "name": "反向蝴蝶机",
    "sets": [
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ]
    ]
   },
   {
    "name": "坐姿器械卷腹",
    "sets": [
     [
      15,
      15
     ],
     [
      15,
      15
     ],
     [
      15,
      15
     ],
     [
      15,
      15
     ]
    ]
   }
  ]
 },
 {
  "month": 11,
  "day": 30,
  "exercises": [
   {
    "name": "器械肩推",
    "sets": [
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      25,
      10
     ],
     [
      25,
      10
     ]
    ]
   },
   {
    "name": "反向蝴蝶机",
    "sets": [
     [
      15,
      14
     ],
     [
      15,
      14
     ],
     [
      15,
      14
     ],
     [
      15,
      14
     ]
    ]
   },
   {
    "name": "哑铃侧平举",
    "sets": [
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ]
    ]
   },
   {
    "name": "前平举",
    "sets": [
     [
      10,
      12
     ],
     [
      10,
      12
     ],
     [
      10,
      12
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 1,
  "exercises": [
   {
    "name": "上斜卧推",
    "sets": [
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ]
    ]
   },
   {
    "name": "飞鸟机夹胸",
    "sets": [
     [
      30,
      12
     ],
     [
      30,
      12
     ],
     [
      30,
      12
     ],
     [
      30,
      12
     ],
     [
      30,
      12
     ]
    ]
   },
   {
    "name": "器械坐姿推胸",
    "sets": [
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ]
    ]
   },
   {
    "name": "坐姿直杆弯举",
    "sets": [
     [
      25,
      10
     ],
     [
      25,
      10
     ],
     [
      25,
      8
     ],
     [
      25,
      8
     ]
    ]
   },
   {
    "name": "绳索弯举",
    "sets": [
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ],
     [
      15,
      12
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 2,
  "exercises": [
   {
    "name": "高位下拉",
    "sets": [
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      10
     ]
    ]
   },
   {
    "name": "坐姿绳索划船",
    "sets": [
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ]
    ]
   },
   {
    "name": "绳索颈后臂屈伸",
    "sets": [
     [
      20,
      12
     ],
     [
      20,
      12
     ],
     [
      20,
      12
     ],
     [
      20,
      12
     ],
     [
      20,
      12
     ]
    ]
   },
   {
    "name": "直臂下压",
    "sets": [
     [
      20,
      12
     ],
     [
      20,
      12
     ],
     [
      20,
      12
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 5,
  "exercises": [
   {
    "name": "器械肩推",
    "sets": [
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ]
    ]
   },
   {
    "name": "哑铃侧平举",
    "sets": [
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ]
    ]
   },
   {
    "name": "反向蝴蝶机",
    "sets": [
     [
      20,
      10
     ],
     [
      20,
      10
     ],
     [
      20,
      10
     ],
     [
      20,
      10
     ]
    ]
   },
   {
    "name": "坐姿器械卷腹",
    "sets": [
     [
      20,
      14
     ],
     [
      20,
      14
     ],
     [
      20,
      14
     ],
     [
      20,
      14
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 8,
  "exercises": [
   {
    "name": "上斜卧推",
    "sets": [
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ]
    ]
   },
   {
    "name": "飞鸟机夹胸",
    "sets": [
     [
      40,
      12
     ],
     [
      40,
      12
     ],
     [
      40,
      12
     ],
     [
      40,
      12
     ]
    ]
   },
   {
    "name": "器械坐姿推胸",
    "sets": [
     [
      55,
      9
     ],
     [
      55,
      9
     ],
     [
      55,
      9
     ],
     [
      55,
      9
     ],
     [
      55,
      9
     ]
    ]
   },
   {
    "name": "坐姿直杆弯举",
    "sets": [
     [
      30,
      8
     ],
     [
      30,
      8
     ],
     [
      30,
      5
     ],
     [
      30,
      5
     ]
    ]
   },
   {
    "name": "绳索锤式弯举",
    "sets": [
     [
      20,
      8
     ],
     [
      20,
      8
     ],
     [
      20,
      8
     ],
     [
      20,
      8
     ]
    ]
   },
   {
    "name": "反向蝴蝶机",
    "sets": [
     [
      25,
      10
     ],
     [
      25,
      10
     ],
     [
      25,
      10
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 9,
  "exercises": [
   {
    "name": "高位下拉",
    "sets": [
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ]
    ]
   },
   {
    "name": "坐姿绳索划船",
    "sets": [
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ]
    ]
   },
   {
    "name": "绳索颈后臂屈伸",
    "sets": [
     [
      25,
      10
     ],
     [
      25,
      10
     ],
     [
      25,
      10
     ],
     [
      25,
      10
     ]
    ]
   },
   {
    "name": "直杆下压",
    "sets": [
     [
      20,
      10
     ],
     [
      20,
      10
     ],
     [
      20,
      10
     ],
     [
      20,
      10
     ]
    ]
   },
   {
    "name": "坐姿器械卷腹",
    "sets": [
     [
      25,
      9
     ],
     [
      25,
      9
     ],
     [
      25,
      9
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 10,
  "exercises": [
   {
    "name": "器械肩推",
    "sets": [
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      10
     ],
     [
      35,
      8
     ],
     [
      35,
      8
     ]
    ]
   },
   {
    "name": "反向蝴蝶机",
    "sets": [
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      12
     ]
    ]
   },
   {
    "name": "哑铃侧平举",
    "sets": [
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ],
     [
      4,
      14
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 12,
  "exercises": [
   {
    "name": "上斜卧推",
    "sets": [
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ]
    ]
   },
   {
    "name": "飞鸟机夹胸",
    "sets": [
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      9
     ]
    ]
   },
   {
    "name": "器械下胸推",
    "sets": [
     [
      60,
      10
     ],
     [
      60,
      10
     ],
     [
      60,
      9
     ],
     [
      60,
      9
     ],
     [
      60,
      9
     ]
    ]
   },
   {
    "name": "坐姿直杆弯举",
    "sets": [
     [
      30,
      8
     ],
     [
      30,
      8
     ],
     [
      30,
      7
     ],
     [
      30,
      7
     ]
    ]
   },
   {
    "name": "绳索锤式弯举",
    "sets": [
     [
      25,
      8
     ],
     [
      25,
      8
     ],
     [
      25,
      8
     ],
     [
      25,
      10
     ]
    ]
   },
   {
    "name": "坐姿器械卷腹",
    "sets": [
     [
      20,
      14
     ],
     [
      20,
      14
     ],
     [
      20,
      14
     ],
     [
      20,
      14
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 13,
  "exercises": [
   {
    "name": "高位下拉",
    "sets": [
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      65,
      10
     ],
     [
      70,
      10
     ],
     [
      70,
      10
     ]
    ]
   },
   {
    "name": "坐姿绳索划船",
    "sets": [
     [
      55,
      10
     ],
     [
      55,
      10
     ],
     [
      55,
      10
     ],
     [
      55,
      10
     ],
     [
      55,
      10
     ],
     [
      55,
      10
     ],
     [
      55,
      10
     ]
    ]
   },
   {
    "name": "绳索颈后臂屈伸",
    "sets": [
     [
      30,
      9
     ],
     [
      30,
      9
     ],
     [
      30,
      10
     ],
     [
      30,
      9
     ]
    ]
   },
   {
    "name": "直杆下压",
    "sets": [
     [
      25,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ],
     [
      30,
      10
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 14,
  "exercises": [
   {
    "name": "器械肩推",
    "sets": [
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      10
     ],
     [
      40,
      8
     ],
     [
      40,
      8
     ],
     [
      40,
      7
     ]
    ]
   },
   {
    "name": "哑铃侧平举",
    "sets": [
     [
      6,
      12
     ],
     [
      6,
      12
     ],
     [
      6,
      12
     ],
     [
      6,
      12
     ],
     [
      6,
      12
     ],
     [
      6,
      12
     ]
    ]
   },
   {
    "name": "反向蝴蝶机",
    "sets": [
     [
      25,
      12
     ],
     [
      25,
      12
     ],
     [
      25,
      11
     ],
     [
      25,
      10
     ],
     [
      25,
      11
     ]
    ]
   },
   {
    "name": "坐姿器械卷腹",
    "sets": [
     [
      20,
      14
     ],
     [
      20,
      14
     ],
     [
      20,
      14
     ],
     [
      20,
      14
     ]
    ]
   }
  ]
 },
 {
  "month": 12,
  "day": 16,
  "exercises": [
   {
    "name": "上斜卧推",
    "sets": [
     [
      42.5,
      10
     ],
     [
      45,
      10
     ],
     [
      45,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ]
    ]
   },
   {
    "name": "飞鸟机夹胸",
    "sets": [
     [
      45,
      12
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ],
     [
      50,
      10
     ]
    ]
   },
   {
    "name": "器械下胸推",
    "sets": [
     [
      65,
      10
     ],
     [
      70,
      10
     ],
     [
      70,
      9
     ],
     [
      70,
      8
     ],
     [
      70,
      6
     ]
    ]
   },
   {
    "name": "坐姿直杆弯举",
    "sets": [
     [
      30,
      10
     ],
     [
      35,
      8
     ],
     [
      35,
      7
     ],
     [
      35,
      5
     ]
    ]
   },
   {
    "name": "绳索锤式弯举",
    "sets": [
     [
      30,
      8
     ],
     [
      30,
      8
     ],
     [
      30,
      8
     ],
     [
      30,
      8
     ]
    ]
   },
   {
    "name": "坐姿器械卷腹",
    "sets": [
     [
      22.5,
      14
     ],
     [
      22.5,
      14
     ],
     [
      22.5,
      12
     ],
     [
      22.5,
      10
     ],
     [
      22.5,
      10
     ]
    ]
   }
  ]
 }
];
