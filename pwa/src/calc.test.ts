import { describe, it, expect } from 'vitest';
import { nutritionTotals, autoTargets, restSeconds, defaultTitle, isInconsistent } from './calc';

describe('calc', () => {
  it('鸡胸肉 250g 折算', () => {
    const t = nutritionTotals({ calories: 118, protein: 24.6, fat: 1.9, carbs: 0 }, 250);
    expect(t.calories).toBeCloseTo(295);
    expect(t.protein).toBeCloseTo(61.5);
  });
  it('花生油 10g 折算脂肪', () => {
    const t = nutritionTotals({ calories: 899, protein: 0, fat: 99.8, carbs: 0 }, 10);
    expect(t.calories).toBeCloseTo(89.9);
    expect(t.fat).toBeCloseTo(9.98);
  });
  it('autoTargets 70kg', () => {
    expect(autoTargets(70)).toEqual({ protein: 140, carbs: 245, fat: 56 });
  });
  it('restSeconds 与 6 小时外口径由调用处过滤', () => {
    expect(restSeconds(1000, 96000)).toBe(95);
    expect(restSeconds(null, 96000)).toBeNull();
    expect(restSeconds(96000, 96000)).toBeNull();
  });
  it('defaultTitle', () => {
    expect(defaultTitle('胸部+二头', new Date(2026, 11, 17, 18))).toBe('12月17日胸部+二头当日训练');
    expect(defaultTitle('肩部', new Date(2026, 11, 17, 18))).toBe('12月17日肩部当日训练');
  });
  it('4/4/9 不一致判定：默认目标相对差约 7.6% 应为一致', () => {
    // 4/4/9 理论 = 140×4+245×4+56×9 = 2044，与 2200 相对差约 7.6% ≤15%
    expect(isInconsistent({ calories: 2200, protein: 140, carbs: 245, fat: 56 })).toBe(false);
  });
  it('4/4/9 不一致判定：相对差 >15% 为不一致', () => {
    // 理论 = 100×4+100×4+20×9 = 980，与 2200 相对差 >50%
    expect(isInconsistent({ calories: 2200, protein: 100, carbs: 100, fat: 20 })).toBe(true);
    // 目标热量为 0 时不判定
    expect(isInconsistent({ calories: 0, protein: 140, carbs: 245, fat: 56 })).toBe(false);
  });
});
