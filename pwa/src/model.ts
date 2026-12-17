// 数据模型：字段与原生 SwiftData 实体同名同义（见 FitnessCore Models.swift / Enums.swift）。
// ID 为 string（UUID），时间为 epoch 毫秒 number | null。
// 关系用外键字段表达（sessionId / entryId / recordId / planId / dayId / recipeId）。

export const MUSCLE_GROUPS = ['三角肌', '胸肌', '背部', '二头肌', '三头肌', '小臂', '腹肌'] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const MEAL_TYPES = ['早餐', '午餐', '晚餐', '加餐'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export interface BodyMetricDef {
  key: string;
  label: string;
  unit: string;
}

export const BODY_METRICS: BodyMetricDef[] = [
  { key: 'weight', label: '体重', unit: 'kg' },
  { key: 'waist', label: '腰围', unit: 'cm' },
  { key: 'chest', label: '胸围', unit: 'cm' },
  { key: 'shoulder', label: '肩围', unit: 'cm' },
  { key: 'leftArm', label: '左臂围', unit: 'cm' },
  { key: 'rightArm', label: '右臂围', unit: 'cm' },
  { key: 'leftThigh', label: '左大腿围', unit: 'cm' },
  { key: 'rightThigh', label: '右大腿围', unit: 'cm' },
  { key: 'calf', label: '小腿围', unit: 'cm' },
  { key: 'bodyFatPercent', label: '体脂率', unit: '%' },
];
export type BodyMetricKey = (typeof BODY_METRICS)[number]['key'];

export type TargetMode = 'autoByWeight' | 'manual';

export interface Exercise {
  id: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string | null;
  exerciseType: string | null;
  notes: string | null;
  isCustom: boolean;
  createdAt: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  goalNote: string | null;
  sortOrder: number;
  createdAt: number;
}

export interface PlanDay {
  id: string;
  name: string;
  sortOrder: number;
  isRestDay: boolean;
  weekday: number | null;
  planId: string;
}

export interface PlanExercise {
  id: string;
  exerciseID: string | null;
  exerciseNameSnapshot: string;
  primaryMuscleSnapshot: string;
  targetSets: number;
  targetRepsMin: number | null;
  targetRepsMax: number | null;
  targetWeightKg: number | null;
  restSeconds: number | null;
  notes: string | null;
  sortOrder: number;
  planDayId: string;
}

export interface WorkoutSession {
  id: string;
  date: number;
  title: string;
  sourcePlanNameSnapshot: string | null;
  sourcePlanDayNameSnapshot: string | null;
  startedAt: number;
  endedAt: number | null;
  durationSeconds: number | null;
  notes: string | null;
}

export interface WorkoutExerciseEntry {
  id: string;
  exerciseID: string | null;
  exerciseNameSnapshot: string;
  primaryMuscleSnapshot: string;
  sortOrder: number;
  targetRestSeconds: number | null;
  startedAt: number | null;
  isCompleted: boolean;
  completedAt: number | null;
  restSecondsAfter: number | null;
  sessionId: string;
}

export interface WorkoutSet {
  id: string;
  setIndex: number;
  weightKg: number;
  reps: number;
  notes: string | null;
  recordedAt: number | null;
  restSecondsBefore: number | null;
  entryId: string;
}

export interface Food {
  id: string;
  seedID: string | null;
  name: string;
  category: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  fiberPer100g: number | null;
  sodiumPer100g: number | null;
  measureState: string;
  credibility: string;
  sourceNote: string;
  referenceSource: string;
  sourceURL: string | null;
  macroStatus: string;
  macroNote: string;
  isCustom: boolean;
  isFavorite: boolean;
  createdAt: number;
}

export interface DietRecord {
  id: string;
  date: number;
  mealTypeRaw: string;
}

export interface DietItem {
  id: string;
  foodID: string | null;
  foodSeedID: string | null;
  foodNameSnapshot: string;
  categorySnapshot: string;
  measureStateSnapshot: string;
  caloriesPer100gSnapshot: number;
  proteinPer100gSnapshot: number;
  fatPer100gSnapshot: number;
  carbsPer100gSnapshot: number;
  grams: number;
  sortOrder: number;
  createdAt: number;
  recordId: string;
}

export interface Recipe {
  id: string;
  name: string;
  suggestedMealTypeRaw: string | null;
  notes: string | null;
  createdAt: number;
}

export interface RecipeItem {
  id: string;
  foodID: string | null;
  foodSeedID: string | null;
  foodNameSnapshot: string;
  categorySnapshot: string;
  measureStateSnapshot: string;
  caloriesPer100gSnapshot: number;
  proteinPer100gSnapshot: number;
  fatPer100gSnapshot: number;
  carbsPer100gSnapshot: number;
  grams: number;
  sortOrder: number;
  recipeId: string;
}

export interface BodyMeasurement {
  id: string;
  date: number;
  metricRaw: string;
  value: number;
  notes: string | null;
}

export interface UserSettings {
  id: string;
  heightCm: number | null;
  age: number | null;
  trainingGoal: string;
  calorieTargetKcal: number;
  targetModeRaw: string;
  manualProteinG: number | null;
  manualCarbsG: number | null;
  manualFatG: number | null;
  manualCalorieKcal: number | null;
  seedImportCompletedVersion: number;
  historyImportVersion: number;
}
