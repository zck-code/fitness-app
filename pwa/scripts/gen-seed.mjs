// 种子生成脚本：把原生项目的种子数据转换成 Web 端 src/seed.ts。
// 数据来源（权威文本，逐组不得增删改）：
// - 食物：../FitnessApp/Resources/foods_seed.json（179 条，英文键）
// - 动作/食谱/历史：../FitnessCore/Sources/FitnessCore/SeedData.swift
//   （PresetExercise 20 / PresetRecipe 4 / presetHistorySessions 14，提交 cef0ef0 的映射与折算口径）
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const foodsPath = fileURLToPath(new URL('../../FitnessApp/Resources/foods_seed.json', import.meta.url));
const outPath = fileURLToPath(new URL('../src/seed.ts', import.meta.url));

const rawFoods = JSON.parse(readFileSync(foodsPath, 'utf8'));
const SEED_FOODS = rawFoods.map((f) => ({
  seedID: f.seedID,
  name: f.name,
  category: f.category,
  caloriesPer100g: Number(f.caloriesPer100g),
  proteinPer100g: Number(f.proteinPer100g),
  fatPer100g: Number(f.fatPer100g),
  carbsPer100g: Number(f.carbsPer100g),
  measureState: f.measureState,
  credibility: f.credibility,
  sourceNote: f.sourceNote,
  referenceSource: f.referenceSource,
  sourceURL: f.sourceURL ? f.sourceURL : null,
  macroStatus: f.macroStatus,
  macroNote: f.macroNote,
}));

// 肌群原始值即中文（与原生 MuscleGroup 一致）
const ex = (name, primaryMuscle, equipment = null) => ({
  name,
  primaryMuscle,
  secondaryMuscles: [],
  equipment,
});

const SEED_EXERCISES = [
  ex('器械肩推', '三角肌', '器械'),
  ex('哑铃侧平举', '三角肌', '哑铃'),
  ex('反向蝴蝶机', '三角肌', '蝴蝶机'),
  ex('前平举', '三角肌'),
  ex('上斜卧推', '胸肌'),
  ex('器械坐姿推胸', '胸肌', '器械'),
  ex('飞鸟机夹胸', '胸肌', '飞鸟机'),
  ex('下斜卧推', '胸肌'),
  ex('器械下胸推', '胸肌', '器械'),
  ex('高位下拉', '背部'),
  ex('坐姿绳索划船', '背部', '绳索'),
  ex('直臂下压', '背部', '绳索'),
  ex('坐姿直杆弯举', '二头肌', '直杆'),
  ex('绳索弯举', '二头肌', '绳索'),
  ex('绳索锤式弯举', '二头肌', '绳索'),
  ex('绳索颈后臂屈伸', '三头肌', '绳索'),
  ex('直杆下压', '三头肌', '直杆'),
  ex('掌心朝上腕弯举', '小臂'),
  ex('掌心朝下腕弯举', '小臂'),
  ex('坐姿器械卷腹', '腹肌', '器械'),
];

const item = (name, grams) => ({ name, grams });
const SEED_RECIPES = [
  {
    name: '午餐A：紫薯版本',
    suggestedMealType: '午餐',
    notes: '鸡蛋 2个（约100g，可食部）',
    items: [item('鸡蛋（全蛋）', 100), item('鸡腿肉', 200), item('西兰花', 250), item('紫薯', 570)],
  },
  {
    name: '晚餐A：紫薯版本',
    suggestedMealType: '晚餐',
    notes: '鸡蛋 2个（约100g，可食部）',
    items: [item('鸡胸肉', 250), item('青椒', 200), item('鸡蛋（全蛋）', 100), item('紫薯', 550)],
  },
  {
    name: '午餐B：紫米版本',
    suggestedMealType: '午餐',
    notes: '紫米为干重；鸡蛋 2个（约100g，可食部）；食用油按花生油 10g，油品种可改',
    items: [item('鸡蛋（全蛋）', 100), item('鸡腿肉', 200), item('西兰花', 250), item('紫米', 140), item('花生油', 10)],
  },
  {
    name: '晚餐B：紫米版本',
    suggestedMealType: '晚餐',
    notes: '紫米为干重；鸡蛋 2个（约100g，可食部）；食用油按花生油 10g，油品种可改',
    items: [item('鸡胸肉', 250), item('青椒', 200), item('鸡蛋（全蛋）', 100), item('紫米', 140), item('花生油', 10)],
  },
];

// R(重量kg, 次数, 组数) 生成重复组；E(名称, 组或组列表...) 展平为 [kg, reps][]
const R = (w, r, n) => Array.from({ length: n }, () => [w, r]);
const E = (name, ...groups) => ({
  name,
  sets: groups.flatMap((g) => (Array.isArray(g[0]) ? g : [g])),
});
const H = (month, day, ...exercises) => ({ month, day, exercises });

const SEED_HISTORY = [
  H(11, 26,
    E('器械肩推', R(30, 10, 3), R(25, 10, 2)),
    E('哑铃侧平举', R(6, 12, 3), R(4, 12, 2)),
  ),
  H(11, 28,
    E('上斜卧推', R(25, 12, 7)),
    E('下斜卧推', R(40, 10, 5)),
    E('飞鸟机夹胸', R(25, 12, 3)),
    E('坐姿直杆弯举', R(20, 12, 3)),
    E('绳索锤式弯举', [10, 12]),
  ),
  H(11, 29,
    E('高位下拉', R(60, 10, 4), R(60, 7, 2)),
    E('坐姿绳索划船', R(40, 10, 6)),
    E('绳索颈后臂屈伸', R(15, 12, 4)),
    E('直杆下压', R(15, 12, 4)),
    E('反向蝴蝶机', R(15, 12, 4)),
    E('坐姿器械卷腹', R(15, 15, 4)),
  ),
  H(11, 30,
    E('器械肩推', R(30, 10, 4), R(25, 10, 2)),
    E('反向蝴蝶机', R(15, 14, 4)),
    E('哑铃侧平举', R(4, 14, 6)),
    E('前平举', R(10, 12, 3)),
  ),
  H(12, 1,
    E('上斜卧推', R(30, 10, 7)),
    E('飞鸟机夹胸', R(30, 12, 5)),
    E('器械坐姿推胸', R(45, 10, 5)),
    E('坐姿直杆弯举', [25, 10], [25, 10], [25, 8], [25, 8]),
    E('绳索弯举', R(15, 12, 4)),
  ),
  H(12, 2,
    E('高位下拉', R(60, 10, 7)),
    E('坐姿绳索划船', R(45, 10, 7)),
    E('绳索颈后臂屈伸', R(20, 12, 5)),
    E('直臂下压', R(20, 12, 3)),
  ),
  H(12, 5,
    E('器械肩推', R(30, 10, 6)),
    E('哑铃侧平举', R(4, 14, 6)),
    E('反向蝴蝶机', R(20, 10, 4)),
    E('坐姿器械卷腹', R(20, 14, 4)),
  ),
  H(12, 8,
    E('上斜卧推', R(35, 10, 7)),
    E('飞鸟机夹胸', R(40, 12, 4)),
    E('器械坐姿推胸', R(55, 9, 5)),
    E('坐姿直杆弯举', [30, 8], [30, 8], [30, 5], [30, 5]),
    E('绳索锤式弯举', R(20, 8, 4)),
    E('反向蝴蝶机', R(25, 10, 3)),
  ),
  H(12, 9,
    E('高位下拉', R(65, 10, 7)),
    E('坐姿绳索划船', R(50, 10, 7)),
    E('绳索颈后臂屈伸', R(25, 10, 4)),
    E('直杆下压', R(20, 10, 4)),
    E('坐姿器械卷腹', R(25, 9, 3)),
  ),
  H(12, 10,
    E('器械肩推', R(35, 10, 4), R(35, 8, 2)),
    E('反向蝴蝶机', R(25, 12, 4)),
    E('哑铃侧平举', R(4, 14, 7)),
  ),
  H(12, 12,
    E('上斜卧推', R(40, 10, 6)),
    E('飞鸟机夹胸', R(45, 10, 3), [45, 9]),
    E('器械下胸推', [60, 10], [60, 10], [60, 9], [60, 9], [60, 9]),
    E('坐姿直杆弯举', [30, 8], [30, 8], [30, 7], [30, 7]),
    E('绳索锤式弯举', R(25, 8, 3), [25, 10]),
    E('坐姿器械卷腹', R(20, 14, 4)),
  ),
  H(12, 13,
    E('高位下拉', R(65, 10, 5), R(70, 10, 2)),
    E('坐姿绳索划船', R(55, 10, 7)),
    E('绳索颈后臂屈伸', [30, 9], [30, 9], [30, 10], [30, 9]),
    E('直杆下压', [25, 10], [30, 10], [30, 10], [30, 10]),
  ),
  H(12, 14,
    E('器械肩推', R(40, 10, 3), [40, 8], [40, 8], [40, 7]),
    E('哑铃侧平举', R(6, 12, 6)),
    E('反向蝴蝶机', [25, 12], [25, 12], [25, 11], [25, 10], [25, 11]),
    E('坐姿器械卷腹', R(20, 14, 4)),
  ),
  H(12, 16,
    E('上斜卧推', [42.5, 10], R(45, 10, 2), R(50, 10, 4)),
    E('飞鸟机夹胸', [45, 12], R(50, 10, 3)),
    E('器械下胸推', [65, 10], [70, 10], [70, 9], [70, 8], [70, 6]),
    E('坐姿直杆弯举', [30, 10], [35, 8], [35, 7], [35, 5]),
    E('绳索锤式弯举', R(30, 8, 4)),
    E('坐姿器械卷腹', [22.5, 14], [22.5, 14], [22.5, 12], [22.5, 10], [22.5, 10]),
  ),
];

const header = `// 自动生成于 scripts/gen-seed.mjs，请勿直接编辑——改数据请改脚本后重新生成。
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

`;

const body =
  `export const SEED_FOODS: FoodSeed[] = ${JSON.stringify(SEED_FOODS, null, 1)};\n\n` +
  `export const SEED_EXERCISES: SeedExercise[] = ${JSON.stringify(SEED_EXERCISES, null, 1)};\n\n` +
  `export const SEED_RECIPES: SeedRecipe[] = ${JSON.stringify(SEED_RECIPES, null, 1)};\n\n` +
  `export const SEED_HISTORY: SeedHistorySession[] = ${JSON.stringify(SEED_HISTORY, null, 1)};\n`;

writeFileSync(outPath, header + body);
console.log(`foods=${SEED_FOODS.length} exercises=${SEED_EXERCISES.length} recipes=${SEED_RECIPES.length} history=${SEED_HISTORY.length}`);
