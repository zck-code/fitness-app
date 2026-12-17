import type { UserSettings } from '../model';
import { autoTargets } from '../calc';

/** 与原生 ResolvedTargets 一致：auto 宏量按最新体重算（无体重为 null），manual 用手动值。 */
export interface ResolvedTargetValues {
  calories: number;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}

export function resolveTargets(settings: UserSettings, latestWeightKg: number | null): ResolvedTargetValues {
  if (settings.targetModeRaw === 'manual') {
    return {
      calories: settings.manualCalorieKcal ?? settings.calorieTargetKcal,
      protein: settings.manualProteinG,
      carbs: settings.manualCarbsG,
      fat: settings.manualFatG,
    };
  }
  if (latestWeightKg === null) {
    return { calories: settings.calorieTargetKcal, protein: null, carbs: null, fat: null };
  }
  const a = autoTargets(latestWeightKg);
  return { calories: settings.calorieTargetKcal, protein: a.protein, carbs: a.carbs, fat: a.fat };
}

export const WEEKDAY_CN = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

export function fmtDateCN(ms: number): string {
  const d = new Date(ms);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
