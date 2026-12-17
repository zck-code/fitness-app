// 计算层：口径与原生 NutritionMath.swift 一致。
// 热量与三大营养素按原值独立累计，不用 4/4/9 覆盖推算；不一致只提示不改数值。

export interface Nutrition {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export const ZERO_NUTRITION: Nutrition = { calories: 0, protein: 0, fat: 0, carbs: 0 };

export function nutritionTotals(per100: Nutrition, grams: number): Nutrition {
  const f = grams / 100;
  return {
    calories: per100.calories * f,
    protein: per100.protein * f,
    fat: per100.fat * f,
    carbs: per100.carbs * f,
  };
}

export function addNutrition(a: Nutrition, b: Nutrition): Nutrition {
  return {
    calories: a.calories + b.calories,
    protein: a.protein + b.protein,
    fat: a.fat + b.fat,
    carbs: a.carbs + b.carbs,
  };
}

export function theoreticalCalories(protein: number, carbs: number, fat: number): number {
  return protein * 4 + carbs * 4 + fat * 9;
}

/** 目标热量与宏量按 4/4/9 推算的理论热量相对差 >15% 时为不一致（目标热量 ≤0 或宏量全 0 时不判定）。 */
export function isInconsistent(target: Nutrition): boolean {
  if (target.calories <= 0) return false;
  if (target.protein <= 0 && target.carbs <= 0 && target.fat <= 0) return false;
  const theo = theoreticalCalories(target.protein, target.carbs, target.fat);
  return Math.abs(theo - target.calories) / target.calories > 0.15;
}

/** 自动目标：蛋白质 体重×2g、碳水 ×3.5g、脂肪 ×0.8g。 */
export function autoTargets(weightKg: number): { protein: number; carbs: number; fat: number } {
  return { protein: weightKg * 2, carbs: weightKg * 3.5, fat: weightKg * 0.8 };
}

/**
 * 两点时间差（秒）。from 为空或差值 ≤0 为 null。
 * 不含 6 小时上限——上限口径由调用处按原生逻辑判断（隔天续练不计）。
 */
export function restSeconds(fromMs: number | null, toMs: number): number | null {
  if (fromMs === null || toMs <= fromMs) return null;
  return Math.floor((toMs - fromMs) / 1000);
}

/** 训练默认标题：M月d日{部位}当日训练。 */
export function defaultTitle(bodyPart: string, date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日${bodyPart}当日训练`;
}

/** 数值格式化：整数去小数、去尾零（与原生 fmt 一致）。 */
export function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const r = Math.round(n * 100) / 100;
  return String(r);
}

/** 秒数 → 时钟文本：<1 小时 mm:ss，否则 h:mm:ss。 */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
