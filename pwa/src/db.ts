// IndexedDB 数据层：全部异步操作，不阻塞主线程；数据只存本机浏览器，不上传。
import { SEED_FOODS, SEED_EXERCISES, SEED_RECIPES, SEED_HISTORY } from './seed';
import { nutritionTotals, addNutrition, restSeconds, ZERO_NUTRITION, type Nutrition } from './calc';
import type {
  Exercise, WorkoutPlan, PlanDay, PlanExercise, WorkoutSession, WorkoutExerciseEntry,
  WorkoutSet, Food, DietRecord, DietItem, Recipe, RecipeItem, BodyMeasurement, UserSettings,
} from './model';

export type StoreName =
  | 'foods' | 'exercises' | 'plans' | 'planDays' | 'planExercises' | 'sessions'
  | 'entries' | 'sets' | 'dietRecords' | 'dietItems' | 'recipes' | 'recipeItems'
  | 'measurements' | 'settings';

const DB_NAME = 'fitness-app';
const DB_VERSION = 1;
let dbPromise: Promise<IDBDatabase> | null = null;

export function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        const mk = (name: string, indexes: [string, string][]) => {
          if (!db.objectStoreNames.contains(name)) {
            const store = db.createObjectStore(name, { keyPath: 'id' });
            for (const [idx, field] of indexes) store.createIndex(idx, field, { unique: false });
          }
        };
        mk('foods', [['seedID', 'seedID'], ['name', 'name'], ['category', 'category']]);
        mk('exercises', [['name', 'name']]);
        mk('plans', []);
        mk('planDays', [['planId', 'planId']]);
        mk('planExercises', [['planDayId', 'planDayId']]);
        mk('sessions', [['date', 'date']]);
        mk('entries', [['sessionId', 'sessionId']]);
        mk('sets', [['entryId', 'entryId']]);
        mk('dietRecords', [['date', 'date']]);
        mk('dietItems', [['recordId', 'recordId']]);
        mk('recipes', []);
        mk('recipeItems', [['recipeId', 'recipeId']]);
        mk('measurements', [['metricRaw', 'metricRaw'], ['date', 'date']]);
        mk('settings', []);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDB();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    t.onerror = () => reject(t.error);
  });
}

export function put<T>(store: StoreName, value: T): Promise<string> {
  return tx(store, 'readwrite', (s) => s.put(value as never)) as unknown as Promise<string>;
}
export async function get<T>(store: StoreName, id: string): Promise<T | undefined> {
  return tx<T | undefined>(store, 'readonly', (s) => s.get(id) as IDBRequest<T | undefined>);
}
export function remove(store: StoreName, id: string): Promise<undefined> {
  return tx(store, 'readwrite', (s) => s.delete(id)) as unknown as Promise<undefined>;
}
export async function all<T>(store: StoreName): Promise<T[]> {
  return tx<T[]>(store, 'readonly', (s) => s.getAll() as IDBRequest<T[]>);
}
export async function byIndex<T>(store: StoreName, indexName: string, key: IDBValidKey): Promise<T[]> {
  return tx<T[]>(store, 'readonly', (s) => s.index(indexName).getAll(key) as IDBRequest<T[]>);
}
export async function byIndexRange<T>(store: StoreName, indexName: string, range: IDBKeyRange, limit?: number): Promise<T[]> {
  const db = await openDB();
  return new Promise<T[]>((resolve, reject) => {
    const out: T[] = [];
    const req = db.transaction(store, 'readonly').objectStore(store).index(indexName).openCursor(range);
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) return resolve(out);
      out.push(cursor.value as T);
      if (limit !== undefined && out.length >= limit) return resolve(out);
      cursor.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

export function uid(): string {
  return crypto.randomUUID();
}

/** 自然日 0 点 ms（本地时区） */
export function normalizedDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const SETTINGS_ID = 'user-settings';

export async function currentSettings(): Promise<UserSettings> {
  const existing = await get<UserSettings>('settings', SETTINGS_ID);
  if (existing) return existing;
  const created: UserSettings = {
    id: SETTINGS_ID, heightCm: null, age: null, trainingGoal: '',
    calorieTargetKcal: 2200, targetModeRaw: 'autoByWeight',
    manualProteinG: null, manualCarbsG: null, manualFatG: null, manualCalorieKcal: null,
    seedImportCompletedVersion: 0, historyImportVersion: 0,
  };
  await put('settings', created);
  return created;
}

export async function importSeedIfNeeded(): Promise<{ foods: number; historySessions: number }> {
  const settings = await currentSettings();
  let foods = 0;
  let historySessions = 0;
  const now = Date.now();

  if (settings.seedImportCompletedVersion < 1) {
    // 食物 179
    const foodByName = new Map<string, Food>();
    for (const f of SEED_FOODS) {
      const food: Food = {
        id: uid(), seedID: f.seedID, name: f.name, category: f.category,
        caloriesPer100g: f.caloriesPer100g, proteinPer100g: f.proteinPer100g,
        fatPer100g: f.fatPer100g, carbsPer100g: f.carbsPer100g,
        fiberPer100g: null, sodiumPer100g: null,
        measureState: f.measureState, credibility: f.credibility,
        sourceNote: f.sourceNote, referenceSource: f.referenceSource, sourceURL: f.sourceURL,
        macroStatus: f.macroStatus, macroNote: f.macroNote,
        isCustom: false, isFavorite: false, createdAt: now,
      };
      await put('foods', food);
      foodByName.set(food.name, food);
      foods++;
    }
    // 动作 20
    const exerciseByName = new Map<string, Exercise>();
    for (const e of SEED_EXERCISES) {
      const ex: Exercise = {
        id: uid(), name: e.name, primaryMuscle: e.primaryMuscle,
        secondaryMuscles: [...e.secondaryMuscles], equipment: e.equipment,
        exerciseType: null, notes: null, isCustom: false, createdAt: now,
      };
      await put('exercises', ex);
      exerciseByName.set(ex.name, ex);
    }
    // 食谱 4（条目以食物名引用并展开为快照）
    for (const r of SEED_RECIPES) {
      const recipe: Recipe = {
        id: uid(), name: r.name, suggestedMealTypeRaw: r.suggestedMealType,
        notes: r.notes, createdAt: now,
      };
      await put('recipes', recipe);
      let order = 0;
      for (const item of r.items) {
        const food = foodByName.get(item.name);
        if (!food) continue;
        const ri: RecipeItem = {
          id: uid(), foodID: food.id, foodSeedID: food.seedID,
          foodNameSnapshot: food.name, categorySnapshot: food.category,
          measureStateSnapshot: food.measureState,
          caloriesPer100gSnapshot: food.caloriesPer100g, proteinPer100gSnapshot: food.proteinPer100g,
          fatPer100gSnapshot: food.fatPer100g, carbsPer100gSnapshot: food.carbsPer100g,
          grams: item.grams, sortOrder: order++, recipeId: recipe.id,
        };
        await put('recipeItems', ri);
      }
    }
    settings.seedImportCompletedVersion = 1;
    await put('settings', settings);
  }

  if (settings.historyImportVersion < 1) {
    const exerciseByName = new Map((await all<Exercise>('exercises')).map((e) => [e.name, e]));
    for (const h of SEED_HISTORY) {
      const dayStart = new Date(2026, h.month - 1, h.day);
      const start = new Date(2026, h.month - 1, h.day, 18, 0, 0, 0).getTime();
      const session: WorkoutSession = {
        id: uid(), date: dayStart.getTime(), title: `${h.month}月${h.day}日训练`,
        sourcePlanNameSnapshot: '历史记录导入', sourcePlanDayNameSnapshot: null,
        startedAt: start, endedAt: null, durationSeconds: null, notes: null,
      };
      await put('sessions', session);
      let cursor = start + 8 * 60000;
      let entryOrder = 0;
      for (const ex of h.exercises) {
        const entry: WorkoutExerciseEntry = {
          id: uid(), exerciseID: exerciseByName.get(ex.name)?.id ?? null,
          exerciseNameSnapshot: ex.name,
          primaryMuscleSnapshot: exerciseByName.get(ex.name)?.primaryMuscle ?? '',
          sortOrder: entryOrder++, targetRestSeconds: null,
          startedAt: cursor, isCompleted: true, completedAt: null, restSecondsAfter: null,
          sessionId: session.id,
        };
        await put('entries', entry);
        let setIndex = 0;
        for (const [w, r] of ex.sets) {
          if (setIndex > 0) cursor += 180000;
          const set: WorkoutSet = {
            id: uid(), setIndex, weightKg: w, reps: r, notes: null,
            recordedAt: cursor, restSecondsBefore: setIndex > 0 ? 180 : null, entryId: entry.id,
          };
          setIndex++;
          await put('sets', set);
        }
        cursor += 120000;
      }
      session.endedAt = cursor - 120000;
      session.durationSeconds = Math.max(0, Math.round(((cursor - 120000) - start) / 1000));
      await put('sessions', session);
      historySessions++;
    }
    settings.historyImportVersion = 1;
    await put('settings', settings);
  }

  return { foods, historySessions };
}

// ---------- 饮食服务 ----------

export async function mealRecordIfExists(dateDayMs: number, mealTypeRaw: string): Promise<DietRecord | undefined> {
  const recs = await byIndex<DietRecord>('dietRecords', 'date', dateDayMs);
  return recs.find((r) => r.mealTypeRaw === mealTypeRaw);
}

export async function getOrCreateMealRecord(dateDayMs: number, mealTypeRaw: string): Promise<DietRecord> {
  const found = await mealRecordIfExists(dateDayMs, mealTypeRaw);
  if (found) return found;
  const rec: DietRecord = { id: uid(), date: dateDayMs, mealTypeRaw };
  await put('dietRecords', rec);
  return rec;
}

function snapshotItem<T extends DietItem | RecipeItem>(food: Food): Omit<T, 'id' | 'grams' | 'sortOrder' | 'recordId' | 'recipeId' | 'createdAt'> {
  return {
    foodID: food.id, foodSeedID: food.seedID,
    foodNameSnapshot: food.name, categorySnapshot: food.category,
    measureStateSnapshot: food.measureState,
    caloriesPer100gSnapshot: food.caloriesPer100g, proteinPer100gSnapshot: food.proteinPer100g,
    fatPer100gSnapshot: food.fatPer100g, carbsPer100gSnapshot: food.carbsPer100g,
  } as Omit<T, 'id' | 'grams' | 'sortOrder' | 'recordId' | 'recipeId' | 'createdAt'>;
}

export async function addDietItem(args: { food: Food; grams: number; dateDayMs: number; mealType: string }): Promise<DietItem> {
  const record = await getOrCreateMealRecord(args.dateDayMs, args.mealType);
  const existing = await byIndex<DietItem>('dietItems', 'recordId', record.id);
  const item: DietItem = {
    id: uid(), ...snapshotItem<DietItem>(args.food),
    grams: args.grams, sortOrder: existing.length, createdAt: Date.now(), recordId: record.id,
  };
  await put('dietItems', item);
  return item;
}

export async function addRecipeToDiet(recipeId: string, dateDayMs: number, mealType: string): Promise<number> {
  const items = (await byIndex<RecipeItem>('recipeItems', 'recipeId', recipeId)).sort((a, b) => a.sortOrder - b.sortOrder);
  if (items.length === 0) return 0;
  const record = await getOrCreateMealRecord(dateDayMs, mealType);
  const existing = await byIndex<DietItem>('dietItems', 'recordId', record.id);
  let order = existing.length;
  for (const ri of items) {
    const item: DietItem = {
      id: uid(), foodID: ri.foodID, foodSeedID: ri.foodSeedID,
      foodNameSnapshot: ri.foodNameSnapshot, categorySnapshot: ri.categorySnapshot,
      measureStateSnapshot: ri.measureStateSnapshot,
      caloriesPer100gSnapshot: ri.caloriesPer100gSnapshot, proteinPer100gSnapshot: ri.proteinPer100gSnapshot,
      fatPer100gSnapshot: ri.fatPer100gSnapshot, carbsPer100gSnapshot: ri.carbsPer100gSnapshot,
      grams: ri.grams, sortOrder: order++, createdAt: Date.now(), recordId: record.id,
    };
    await put('dietItems', item);
  }
  return items.length;
}

export async function copyMeal(fromDayMs: number, toDayMs: number, mealType: string): Promise<number> {
  const src = await mealRecordIfExists(fromDayMs, mealType);
  if (!src) return 0;
  const items = (await byIndex<DietItem>('dietItems', 'recordId', src.id)).sort((a, b) => a.sortOrder - b.sortOrder);
  if (items.length === 0) return 0;
  const record = await getOrCreateMealRecord(toDayMs, mealType);
  const existing = await byIndex<DietItem>('dietItems', 'recordId', record.id);
  let order = existing.length;
  for (const si of items) {
    const item: DietItem = {
      id: uid(), foodID: si.foodID, foodSeedID: si.foodSeedID,
      foodNameSnapshot: si.foodNameSnapshot, categorySnapshot: si.categorySnapshot,
      measureStateSnapshot: si.measureStateSnapshot,
      caloriesPer100gSnapshot: si.caloriesPer100gSnapshot, proteinPer100gSnapshot: si.proteinPer100gSnapshot,
      fatPer100gSnapshot: si.fatPer100gSnapshot, carbsPer100gSnapshot: si.carbsPer100gSnapshot,
      grams: si.grams, sortOrder: order++, createdAt: Date.now(), recordId: record.id,
    };
    await put('dietItems', item);
  }
  return items.length;
}

export function itemTotals(item: DietItem | RecipeItem): Nutrition {
  return nutritionTotals({
    calories: item.caloriesPer100gSnapshot, protein: item.proteinPer100gSnapshot,
    fat: item.fatPer100gSnapshot, carbs: item.carbsPer100gSnapshot,
  }, item.grams);
}

export async function mealDietTotals(recordId: string): Promise<Nutrition> {
  const items = await byIndex<DietItem>('dietItems', 'recordId', recordId);
  return items.reduce((acc, i) => addNutrition(acc, itemTotals(i)), { ...ZERO_NUTRITION });
}

export async function dayDietTotals(dateDayMs: number): Promise<Nutrition> {
  const recs = await byIndex<DietRecord>('dietRecords', 'date', dateDayMs);
  let acc = { ...ZERO_NUTRITION };
  for (const r of recs) acc = addNutrition(acc, await mealDietTotals(r.id));
  return acc;
}

// ---------- 训练服务 ----------

export async function startBlankSession(title: string, nowMs: number): Promise<WorkoutSession> {
  const session: WorkoutSession = {
    id: uid(), date: normalizedDay(nowMs), title,
    sourcePlanNameSnapshot: null, sourcePlanDayNameSnapshot: null,
    startedAt: nowMs, endedAt: null, durationSeconds: null, notes: null,
  };
  await put('sessions', session);
  return session;
}

export async function addExerciseToSession(sessionId: string, exercise: Exercise, nowMs: number): Promise<WorkoutExerciseEntry> {
  const entries = await byIndex<WorkoutExerciseEntry>('entries', 'sessionId', sessionId);
  const entry: WorkoutExerciseEntry = {
    id: uid(), exerciseID: exercise.id, exerciseNameSnapshot: exercise.name,
    primaryMuscleSnapshot: exercise.primaryMuscle, sortOrder: entries.length,
    targetRestSeconds: null, startedAt: nowMs, isCompleted: false,
    completedAt: null, restSecondsAfter: null, sessionId,
  };
  await put('entries', entry);
  return entry;
}

export async function startFromPlanDay(dayId: string, planSnapshotName: string, nowMs: number): Promise<WorkoutSession> {
  const day = await get<PlanDay>('planDays', dayId);
  if (!day) throw new Error('训练日不存在');
  const session: WorkoutSession = {
    id: uid(), date: normalizedDay(nowMs), title: day.name,
    sourcePlanNameSnapshot: planSnapshotName, sourcePlanDayNameSnapshot: day.name,
    startedAt: nowMs, endedAt: null, durationSeconds: null, notes: null,
  };
  await put('sessions', session);
  const pes = (await byIndex<PlanExercise>('planExercises', 'planDayId', dayId)).sort((a, b) => a.sortOrder - b.sortOrder);
  let order = 0;
  for (const pe of pes) {
    const entry: WorkoutExerciseEntry = {
      id: uid(), exerciseID: pe.exerciseID, exerciseNameSnapshot: pe.exerciseNameSnapshot,
      primaryMuscleSnapshot: pe.primaryMuscleSnapshot, sortOrder: order++,
      targetRestSeconds: pe.restSeconds, startedAt: null, isCompleted: false,
      completedAt: null, restSecondsAfter: null, sessionId: session.id,
    };
    await put('entries', entry);
  }
  return session;
}

export async function setsOfEntry(entryId: string): Promise<WorkoutSet[]> {
  return (await byIndex<WorkoutSet>('sets', 'entryId', entryId)).sort((a, b) => a.setIndex - b.setIndex);
}

export async function logSet(entryId: string, weightKg: number, reps: number, nowMs: number): Promise<WorkoutSet> {
  const existing = await setsOfEntry(entryId);
  const last = existing[existing.length - 1];
  let rest = restSeconds(last?.recordedAt ?? null, nowMs);
  if (rest !== null && rest > 6 * 3600) rest = null;
  const set: WorkoutSet = {
    id: uid(), setIndex: existing.length, weightKg, reps, notes: null,
    recordedAt: nowMs, restSecondsBefore: rest, entryId,
  };
  await put('sets', set);
  return set;
}

export async function completeExercise(entryId: string, nowMs: number): Promise<WorkoutExerciseEntry> {
  const entry = await get<WorkoutExerciseEntry>('entries', entryId);
  if (!entry) throw new Error('动作条目不存在');
  if (entry.isCompleted) return entry;
  const sets = await setsOfEntry(entryId);
  const lastRecorded = sets.reduce<number | null>((acc, s) => (s.recordedAt !== null && (acc === null || s.recordedAt > acc) ? s.recordedAt : acc), null);
  let rest = restSeconds(lastRecorded, nowMs);
  if (rest !== null && rest > 6 * 3600) rest = null;
  const updated: WorkoutExerciseEntry = { ...entry, isCompleted: true, completedAt: nowMs, restSecondsAfter: rest };
  await put('entries', updated);
  return updated;
}

export async function lastPerformanceSets(exerciseId: string | null, exerciseName: string): Promise<WorkoutSet[]> {
  const sessions = (await all<WorkoutSession>('sessions'))
    .filter((s) => s.endedAt !== null)
    .sort((a, b) => b.startedAt - a.startedAt);
  for (const s of sessions) {
    const entries = await byIndex<WorkoutExerciseEntry>('entries', 'sessionId', s.id);
    for (const e of entries) {
      if ((exerciseId !== null && e.exerciseID === exerciseId) || e.exerciseNameSnapshot === exerciseName) {
        return setsOfEntry(e.id);
      }
    }
  }
  return [];
}

export async function finishSession(sessionId: string, nowMs: number): Promise<WorkoutSession> {
  const entries = await byIndex<WorkoutExerciseEntry>('entries', 'sessionId', sessionId);
  for (const e of entries) {
    const sets = await setsOfEntry(e.id);
    for (const s of sets) {
      if (!(s.weightKg > 0 || s.reps > 0)) await remove('sets', s.id);
    }
  }
  const session = await get<WorkoutSession>('sessions', sessionId);
  if (!session) throw new Error('训练场次不存在');
  const done: WorkoutSession = {
    ...session, endedAt: nowMs,
    durationSeconds: Math.max(0, Math.round((nowMs - session.startedAt) / 1000)),
  };
  await put('sessions', done);
  return done;
}

// 仅供测试（fake-indexeddb）：关闭并删除数据库，重置缓存连接。
export async function __resetForTest(): Promise<void> {
  if (dbPromise) {
    try { (await dbPromise).close(); } catch { /* ignore */ }
    dbPromise = null;
  }
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

export type { Exercise, WorkoutPlan, PlanDay, PlanExercise, WorkoutSession, WorkoutExerciseEntry, WorkoutSet, Food, DietRecord, DietItem, Recipe, RecipeItem, BodyMeasurement, UserSettings };
