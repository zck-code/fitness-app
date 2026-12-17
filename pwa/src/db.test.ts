import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  __resetForTest, all, byIndex, put, importSeedIfNeeded, currentSettings,
  startBlankSession, addExerciseToSession, logSet, completeExercise,
  addDietItem, dayDietTotals, normalizedDay,
} from './db';
import type { Exercise, Food } from './model';

beforeEach(async () => { await __resetForTest(); });

describe('种子导入', () => {
  it('导入 179 食物与 14 场历史且幂等，设置默认 2200', async () => {
    const r1 = await importSeedIfNeeded();
    expect(r1).toEqual({ foods: 179, historySessions: 14 });
    expect((await all<Food>('foods')).length).toBe(179);
    expect((await all('sessions')).length).toBe(14);
    const r2 = await importSeedIfNeeded();
    expect(r2).toEqual({ foods: 0, historySessions: 0 });
    expect((await all<Food>('foods')).length).toBe(179);
    const s = await currentSettings();
    expect(s.calorieTargetKcal).toBe(2200);
    expect(s.targetModeRaw).toBe('autoByWeight');
  });
});

describe('记组与完成动作', () => {
  it('logSet 计算组间休息，completeExercise 定格不覆盖', async () => {
    await importSeedIfNeeded();
    const ex = (await all<Exercise>('exercises')).find((e) => e.name === '上斜卧推')!;
    const t0 = 1700000000000;
    const session = await startBlankSession('测试训练', t0);
    const entry = await addExerciseToSession(session.id, ex, t0);
    expect(entry.startedAt).toBe(t0);
    await logSet(entry.id, 50, 10, t0 + 60000);
    const second = await logSet(entry.id, 50, 8, t0 + 150000);
    expect(second.restSecondsBefore).toBe(90);
    expect(second.setIndex).toBe(1);
    const done = await completeExercise(entry.id, t0 + 240000);
    expect(done.isCompleted).toBe(true);
    expect(done.completedAt).toBe(t0 + 240000);
    expect(done.restSecondsAfter).toBe(90);
    const again = await completeExercise(entry.id, t0 + 300000);
    expect(again.completedAt).toBe(t0 + 240000);
    expect(again.restSecondsAfter).toBe(90);
  });
});

describe('饮食快照', () => {
  it('addDietItem 保存快照，改食物库不影响历史总计', async () => {
    await importSeedIfNeeded();
    const chicken = (await all<Food>('foods')).find((f) => f.name === '鸡胸肉')!;
    const day = normalizedDay(Date.now());
    await addDietItem({ food: chicken, grams: 250, dateDayMs: day, mealType: '午餐' });
    let totals = await dayDietTotals(day);
    expect(totals.calories).toBeCloseTo(295, 3);
    expect(totals.protein).toBeCloseTo(61.5, 3);
    await put<Food>('foods', { ...chicken, proteinPer100g: 999 });
    totals = await dayDietTotals(day);
    expect(totals.protein).toBeCloseTo(61.5, 3);
    // 最近使用按 createdAt 可查（Task 8 用）
    expect((await byIndex('dietItems', 'recordId', '')).length).toBe(0);
  });
});
