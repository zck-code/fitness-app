import { describe, expect, it } from 'vitest';
import { buildHistoryPoints, rangeStart } from './history';
import type { WorkoutExerciseEntry, WorkoutSession, WorkoutSet } from './model';

const NOW = new Date(2026, 11, 17).getTime();
const day = (m: number, d: number) => new Date(2026, m - 1, d).getTime();

function sess(id: string, date: number, opts: { finished?: boolean } = {}): WorkoutSession {
  const finished = opts.finished !== false;
  return {
    id, date, title: `${id}`, sourcePlanNameSnapshot: null, sourcePlanDayNameSnapshot: null,
    startedAt: date, endedAt: finished ? date + 3600_000 : null,
    durationSeconds: finished ? 3600 : null, notes: null,
  };
}
function entry(id: string, sessionId: string, exerciseID: string | null, name: string): WorkoutExerciseEntry {
  return {
    id, exerciseID, exerciseNameSnapshot: name, primaryMuscleSnapshot: '胸肌', sortOrder: 0,
    targetRestSeconds: null, startedAt: null, isCompleted: false, completedAt: null,
    restSecondsAfter: null, sessionId,
  };
}
function set(id: string, entryId: string, setIndex: number, weightKg: number, reps: number): WorkoutSet {
  return {
    id, setIndex, weightKg, reps, notes: null, recordedAt: null,
    restSecondsBefore: null, entryId,
  };
}

describe('buildHistoryPoints', () => {
  const sessions = [
    sess('old', new Date(2025, 0, 1).getTime()),
    sess('s1', day(11, 1)),
    sess('s2', day(12, 16)),
    sess('open', day(12, 17), { finished: false }),
  ];
  const entries = [
    entry('e-old', 'old', 'ex1', '上斜卧推'),
    entry('e1', 's1', 'ex1', '上斜卧推'),
    // 第二场 exerciseID 对不上、靠名称快照回退匹配（与原生同口径）
    entry('e2', 's2', 'other-id', '上斜卧推'),
    entry('e3', 'open', 'ex1', '上斜卧推'),
    entry('e4', 's1', 'ex2', '飞鸟机夹胸'),
  ];
  const sets = [
    set('k-old', 'e-old', 0, 30, 10),
    set('k1', 'e1', 0, 40, 10),
    set('k2a', 'e2', 0, 50, 10),
    set('k2b', 'e2', 1, 50, 8),
    set('k2c', 'e2', 2, 0, 0), // 未填组应被忽略
    set('k3', 'e3', 0, 99, 10),
    set('k4', 'e4', 0, 20, 12),
  ];

  it('近半年只含最近两场，最大重量序列与名称回退正确', () => {
    const pts = buildHistoryPoints(sessions, entries, sets, 'ex1', '上斜卧推', rangeStart('6m', NOW));
    expect(pts.map((p) => p.sessionId)).toEqual(['s1', 's2']);
    expect(pts.map((p) => p.maxWeightKg)).toEqual([40, 50]);
    expect(pts[1].repsAtMaxWeight).toBe(10);
    expect(pts[1].maxReps).toBe(10);
    expect(pts[1].setCount).toBe(2);
  });

  it('全部范围包含更早场次且按日期升序，未完成训练被排除', () => {
    const pts = buildHistoryPoints(sessions, entries, sets, 'ex1', '上斜卧推', rangeStart('all', NOW));
    expect(pts.map((p) => p.sessionId)).toEqual(['old', 's1', 's2']);
    expect(pts.map((p) => p.dateMs)).toEqual([...pts.map((p) => p.dateMs)].sort((a, b) => a - b));
  });
});
