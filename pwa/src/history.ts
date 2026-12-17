import type { WorkoutExerciseEntry, WorkoutSession, WorkoutSet } from './model';

export type HistoryRange = '1m' | '3m' | '6m' | 'all';

export interface HistoryPoint {
  sessionId: string;
  dateMs: number;
  sessionTitle: string;
  maxWeightKg: number;
  /** 最大重量那一组（或几组取最高）的次数 */
  repsAtMaxWeight: number;
  /** 当次单组最高次数 */
  maxReps: number;
  sets: { weightKg: number; reps: number }[];
  setCount: number;
}

/** 范围起点 ms：按日历月回推；'all' 返回 0。 */
export function rangeStart(range: HistoryRange, nowMs: number): number {
  if (range === 'all') return 0;
  const months = range === '1m' ? 1 : range === '3m' ? 3 : 6;
  const d = new Date(nowMs);
  d.setMonth(d.getMonth() - months);
  return d.getTime();
}

/**
 * 单动作进步点（与原生 exerciseHistory 同口径）：
 * 只取已完成训练；条目按 exerciseID 匹配、匹配不上再按动作名快照回退；
 * 同场多个同名条目合并；只计已填组（重量或次数非 0）；无有效组的场次跳过；
 * 结果按训练日期升序。
 */
export function buildHistoryPoints(
  sessions: WorkoutSession[],
  entries: WorkoutExerciseEntry[],
  sets: WorkoutSet[],
  exerciseId: string | null,
  exerciseName: string,
  sinceMs: number,
): HistoryPoint[] {
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  const setsByEntry = new Map<string, WorkoutSet[]>();
  for (const set of sets) {
    const arr = setsByEntry.get(set.entryId);
    if (arr) arr.push(set);
    else setsByEntry.set(set.entryId, [set]);
  }

  // sessionId → 合并后的已填组
  const merged = new Map<string, { weightKg: number; reps: number }[]>();
  const sortedEntries = [...entries].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
  );
  for (const entry of sortedEntries) {
    const session = sessionById.get(entry.sessionId);
    if (!session || session.endedAt == null || session.date < sinceMs) continue;
    const idMatches = exerciseId != null && entry.exerciseID === exerciseId;
    if (!idMatches && entry.exerciseNameSnapshot !== exerciseName) continue;
    const filled = (setsByEntry.get(entry.id) ?? [])
      .sort((a, b) => a.setIndex - b.setIndex)
      .filter((s) => s.weightKg > 0 || s.reps > 0)
      .map((s) => ({ weightKg: s.weightKg, reps: s.reps }));
    if (filled.length === 0) continue;
    const arr = merged.get(entry.sessionId);
    if (arr) arr.push(...filled);
    else merged.set(entry.sessionId, filled);
  }

  const points: HistoryPoint[] = [];
  for (const [sessionId, filled] of merged) {
    const session = sessionById.get(sessionId)!;
    const maxWeightKg = Math.max(...filled.map((s) => s.weightKg));
    const repsAtMaxWeight = Math.max(
      ...filled.filter((s) => s.weightKg === maxWeightKg).map((s) => s.reps),
    );
    const maxReps = Math.max(...filled.map((s) => s.reps));
    points.push({
      sessionId,
      dateMs: session.date,
      sessionTitle: session.title,
      maxWeightKg,
      repsAtMaxWeight,
      maxReps,
      sets: filled,
      setCount: filled.length,
    });
  }
  points.sort((a, b) => a.dateMs - b.dateMs || a.sessionId.localeCompare(b.sessionId));
  return points;
}
