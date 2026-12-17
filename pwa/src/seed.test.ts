import { describe, it, expect } from 'vitest';
import { SEED_FOODS, SEED_EXERCISES, SEED_RECIPES, SEED_HISTORY } from './seed';

describe('种子数据与原生一致', () => {
  it('条数：食物179 动作20 食谱4 历史14', () => {
    expect(SEED_FOODS.length).toBe(179);
    expect(SEED_EXERCISES.length).toBe(20);
    expect(SEED_RECIPES.length).toBe(4);
    expect(SEED_HISTORY.length).toBe(14);
  });

  it('关键食物营养值', () => {
    const oil = SEED_FOODS.find((f) => f.name === '花生油');
    expect(oil?.fatPer100g).toBe(99.8);
    const chicken = SEED_FOODS.find((f) => f.name === '鸡胸肉');
    expect(chicken?.proteinPer100g).toBe(24.6);
    expect(chicken?.caloriesPer100g).toBe(118);
  });

  it('历史首场 11.26 器械肩推逐组', () => {
    const first = SEED_HISTORY[0];
    expect(first.month).toBe(11);
    expect(first.day).toBe(26);
    const ex = first.exercises.find((e) => e.name === '器械肩推');
    expect(ex?.sets).toEqual([[30, 10], [30, 10], [30, 10], [25, 10], [25, 10]]);
  });

  it('历史末场 12.16 上斜卧推重量序列', () => {
    const last = SEED_HISTORY[SEED_HISTORY.length - 1];
    expect(last.month).toBe(12);
    expect(last.day).toBe(16);
    const ex = last.exercises.find((e) => e.name === '上斜卧推');
    expect(ex?.sets.map((s) => s[0])).toEqual([42.5, 45, 45, 50, 50, 50, 50]);
  });
});
