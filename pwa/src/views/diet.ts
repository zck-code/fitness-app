import {
  el, openSheet, sheetContent, nutrientBar, updateNutrientBar,
  blurActiveInput, emptyState,
} from '../components';
import {
  all, byIndex, put, remove, uid, normalizedDay,
  mealRecordIfExists, addDietItem, addRecipeToDiet, copyMeal,
  itemTotals, mealDietTotals, dayDietTotals, currentSettings,
  type Food, type DietItem, type Recipe, type RecipeItem, type BodyMeasurement,
} from '../db';
import { MEAL_TYPES, type MealType } from '../model';
import { nutritionTotals, addNutrition, fmt, ZERO_NUTRITION, type Nutrition } from '../calc';
import { resolveTargets, esc, WEEKDAY_CN } from './targets';

let currentDay = normalizedDay(Date.now());

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function inputVal(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function dayFromInput(v: string): number {
  const [y, m, d] = v.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12).getTime();
}

function per100Of(f: Food): Nutrition {
  return { calories: f.caloriesPer100g, protein: f.proteinPer100g, fat: f.fatPer100g, carbs: f.carbsPer100g };
}

function snapshotOfFood(food: Food, grams: number, sortOrder: number) {
  return {
    foodID: food.id,
    foodSeedID: food.seedID,
    foodNameSnapshot: food.name,
    categorySnapshot: food.category,
    measureStateSnapshot: food.measureState,
    caloriesPer100gSnapshot: food.caloriesPer100g,
    proteinPer100gSnapshot: food.proteinPer100g,
    fatPer100gSnapshot: food.fatPer100g,
    carbsPer100gSnapshot: food.carbsPer100g,
    grams,
    sortOrder,
  };
}

interface MealRefs {
  list: HTMLElement;
  subtotal: HTMLElement;
  copyBtn: HTMLButtonElement;
}

export function renderDiet(root: HTMLElement): void {
  void paint(root);
}

async function paint(root: HTMLElement): Promise<void> {
  const dateLabel = el(`<div class="big-num" style="font-size:22px"></div>`) as HTMLElement;
  const dateInput = el(`<input class="input" type="date" style="max-width:170px">`) as HTMLInputElement;
  const prevBtn = el(`<button class="btn btn-ghost">‹</button>`) as HTMLButtonElement;
  const nextBtn = el(`<button class="btn btn-ghost">›</button>`) as HTMLButtonElement;
  const todayBtn = el(`<button class="btn btn-ghost">今天</button>`) as HTMLButtonElement;

  const totalsBig = el(`<div class="big-num"></div>`) as HTMLElement;
  const totalsRemain = el(`<div class="sub accent"></div>`) as HTMLElement;
  const barEls: Record<string, HTMLElement> = {};
  const mk = (label: string, unit: string) => {
    const b = nutrientBar(label, 0, null);
    b.dataset.unit = unit;
    barEls[label] = b;
    return b;
  };
  const totalsHint = el(`<div class="sub muted" style="display:none">录入体重后自动计算宏量目标</div>`) as HTMLElement;
  const totalsCard = el(`<section class="card"></section>`) as HTMLElement;
  totalsCard.append(
    el(`<div class="row-between"><span class="card-title">全天合计</span></div>`),
    totalsBig, totalsRemain,
    mk('热量', 'kcal'), mk('蛋白质', 'g'), mk('碳水', 'g'), mk('脂肪', 'g'),
    totalsHint,
  );

  const mealRefs = new Map<string, MealRefs>();
  const mealsWrap = el(`<div></div>`) as HTMLElement;

  for (const meal of MEAL_TYPES) {
    const list = el(`<div></div>`) as HTMLElement;
    const subtotal = el(`<div class="sub muted">小计 0 kcal</div>`) as HTMLElement;
    const copyBtn = el(`<button class="btn btn-ghost" style="display:none">复制昨天</button>`) as HTMLButtonElement;
    const addFoodBtn = el(`<button class="btn btn-ghost">＋ 添加食物</button>`) as HTMLButtonElement;
    const addRecipeBtn = el(`<button class="btn btn-ghost">整餐食谱</button>`) as HTMLButtonElement;

    addFoodBtn.addEventListener('click', () => openPickerFlow(meal));
    addRecipeBtn.addEventListener('click', () => { void openRecipePickerFlow(meal); });
    copyBtn.addEventListener('click', async () => {
      await copyMeal(currentDay - 86400000, currentDay, meal);
      await paintMeal(meal);
      await refreshTotals();
    });

    const btnRow = el(`<div class="row-between" style="justify-content:flex-start;gap:8px;flex-wrap:wrap"></div>`) as HTMLElement;
    btnRow.append(addFoodBtn, addRecipeBtn, copyBtn);

    const card = el(`<section class="card"></section>`) as HTMLElement;
    card.append(el(`<div class="card-title">${meal}</div>`), list, subtotal, btnRow);
    mealsWrap.append(card);
    mealRefs.set(meal, { list, subtotal, copyBtn });
  }

  const recipeMgrBtn = el(`<button class="btn btn-ghost btn-block">我的食谱（管理）</button>`) as HTMLButtonElement;
  recipeMgrBtn.addEventListener('click', () => { void openRecipeManager(); });
  const recipeCard = el(`<section class="card"></section>`) as HTMLElement;
  recipeCard.append(recipeMgrBtn);

  const head = el(`<div class="row-between"></div>`) as HTMLElement;
  const nav = el(`<div class="row-between" style="justify-content:flex-start;gap:6px"></div>`) as HTMLElement;
  nav.append(prevBtn, todayBtn, nextBtn);
  head.append(dateLabel, nav);

  root.replaceChildren(head, dateInput, mealsWrap, totalsCard, recipeCard);

  async function refreshTotals(): Promise<void> {
    const settings = await currentSettings();
    const weights = await byIndex<BodyMeasurement>('measurements', 'metricRaw', 'weight');
    const latestWeight = weights.sort((a, b) => b.date - a.date)[0]?.value ?? null;
    const targets = resolveTargets(settings, latestWeight);
    const totals = await dayDietTotals(currentDay);
    totalsBig.innerHTML = `${fmt(totals.calories)}<span class="sub muted" style="font-size:15px"> / ${fmt(targets.calories)} kcal</span>`;
    const remain = targets.calories - totals.calories;
    totalsRemain.textContent = remain >= 0 ? `还可摄入 ${fmt(remain)} kcal` : `已超出 ${fmt(-remain)} kcal`;
    totalsRemain.className = remain >= 0 ? 'sub accent' : 'sub danger';
    updateNutrientBar(barEls['热量'], totals.calories, targets.calories);
    updateNutrientBar(barEls['蛋白质'], totals.protein, targets.protein);
    updateNutrientBar(barEls['碳水'], totals.carbs, targets.carbs);
    updateNutrientBar(barEls['脂肪'], totals.fat, targets.fat);
    totalsHint.style.display =
      settings.targetModeRaw === 'autoByWeight' && latestWeight == null ? '' : 'none';
  }

  async function refreshMealSubtotal(meal: MealType): Promise<void> {
    const refs = mealRefs.get(meal)!;
    const rec = await mealRecordIfExists(currentDay, meal);
    const t = rec ? await mealDietTotals(rec.id) : ZERO_NUTRITION;
    refs.subtotal.textContent =
      `小计 ${fmt(t.calories)} kcal · 蛋白 ${fmt(t.protein)}g · 碳水 ${fmt(t.carbs)}g · 脂肪 ${fmt(t.fat)}g`;
  }

  async function paintMeal(meal: MealType): Promise<void> {
    const refs = mealRefs.get(meal)!;
    const rec = await mealRecordIfExists(currentDay, meal);
    const items = rec
      ? (await byIndex<DietItem>('dietItems', 'recordId', rec.id)).sort((a, b) => a.sortOrder - b.sortOrder)
      : [];
    refs.list.replaceChildren();
    if (items.length === 0) {
      refs.list.append(el(`<div class="sub muted">暂无记录</div>`));
    }
    for (const item of items) {
      const t = itemTotals(item);
      const sub = el(`<div class="sub muted">${fmt(t.calories)} kcal · 蛋白 ${fmt(t.protein)}g · 碳水 ${fmt(t.carbs)}g · 脂肪 ${fmt(t.fat)}g</div>`) as HTMLElement;
      const gramsInput = el(`<input class="input" type="text" inputmode="decimal" style="width:72px;text-align:right">`) as HTMLInputElement;
      gramsInput.value = String(item.grams);
      gramsInput.addEventListener('change', async () => {
        const v = parseFloat(gramsInput.value);
        if (!(v > 0)) { gramsInput.value = String(item.grams); return; }
        item.grams = v;
        await put('dietItems', item);
        const nt = itemTotals(item);
        sub.textContent = `${fmt(nt.calories)} kcal · 蛋白 ${fmt(nt.protein)}g · 碳水 ${fmt(nt.carbs)}g · 脂肪 ${fmt(nt.fat)}g`;
        await refreshMealSubtotal(meal);
        await refreshTotals();
      });
      const delBtn = el(`<button class="icon-btn danger">✕</button>`) as HTMLButtonElement;
      delBtn.addEventListener('click', async () => {
        await remove('dietItems', item.id);
        const rest = (await byIndex<DietItem>('dietItems', 'recordId', item.recordId)).sort((a, b) => a.sortOrder - b.sortOrder);
        for (let i = 0; i < rest.length; i++) { rest[i].sortOrder = i; await put('dietItems', rest[i]); }
        await paintMeal(meal);
        await refreshTotals();
      });
      const row = el(`<div class="list-row"></div>`) as HTMLElement;
      const main = el(`<div class="row-main"></div>`) as HTMLElement;
      main.append(el(`<div class="row-title">${esc(item.foodNameSnapshot)}</div>`), sub);
      const right = el(`<div class="row-between" style="gap:6px"></div>`) as HTMLElement;
      right.append(gramsInput, el(`<span class="sub muted">g</span>`), delBtn);
      row.append(main, right);
      refs.list.append(row);
    }
    await refreshMealSubtotal(meal);
    const yRec = await mealRecordIfExists(currentDay - 86400000, meal);
    const yHas = yRec ? ((await byIndex<DietItem>('dietItems', 'recordId', yRec.id)).length > 0) : false;
    refs.copyBtn.style.display = yHas ? '' : 'none';
  }

  function syncDateUI(): void {
    const d = new Date(currentDay);
    dateLabel.textContent = `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAY_CN[d.getDay()]}`;
    dateInput.value = inputVal(currentDay);
  }

  async function changeDay(day: number): Promise<void> {
    currentDay = normalizedDay(day);
    syncDateUI();
    for (const meal of MEAL_TYPES) await paintMeal(meal);
    await refreshTotals();
  }

  prevBtn.addEventListener('click', () => { void changeDay(currentDay - 86400000); });
  nextBtn.addEventListener('click', () => { void changeDay(currentDay + 86400000); });
  todayBtn.addEventListener('click', () => { void changeDay(Date.now()); });
  dateInput.addEventListener('change', () => {
    if (dateInput.value) void changeDay(dayFromInput(dateInput.value));
  });

  async function openPickerFlow(meal: MealType): Promise<void> {
    await openFoodPicker({
      onPick: async (food) => {
        await openGramsEntry({
          food, mealType: meal,
          onDone: async () => { await paintMeal(meal); await refreshTotals(); },
        });
      },
    });
  }

  async function openRecipePickerFlow(meal: MealType): Promise<void> {
    const recipes = (await all<Recipe>('recipes')).sort((a, b) => a.createdAt - b.createdAt);
    const wrap = sheetContent('<div class="card-title" style="margin-bottom:10px">整餐添加（到' + esc(meal) + '）</div>');
    if (recipes.length === 0) {
      wrap.append(el(`<div class="sub muted">暂无食谱，先去「我的食谱」创建一个。</div>`));
    }
    for (const r of recipes) {
      const its = await byIndex<RecipeItem>('recipeItems', 'recipeId', r.id);
      let tot = ZERO_NUTRITION;
      for (const it of its) tot = addNutrition(tot, itemTotals(it));
      const btn = el(`<button class="list-row" style="width:100%;text-align:left;background:none;border:none;color:inherit"></button>`) as HTMLButtonElement;
      btn.innerHTML = `<span class="row-main"><span class="row-title">${esc(r.name)}</span><span class="sub muted">${its.length} 项 · ${fmt(tot.calories)} kcal${r.suggestedMealTypeRaw ? ' · 建议' + esc(r.suggestedMealTypeRaw) : ''}</span></span>`;
      btn.addEventListener('click', async () => {
        await blurActiveInput();
        close();
        await addRecipeToDiet(r.id, currentDay, meal);
        await paintMeal(meal);
        await refreshTotals();
      });
      wrap.append(btn);
    }
    const close = openSheet(wrap);
  }

  async function openRecipeManager(): Promise<void> {
    const wrap = sheetContent('<div class="card-title" style="margin-bottom:10px">我的食谱</div>');
    const list = el(`<div></div>`) as HTMLElement;
    const createBtn = el(`<button class="btn btn-accent btn-block">新建食谱</button>`) as HTMLButtonElement;
    wrap.append(list, createBtn);
    const close = openSheet(wrap);

    async function paintList(): Promise<void> {
      list.replaceChildren();
      const recipes = (await all<Recipe>('recipes')).sort((a, b) => a.createdAt - b.createdAt);
      if (recipes.length === 0) list.append(el(`<div class="sub muted">暂无食谱</div>`));
      for (const r of recipes) {
        const its = await byIndex<RecipeItem>('recipeItems', 'recipeId', r.id);
        let tot = ZERO_NUTRITION;
        for (const it of its) tot = addNutrition(tot, itemTotals(it));
        const row = el(`<button class="list-row" style="width:100%;text-align:left;background:none;border:none;color:inherit"></button>`) as HTMLButtonElement;
        row.innerHTML = `<span class="row-main"><span class="row-title">${esc(r.name)}</span><span class="sub muted">${its.length} 项 · ${fmt(tot.calories)} kcal${r.suggestedMealTypeRaw ? ' · 建议' + esc(r.suggestedMealTypeRaw) : ''}</span></span><span class="sub accent">编辑 ›</span>`;
        row.addEventListener('click', async () => {
          await blurActiveInput();
          await openRecipeEditor({ recipe: r, onChanged: () => { void paintList(); } });
        });
        list.append(row);
      }
    }
    createBtn.addEventListener('click', async () => {
      await blurActiveInput();
      await openRecipeEditor({ onChanged: () => { void paintList(); } });
    });
    await paintList();
  }

  syncDateUI();
  for (const meal of MEAL_TYPES) await paintMeal(meal);
  await refreshTotals();
}

// ---------- 食物选择弹层 ----------

async function openFoodPicker(opts: { onPick: (food: Food) => void | Promise<void> }): Promise<void> {
  let foods = await all<Food>('foods');
  const items = await all<DietItem>('dietItems');
  const recentIds: string[] = [];
  for (const it of [...items].sort((a, b) => b.createdAt - a.createdAt)) {
    if (it.foodID && !recentIds.includes(it.foodID)) recentIds.push(it.foodID);
  }
  const categories = [...new Set(foods.map((f) => f.category))];
  type Seg = 'all' | 'recent' | 'favorite';
  let seg: Seg = 'all';
  let cat = '全部';
  let query = '';
  let shown = 60;

  const wrap = sheetContent('');
  const title = el(`<div class="row-between"><span class="card-title">添加食物</span></div>`) as HTMLElement;
  const createBtn = el(`<button class="btn btn-ghost">＋ 自定义</button>`) as HTMLButtonElement;
  title.append(createBtn);
  const searchInput = el(`<input class="input" type="search" placeholder="搜索食物名称或分类" style="margin:10px 0">`) as HTMLInputElement;
  const segRow = el(`<div class="chip-row" style="margin-bottom:8px"></div>`) as HTMLElement;
  const catRow = el(`<div class="chip-row" style="margin-bottom:8px"></div>`) as HTMLElement;
  const list = el(`<div style="overflow-y:auto;max-height:52dvh"></div>`) as HTMLElement;
  wrap.append(title, searchInput, segRow, catRow, list);
  const close = openSheet(wrap);

  const segDefs: { key: Seg; label: string }[] = [
    { key: 'all', label: '全部' }, { key: 'recent', label: '最近使用' }, { key: 'favorite', label: '收藏' },
  ];
  function paintSegs(): void {
    segRow.replaceChildren();
    for (const s of segDefs) {
      const b = el(`<button class="chip${seg === s.key ? ' on' : ''}">${s.label}</button>`) as HTMLButtonElement;
      b.addEventListener('click', () => { seg = s.key; paintSegs(); paintList(true); });
      segRow.append(b);
    }
  }
  function paintCats(): void {
    catRow.replaceChildren();
    for (const c of ['全部', ...categories]) {
      const b = el(`<button class="chip${cat === c ? ' on' : ''}">${esc(c)}</button>`) as HTMLButtonElement;
      b.addEventListener('click', () => { cat = c; paintCats(); paintList(true); });
      catRow.append(b);
    }
  }

  function filteredFoods(): Food[] {
    let arr = foods;
    if (seg === 'recent') {
      const byId = new Map(foods.map((f) => [f.id, f]));
      arr = recentIds.map((id) => byId.get(id)).filter((f): f is Food => !!f);
    } else if (seg === 'favorite') {
      arr = foods.filter((f) => f.isFavorite);
    }
    if (cat !== '全部') arr = arr.filter((f) => f.category === cat);
    if (query) arr = arr.filter((f) => f.name.includes(query) || f.category.includes(query));
    return arr;
  }

  function appendRows(): void {
    const arr = filteredFoods();
    const slice = arr.slice(0, shown);
    list.replaceChildren();
    if (slice.length === 0) {
      list.append(el(`<div class="sub muted">没有符合的食物</div>`));
      return;
    }
    for (const food of slice) {
      const heart = el(`<button class="icon-btn${food.isFavorite ? ' accent' : ''}">${food.isFavorite ? '♥' : '♡'}</button>`) as HTMLButtonElement;
      heart.addEventListener('click', async (e) => {
        e.stopPropagation();
        food.isFavorite = !food.isFavorite;
        await put('foods', food);
        heart.textContent = food.isFavorite ? '♥' : '♡';
        heart.classList.toggle('accent', food.isFavorite);
        if (seg === 'favorite') paintList(true);
      });
      const info = el(`<button class="icon-btn">ⓘ</button>`) as HTMLButtonElement;
      info.addEventListener('click', async (e) => {
        e.stopPropagation();
        await blurActiveInput();
        await openFoodEditor({
          food,
          onSaved: async () => { foods = await all<Food>('foods'); paintList(true); },
        });
      });
      const row = el(`<div class="list-row" style="cursor:pointer"></div>`) as HTMLElement;
      const main = el(`<div class="row-main"></div>`) as HTMLElement;
      main.innerHTML =
        `<div class="row-title">${esc(food.name)}${food.isCustom ? ' <span class="badge">自定义</span>' : ''}</div>` +
        `<div class="sub muted">${esc(food.category)} · ${esc(food.measureState)}</div>` +
        `<div class="sub muted">每100g：${fmt(food.caloriesPer100g)}kcal · 蛋白${fmt(food.proteinPer100g)}g · 碳水${fmt(food.carbsPer100g)}g · 脂肪${fmt(food.fatPer100g)}g</div>`;
      const right = el(`<div class="row-between" style="gap:4px"></div>`) as HTMLElement;
      right.append(heart, info);
      row.append(main, right);
      row.addEventListener('click', async () => {
        // 防崩时序：先收键盘 → 关选择弹层 → 等消失动画完成 → 再回调开下一弹层
        await blurActiveInput();
        close();
        await sleep(600);
        await opts.onPick(food);
      });
      list.append(row);
    }
  }

  function paintList(reset: boolean): void {
    if (reset) shown = 60;
    appendRows();
  }

  searchInput.addEventListener('input', () => { query = searchInput.value.trim(); paintList(true); });
  list.addEventListener('scroll', () => {
    if (list.scrollTop + list.clientHeight >= list.scrollHeight - 24) {
      const total = filteredFoods().length;
      if (shown < total) { shown += 60; appendRows(); }
    }
  });
  createBtn.addEventListener('click', async () => {
    await blurActiveInput();
    await openFoodEditor({
      onSaved: async () => { foods = await all<Food>('foods'); paintList(true); },
    });
  });

  paintSegs();
  paintCats();
  paintList(true);
}

// ---------- 克数录入弹层 ----------

async function openGramsEntry(args: { food: Food; mealType: MealType; onDone?: () => void | Promise<void> }): Promise<void> {
  const { food, mealType } = args;
  const wrap = sheetContent('');
  const gramsInput = el(`<input class="input" type="text" inputmode="decimal" value="100" style="text-align:center;font-size:22px">`) as HTMLInputElement;
  const preview = el(`<div class="sub" style="text-align:center"></div>`) as HTMLElement;
  const err = el(`<div class="sub danger" style="text-align:center"></div>`) as HTMLElement;
  const quickRow = el(`<div class="chip-row" style="justify-content:center;margin:10px 0"></div>`) as HTMLElement;
  const confirmBtn = el(`<button class="btn btn-accent btn-block">添加到${esc(mealType)}</button>`) as HTMLButtonElement;
  const cancelBtn = el(`<button class="btn btn-ghost btn-block">取消</button>`) as HTMLButtonElement;

  const head = el(`<div></div>`) as HTMLElement;
  head.innerHTML =
    `<div class="card-title" style="text-align:center">${esc(food.name)}</div>` +
    `<div class="sub muted" style="text-align:center">${esc(food.category)} · ${esc(food.measureState)}</div>` +
    `<div class="sub muted" style="text-align:center">每100g：${fmt(food.caloriesPer100g)}kcal · 蛋白${fmt(food.proteinPer100g)}g · 碳水${fmt(food.carbsPer100g)}g · 脂肪${fmt(food.fatPer100g)}g</div>`;
  wrap.append(head, el(`<div class="sub muted" style="text-align:center;margin-top:12px">克数（g）</div>`), gramsInput, quickRow, preview, err, confirmBtn, cancelBtn);
  const close = openSheet(wrap);

  function updatePreview(): void {
    const g = parseFloat(gramsInput.value) || 0;
    const t = nutritionTotals(per100Of(food), g);
    preview.textContent = `热量 ${fmt(t.calories)} kcal · 蛋白 ${fmt(t.protein)}g · 碳水 ${fmt(t.carbs)}g · 脂肪 ${fmt(t.fat)}g`;
  }
  for (const q of [50, 100, 150, 200, 250]) {
    const b = el(`<button class="chip">${q}g</button>`) as HTMLButtonElement;
    b.addEventListener('click', () => { gramsInput.value = String(q); updatePreview(); });
    quickRow.append(b);
  }
  gramsInput.addEventListener('input', updatePreview);
  updatePreview();

  confirmBtn.addEventListener('click', async () => {
    const g = parseFloat(gramsInput.value);
    if (!(g > 0)) { err.textContent = '请输入大于 0 的克数'; return; }
    await addDietItem({ food, grams: g, dateDayMs: currentDay, mealType });
    close();
    await args.onDone?.();
  });
  cancelBtn.addEventListener('click', () => close());
}

// ---------- 食物编辑弹层 ----------

async function openFoodEditor(args: { food?: Food; onSaved?: () => void | Promise<void> }): Promise<void> {
  const existing = args.food;
  const allFoods = await all<Food>('foods');
  const categories = [...new Set(allFoods.map((f) => f.category))];
  if (existing && !categories.includes(existing.category)) categories.push(existing.category);

  const wrap = sheetContent('');
  const nameInput = el(`<input class="input" placeholder="食物名称">`) as HTMLInputElement;
  const catSelect = el(`<select class="input">${categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select>`) as HTMLSelectElement;
  const measureInput = el(`<input class="input" placeholder="计量状态，如：生重可食部 / 干重 / 熟重">`) as HTMLInputElement;
  const credSelect = el(`<select class="input"><option>高</option><option>中</option><option>低</option></select>`) as HTMLSelectElement;
  const favCheck = el(`<input type="checkbox">`) as HTMLInputElement;
  const numInputs: Record<string, HTMLInputElement> = {};
  for (const k of ['caloriesPer100g', 'proteinPer100g', 'carbsPer100g', 'fatPer100g'] as const) {
    numInputs[k] = el(`<input class="input" type="text" inputmode="decimal" placeholder="${k}">`) as HTMLInputElement;
  }
  const noteInput = el(`<textarea class="input" placeholder="口径说明"></textarea>`) as HTMLTextAreaElement;
  const refInput = el(`<input class="input" placeholder="参考来源">`) as HTMLInputElement;
  const urlInput = el(`<input class="input" placeholder="来源链接（可选）">`) as HTMLInputElement;
  const macroStatusInput = el(`<input class="input" placeholder="宏量数据状态">`) as HTMLInputElement;
  const macroNoteInput = el(`<textarea class="input" placeholder="宏量数据说明"></textarea>`) as HTMLTextAreaElement;
  const err = el(`<div class="sub danger"></div>`) as HTMLElement;
  const saveBtn = el(`<button class="btn btn-accent btn-block">保存</button>`) as HTMLButtonElement;
  const cancelBtn = el(`<button class="btn btn-ghost btn-block">取消</button>`) as HTMLButtonElement;

  const field = (label: string, node: HTMLElement) => {
    const w = el(`<div class="field"></div>`) as HTMLElement;
    w.append(el(`<span class="sub muted">${label}</span>`), node);
    return w;
  };
  const favRow = el(`<div class="switch-row"><span>收藏</span></div>`) as HTMLElement;
  favRow.append(favCheck);

  wrap.append(
    el(`<div class="card-title" style="margin-bottom:10px">${existing ? '编辑食物' : '新建自定义食物'}</div>`),
    field('名称', nameInput), field('分类', catSelect), field('计量状态', measureInput),
    field('可信度', credSelect), favRow,
    field('每100g热量 kcal', numInputs.caloriesPer100g),
    field('每100g蛋白质 g', numInputs.proteinPer100g),
    field('每100g碳水 g', numInputs.carbsPer100g),
    field('每100g脂肪 g', numInputs.fatPer100g),
    field('口径说明', noteInput), field('参考来源', refInput),
    field('来源链接', urlInput), field('宏量数据状态', macroStatusInput), field('宏量数据说明', macroNoteInput),
    err, saveBtn, cancelBtn,
  );

  if (existing) {
    nameInput.value = existing.name;
    catSelect.value = existing.category;
    measureInput.value = existing.measureState;
    credSelect.value = existing.credibility;
    favCheck.checked = existing.isFavorite;
    numInputs.caloriesPer100g.value = String(existing.caloriesPer100g);
    numInputs.proteinPer100g.value = String(existing.proteinPer100g);
    numInputs.carbsPer100g.value = String(existing.carbsPer100g);
    numInputs.fatPer100g.value = String(existing.fatPer100g);
    noteInput.value = existing.sourceNote;
    refInput.value = existing.referenceSource;
    urlInput.value = existing.sourceURL ?? '';
    macroStatusInput.value = existing.macroStatus;
    macroNoteInput.value = existing.macroNote;

    let armed = false;
    const delBtn = el(`<button class="btn btn-danger btn-block">删除此食物</button>`) as HTMLButtonElement;
    const delHint = el(`<div class="sub muted">已记录的历史快照不受影响。</div>`) as HTMLElement;
    delBtn.addEventListener('click', async () => {
      if (!armed) { armed = true; delBtn.textContent = '再点一次确认删除'; return; }
      await remove('foods', existing.id);
      close();
      await args.onSaved?.();
    });
    wrap.append(delHint, delBtn);
  }

  const close = openSheet(wrap);
  cancelBtn.addEventListener('click', () => close());
  saveBtn.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    const vals = {
      caloriesPer100g: parseFloat(numInputs.caloriesPer100g.value),
      proteinPer100g: parseFloat(numInputs.proteinPer100g.value),
      carbsPer100g: parseFloat(numInputs.carbsPer100g.value),
      fatPer100g: parseFloat(numInputs.fatPer100g.value),
    };
    if (!name) { err.textContent = '名称不能为空'; return; }
    if (Object.values(vals).some((v) => !(v >= 0))) { err.textContent = '四项营养值需为不小于 0 的数字'; return; }
    const common = {
      name,
      category: catSelect.value,
      measureState: measureInput.value.trim(),
      credibility: credSelect.value,
      isFavorite: favCheck.checked,
      ...vals,
      sourceNote: noteInput.value,
      referenceSource: refInput.value,
      sourceURL: urlInput.value.trim() || null,
      macroStatus: macroStatusInput.value,
      macroNote: macroNoteInput.value,
    };
    if (existing) {
      Object.assign(existing, common);
      await put('foods', existing);
    } else {
      const food: Food = {
        id: uid(), seedID: null, ...common,
        fiberPer100g: null, sodiumPer100g: null,
        isCustom: true, createdAt: Date.now(),
      };
      await put('foods', food);
    }
    close();
    await args.onSaved?.();
  });
}

// ---------- 食谱编辑 ----------

async function openRecipeEditor(args: { recipe?: Recipe; onChanged?: () => void | Promise<void> }): Promise<void> {
  const existing = args.recipe;
  const recipeId = existing?.id ?? uid();
  let items: RecipeItem[] = existing
    ? (await byIndex<RecipeItem>('recipeItems', 'recipeId', recipeId)).sort((a, b) => a.sortOrder - b.sortOrder)
    : [];

  const wrap = sheetContent('');
  const nameInput = el(`<input class="input" placeholder="食谱名称，如：午餐A：紫薯版本">`) as HTMLInputElement;
  const mealSelect = el(`<select class="input"><option value="">不指定</option>${MEAL_TYPES.map((m) => `<option value="${m}">${m}</option>`).join('')}</select>`) as HTMLSelectElement;
  const notesInput = el(`<textarea class="input" placeholder="备注（可选）"></textarea>`) as HTMLTextAreaElement;
  const list = el(`<div></div>`) as HTMLElement;
  const totalEl = el(`<div class="sub muted"></div>`) as HTMLElement;
  const addBtn = el(`<button class="btn btn-ghost btn-block">＋ 添加食物</button>`) as HTMLButtonElement;
  const saveBtn = el(`<button class="btn btn-accent btn-block">${existing ? '保存' : '创建食谱'}</button>`) as HTMLButtonElement;
  const cancelBtn = el(`<button class="btn btn-ghost btn-block">取消</button>`) as HTMLButtonElement;
  const err = el(`<div class="sub danger"></div>`) as HTMLElement;

  const field = (label: string, node: HTMLElement) => {
    const w = el(`<div class="field"></div>`) as HTMLElement;
    w.append(el(`<span class="sub muted">${label}</span>`), node);
    return w;
  };
  wrap.append(
    el(`<div class="card-title" style="margin-bottom:10px">${existing ? '编辑食谱' : '新建食谱'}</div>`),
    field('名称', nameInput), field('建议餐次', mealSelect), field('备注', notesInput),
    el(`<div class="card-title" style="margin:12px 0 6px;font-size:15px">条目</div>`),
    list, totalEl, addBtn, err, saveBtn, cancelBtn,
  );

  if (existing) {
    nameInput.value = existing.name;
    mealSelect.value = existing.suggestedMealTypeRaw ?? '';
    notesInput.value = existing.notes ?? '';
    let armed = false;
    const delBtn = el(`<button class="btn btn-danger btn-block">删除此食谱</button>`) as HTMLButtonElement;
    delBtn.addEventListener('click', async () => {
      if (!armed) { armed = true; delBtn.textContent = '再点一次确认删除'; return; }
      for (const it of items) await remove('recipeItems', it.id);
      await remove('recipes', existing.id);
      close();
      await args.onChanged?.();
    });
    wrap.append(delBtn);
  }

  const close = openSheet(wrap);

  function paintItems(): void {
    list.replaceChildren();
    let tot = ZERO_NUTRITION;
    if (items.length === 0) list.append(el(`<div class="sub muted">暂无条目</div>`));
    for (const item of items) {
      tot = addNutrition(tot, itemTotals(item));
      const gramsInput = el(`<input class="input" type="text" inputmode="decimal" style="width:72px;text-align:right">`) as HTMLInputElement;
      gramsInput.value = String(item.grams);
      gramsInput.addEventListener('change', async () => {
        const v = parseFloat(gramsInput.value);
        if (!(v > 0)) { gramsInput.value = String(item.grams); return; }
        item.grams = v;
        if (existing) await put('recipeItems', item);
        paintItems();
      });
      const delBtn = el(`<button class="icon-btn danger">✕</button>`) as HTMLButtonElement;
      delBtn.addEventListener('click', async () => {
        if (existing) await remove('recipeItems', item.id);
        items = items.filter((i) => i.id !== item.id);
        items.forEach((i2, idx) => { i2.sortOrder = idx; });
        if (existing) for (const i2 of items) await put('recipeItems', i2);
        paintItems();
      });
      const row = el(`<div class="list-row"></div>`) as HTMLElement;
      const main = el(`<div class="row-main"></div>`) as HTMLElement;
      main.append(el(`<div class="row-title">${esc(item.foodNameSnapshot)}</div>`));
      const right = el(`<div class="row-between" style="gap:6px"></div>`) as HTMLElement;
      right.append(gramsInput, el(`<span class="sub muted">g</span>`), delBtn);
      row.append(main, right);
      list.append(row);
    }
    totalEl.textContent = `合计 ${fmt(tot.calories)} kcal · 蛋白 ${fmt(tot.protein)}g · 碳水 ${fmt(tot.carbs)}g · 脂肪 ${fmt(tot.fat)}g`;
  }

  addBtn.addEventListener('click', async () => {
    await blurActiveInput();
    await openFoodPicker({
      onPick: async (food) => {
        const item: RecipeItem = {
          id: uid(), ...snapshotOfFood(food, 100, items.length), recipeId,
        };
        items.push(item);
        if (existing) await put('recipeItems', item);
        paintItems();
      },
    });
  });

  cancelBtn.addEventListener('click', () => close());
  saveBtn.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    if (!name) { err.textContent = '名称不能为空'; return; }
    const suggested = mealSelect.value || null;
    const notes = notesInput.value.trim() || null;
    if (existing) {
      existing.name = name;
      existing.suggestedMealTypeRaw = suggested;
      existing.notes = notes;
      await put('recipes', existing);
    } else {
      await put('recipes', { id: recipeId, name, suggestedMealTypeRaw: suggested, notes, createdAt: Date.now() });
      for (const it of items) await put('recipeItems', it);
    }
    close();
    await args.onChanged?.();
  });

  paintItems();
}
