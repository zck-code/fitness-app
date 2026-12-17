import { el, emptyState, openSheet, sheetContent, blurActiveInput } from '../components';
import { fmt, formatClock, defaultTitle } from '../calc';
import {
  all, byIndex, get, put, remove, uid,
  startBlankSession, startFromPlanDay, setsOfEntry,
} from '../db';
import type {
  Exercise, WorkoutPlan, PlanDay, PlanExercise, WorkoutSession, WorkoutExerciseEntry,
} from '../model';
import { MUSCLE_GROUPS } from '../model';
import { esc, fmtDateCN } from './targets';

const WEEKDAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const weekdayLabel = (w: number | null): string =>
  w != null && w >= 1 && w <= 7 ? WEEKDAY_LABELS[w - 1] : '不指定';

async function countSessionSets(sessionId: string): Promise<number> {
  const entries = await byIndex<WorkoutExerciseEntry>('entries', 'sessionId', sessionId);
  let n = 0;
  for (const e of entries) n += (await setsOfEntry(e.id)).length;
  return n;
}

// ---------- 训练列表 ----------

const BODY_PARTS = [
  { part: '胸部+二头', desc: '胸肌 · 二头肌' },
  { part: '背部+三头', desc: '背部 · 三头肌' },
  { part: '肩部', desc: '三角肌' },
];

function openNewWorkoutSheet(): void {
  const now = new Date();
  const opts = BODY_PARTS.map((b, i) =>
    `<button class="btn btn-ghost btn-block" data-part="${i}" style="text-align:left">
       <span class="row-title">${b.part}</span><br>
       <span class="sub">${b.desc}</span><br>
       <span class="muted">自动命名：${esc(defaultTitle(b.part, now))}</span>
     </button>`).join('');
  const node = sheetContent(`<div class="card-title">新建训练</div><p class="sub">选择部位，自动生成训练名称</p><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">${opts}</div>`);
  const close = openSheet(node);
  node.querySelectorAll<HTMLButtonElement>('[data-part]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const part = BODY_PARTS[Number(btn.dataset.part)].part;
      void (async () => {
        const sessionObj = await startBlankSession(defaultTitle(part, new Date()), Date.now());
        close();
        location.hash = `#/workout/${sessionObj.id}`;
      })();
    });
  });
}

export async function renderTraining(root: HTMLElement): Promise<void> {
  const sessions = (await all<WorkoutSession>('sessions'))
    .sort((a, b) => (b.startedAt ?? b.date) - (a.startedAt ?? a.date));
  const inProgress = sessions.filter((s) => s.endedAt == null);
  const finished = sessions.filter((s) => s.endedAt != null);
  const plans = (await all<WorkoutPlan>('plans')).sort((a, b) => a.sortOrder - b.sortOrder);

  root.innerHTML = `
    <div class="card rise">
      <div class="card-title">开始训练</div>
      <div class="row-between" style="gap:10px;margin-top:10px">
        <button class="btn btn-accent" id="new-workout-btn" style="flex:1">＋ 新建训练</button>
        <button class="btn btn-ghost" id="library-btn" style="flex:1">动作库</button>
      </div>
      <p class="sub" style="margin-top:8px">选部位，自动生成训练名称</p>
    </div>
    <div id="inprogress-wrap"></div>
    <div class="card rise">
      <div class="row-between"><span class="card-title">训练计划</span>
      <button class="btn btn-ghost" id="new-plan-btn">＋ 新建计划</button></div>
      <div id="plans-list" style="margin-top:6px"></div>
    </div>
    <div class="card rise">
      <div class="card-title">历史训练</div>
      <div id="history-list"></div>
      <button class="btn btn-ghost btn-block" id="history-more" style="margin-top:10px">加载更多</button>
    </div>`;

  root.querySelector('#new-workout-btn')?.addEventListener('click', openNewWorkoutSheet);
  root.querySelector('#library-btn')?.addEventListener('click', () => { location.hash = '#/library'; });
  root.querySelector('#new-plan-btn')?.addEventListener('click', () => {
    openPlanEditor(null, () => void renderTraining(root));
  });

  // 进行中
  const ipWrap = root.querySelector('#inprogress-wrap') as HTMLElement;
  if (inProgress.length > 0) {
    const card = el('<div class="card rise"><div class="card-title">进行中的训练</div></div>');
    ipWrap.append(card);
    for (const s of inProgress) {
      const n = await countSessionSets(s.id);
      const row = el(`<button class="list-row" type="button" style="width:100%;text-align:left">
        <span class="row-main"><span class="row-title">${esc(s.title)}</span>
        <span class="row-sub">${fmtDateCN(s.date)} · 共 ${n} 组 · 进行中</span></span>
        <span class="row-value accent">继续 ›</span></button>`);
      row.addEventListener('click', () => { location.hash = `#/workout/${s.id}`; });
      card.append(row);
    }
  }

  // 计划列表
  const plansList = root.querySelector('#plans-list') as HTMLElement;
  if (plans.length === 0) {
    plansList.append(el('<p class="muted">暂无计划，点击右上角新建（计划只是模板，开始训练后互不影响）。</p>'));
  } else {
    for (const p of plans) {
      const days = await byIndex<PlanDay>('planDays', 'planId', p.id);
      const row = el(`<button class="list-row" type="button" style="width:100%;text-align:left">
        <span class="row-main"><span class="row-title">${esc(p.name)}</span>
        <span class="row-sub">${days.length} 个训练日${p.goalNote ? ' · ' + esc(p.goalNote) : ''}</span></span>
        <span class="row-value accent">›</span></button>`);
      row.addEventListener('click', () => { location.hash = `#/plan/${p.id}`; });
      plansList.append(row);
    }
  }

  // 历史分页（20 条一页）
  const histList = root.querySelector('#history-list') as HTMLElement;
  const moreBtn = root.querySelector('#history-more') as HTMLElement;
  let histLimit = 20;
  const paintHistory = async (): Promise<void> => {
    histList.innerHTML = '';
    if (finished.length === 0) {
      histList.append(el('<p class="muted">暂无训练记录。完成一次训练后会显示在这里。</p>'));
      moreBtn.style.display = 'none';
      return;
    }
    for (const s of finished.slice(0, histLimit)) {
      const n = await countSessionSets(s.id);
      const row = el(`<button class="list-row" type="button" style="width:100%;text-align:left">
        <span class="row-main"><span class="row-title">${esc(s.title)}</span>
        <span class="row-sub">${fmtDateCN(s.date)} · 共 ${n} 组${s.sourcePlanNameSnapshot ? ' · 来自计划' : ''}</span></span>
        <span class="row-value">›</span></button>`);
      row.addEventListener('click', () => { location.hash = `#/session/${s.id}`; });
      histList.append(row);
    }
    moreBtn.style.display = finished.length > histLimit ? '' : 'none';
  };
  moreBtn.addEventListener('click', () => { histLimit += 20; void paintHistory(); });
  await paintHistory();
}

// ---------- 计划编辑弹层 ----------

function openPlanEditor(existing: WorkoutPlan | null, onSaved: () => void): void {
  const node = sheetContent(`
    <div class="card-title">${existing ? '编辑计划' : '新建计划'}</div>
    <div class="field"><label>计划名称</label>
      <input class="input" id="pe-name" placeholder="如：增肌计划" value="${existing ? esc(existing.name) : ''}"></div>
    <div class="field"><label>目标备注（可选）</label>
      <input class="input" id="pe-goal" placeholder="一句话目标" value="${existing?.goalNote ? esc(existing.goalNote) : ''}"></div>
    <p class="danger" id="pe-err" style="min-height:18px"></p>
    <button class="btn btn-accent btn-block" id="pe-save">保存</button>`);
  const close = openSheet(node);
  const nameEl = node.querySelector<HTMLInputElement>('#pe-name')!;
  const goalEl = node.querySelector<HTMLInputElement>('#pe-goal')!;
  const errEl = node.querySelector<HTMLElement>('#pe-err')!;
  node.querySelector('#pe-save')?.addEventListener('click', () => {
    const name = nameEl.value.trim();
    if (!name) { errEl.textContent = '计划名称不能为空'; return; }
    void (async () => {
      const plan: WorkoutPlan = existing ?? {
        id: uid(), name, goalNote: goalEl.value.trim() || null,
        sortOrder: (await all<WorkoutPlan>('plans')).length, createdAt: Date.now(),
      };
      plan.name = name;
      plan.goalNote = goalEl.value.trim() || null;
      await put('plans', plan);
      close();
      onSaved();
    })();
  });
}

// ---------- 计划详情 ----------

export async function renderPlanDetail(root: HTMLElement, planId: string): Promise<void> {
  const plan = await get<WorkoutPlan>('plans', planId);
  root.innerHTML = '';
  if (!plan) {
    root.append(emptyState('🗓️', '计划不存在', '该计划可能已被删除。'));
    const back = el('<button class="btn btn-ghost btn-block" style="margin-top:10px">返回训练</button>');
    back.addEventListener('click', () => { location.hash = '#/training'; });
    root.append(back);
    return;
  }

  const head = el(`<div class="card rise">
    <button class="btn btn-ghost" id="pd-back">‹ 返回</button>
    <div class="card-title" id="pd-name" style="margin-top:6px"></div>
    <p class="sub" id="pd-goal"></p>
    <div class="row-between" style="gap:10px;margin-top:10px">
      <button class="btn btn-ghost" id="pd-editplan" style="flex:1">编辑计划</button>
      <button class="btn btn-danger" id="pd-delplan" style="flex:1">删除计划</button>
    </div></div>
    <div id="pd-days"></div>
    <button class="btn btn-accent btn-block" id="pd-addday">＋ 添加训练日</button>`);
  root.append(head);
  head.querySelector('#pd-back')?.addEventListener('click', () => { location.hash = '#/training'; });

  const paintHead = (): void => {
    head.querySelector('#pd-name')!.textContent = plan.name;
    const g = head.querySelector('#pd-goal') as HTMLElement;
    g.textContent = plan.goalNote ?? '';
    g.style.display = plan.goalNote ? '' : 'none';
  };
  paintHead();

  head.querySelector('#pd-editplan')?.addEventListener('click', () => {
    openPlanEditor(plan, () => { paintHead(); });
  });

  let delArmed = false;
  head.querySelector('#pd-delplan')?.addEventListener('click', (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    if (!delArmed) {
      delArmed = true;
      btn.textContent = '再点一次确认删除（不影响历史记录）';
      return;
    }
    void (async () => {
      const days = await byIndex<PlanDay>('planDays', 'planId', plan.id);
      for (const d of days) {
        const pes = await byIndex<PlanExercise>('planExercises', 'planDayId', d.id);
        for (const pe of pes) await remove('planExercises', pe.id);
        await remove('planDays', d.id);
      }
      await remove('plans', plan.id);
      location.hash = '#/training';
    })();
  });

  const daysWrap = head.querySelector('#pd-days') as HTMLElement;
  const paintDays = async (): Promise<void> => {
    daysWrap.innerHTML = '';
    const days = (await byIndex<PlanDay>('planDays', 'planId', plan.id))
      .sort((a, b) => a.sortOrder - b.sortOrder);
    if (days.length === 0) {
      daysWrap.append(el('<div class="card"><p class="muted">暂无训练日，点击下方添加。</p></div>'));
      return;
    }
    for (const day of days) {
      const pes = (await byIndex<PlanExercise>('planExercises', 'planDayId', day.id))
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const card = el(`<div class="card rise">
        <div class="row-between"><span class="card-title"></span>
          <span class="badge"></span></div>
        <div class="pd-exs" style="margin-top:6px"></div>
        <div class="row-between" style="gap:10px;margin-top:10px">
          <button class="btn btn-accent pd-start" style="flex:1">开始训练</button>
          <button class="btn btn-ghost pd-edit" style="flex:1">编辑训练日</button>
        </div></div>`);
      card.querySelector('.card-title')!.textContent = day.name;
      const badge = card.querySelector('.badge') as HTMLElement;
      badge.textContent = day.isRestDay ? '休息日' : weekdayLabel(day.weekday);
      const exWrap = card.querySelector('.pd-exs') as HTMLElement;
      if (day.isRestDay) {
        exWrap.append(el('<p class="muted">休息日，不安排动作。</p>'));
        card.querySelector('.pd-start')?.remove();
      } else if (pes.length === 0) {
        exWrap.append(el('<p class="muted">暂无动作，点「编辑训练日」添加。</p>'));
      } else {
        for (const pe of pes) {
          const reps = pe.targetRepsMin != null
            ? `${pe.targetRepsMin}–${pe.targetRepsMax ?? pe.targetRepsMin} 次` : '次数不限';
          const bits = [`目标 ${pe.targetSets} 组 · ${reps}`];
          if (pe.targetWeightKg != null) bits.push(`${fmt(pe.targetWeightKg)}kg`);
          if (pe.restSeconds != null) bits.push(`休息 ${pe.restSeconds}s`);
          const row = el(`<button class="list-row" type="button" style="width:100%;text-align:left">
            <span class="row-main"><span class="row-title">${esc(pe.exerciseNameSnapshot)}</span>
            <span class="row-sub">${pe.primaryMuscleSnapshot} · ${bits.join(' · ')}</span></span>
            <span class="row-value">›</span></button>`);
          row.addEventListener('click', () => openPlanExerciseEditor(pe, () => void paintDays()));
          exWrap.append(row);
        }
      }
      card.querySelector('.pd-start')?.addEventListener('click', () => {
        void (async () => {
          const startedSession = await startFromPlanDay(day.id, plan.name, Date.now());
          location.hash = `#/workout/${startedSession.id}`;
        })();
      });
      card.querySelector('.pd-edit')?.addEventListener('click', () => openDayEditor(day, () => void paintDays()));
      daysWrap.append(card);
    }
  };
  await paintDays();

  head.querySelector('#pd-addday')?.addEventListener('click', () => {
    void (async () => {
      const days = await byIndex<PlanDay>('planDays', 'planId', plan.id);
      const day: PlanDay = {
        id: uid(), name: `训练日 ${days.length + 1}`, sortOrder: days.length,
        isRestDay: false, weekday: null, planId: plan.id,
      };
      await put('planDays', day);
      await paintDays();
      openDayEditor(day, () => void paintDays());
    })();
  });
}

// ---------- 训练日编辑弹层 ----------

function openDayEditor(day: PlanDay, onSaved: () => void): void {
  const node = sheetContent(`
    <div class="card-title">编辑训练日</div>
    <div class="field"><label>训练日名称</label><input class="input" id="de-name"></div>
    <label class="switch-row"><span>休息日</span><input type="checkbox" class="switch" id="de-rest"></label>
    <div class="field"><label>星期</label>
      <select class="input" id="de-weekday">
        <option value="">不指定</option>
        ${WEEKDAY_LABELS.map((l, i) => `<option value="${i + 1}">${l}</option>`).join('')}
      </select></div>
    <div class="card-title" style="margin-top:12px">动作</div>
    <div id="de-exs"></div>
    <button class="btn btn-ghost btn-block" id="de-addex" style="margin-top:8px">＋ 添加动作</button>
    <p class="danger" id="de-err" style="min-height:18px"></p>
    <button class="btn btn-accent btn-block" id="de-save">保存</button>
    <button class="btn btn-danger btn-block" id="de-del" style="margin-top:8px">删除此训练日</button>`);
  const close = openSheet(node);
  const nameEl = node.querySelector<HTMLInputElement>('#de-name')!;
  const restEl = node.querySelector<HTMLInputElement>('#de-rest')!;
  const weekdayEl = node.querySelector<HTMLSelectElement>('#de-weekday')!;
  const errEl = node.querySelector<HTMLElement>('#de-err')!;
  nameEl.value = day.name;
  restEl.checked = day.isRestDay;
  weekdayEl.value = day.weekday != null ? String(day.weekday) : '';

  const exWrap = node.querySelector('#de-exs') as HTMLElement;
  const paintExercises = async (): Promise<void> => {
    exWrap.innerHTML = '';
    const pes = (await byIndex<PlanExercise>('planExercises', 'planDayId', day.id))
      .sort((a, b) => a.sortOrder - b.sortOrder);
    if (pes.length === 0) {
      exWrap.append(el('<p class="muted">暂无动作。</p>'));
      return;
    }
    pes.forEach((pe, idx) => {
      const row = el(`<div class="list-row">
        <span class="row-main"><span class="row-title"></span>
        <span class="row-sub">${pe.primaryMuscleSnapshot} · 目标 ${pe.targetSets} 组</span></span>
        <button class="btn btn-ghost de-up" type="button">↑</button>
        <button class="btn btn-ghost de-down" type="button">↓</button>
        <button class="btn btn-danger de-del" type="button">删</button></div>`);
      row.querySelector('.row-title')!.textContent = pe.exerciseNameSnapshot;
      row.querySelector('.de-up')?.addEventListener('click', () => {
        if (idx === 0) return;
        void (async () => {
          const other = pes[idx - 1];
          const t = pe.sortOrder; pe.sortOrder = other.sortOrder; other.sortOrder = t;
          await put('planExercises', pe); await put('planExercises', other);
          await paintExercises();
        })();
      });
      row.querySelector('.de-down')?.addEventListener('click', () => {
        if (idx === pes.length - 1) return;
        void (async () => {
          const other = pes[idx + 1];
          const t = pe.sortOrder; pe.sortOrder = other.sortOrder; other.sortOrder = t;
          await put('planExercises', pe); await put('planExercises', other);
          await paintExercises();
        })();
      });
      row.querySelector('.de-del')?.addEventListener('click', () => {
        void (async () => {
          await remove('planExercises', pe.id);
          const rest = (await byIndex<PlanExercise>('planExercises', 'planDayId', day.id))
            .sort((a, b) => a.sortOrder - b.sortOrder);
          for (let i = 0; i < rest.length; i++) { rest[i].sortOrder = i; await put('planExercises', rest[i]); }
          await paintExercises();
        })();
      });
      row.querySelector('.row-main')?.addEventListener('click', () => {
        openPlanExerciseEditor(pe, () => void paintExercises());
      });
      exWrap.append(row);
    });
  };
  void paintExercises();

  node.querySelector('#de-addex')?.addEventListener('click', () => {
    openExercisePicker((ex) => {
      void (async () => {
        const pes = await byIndex<PlanExercise>('planExercises', 'planDayId', day.id);
        const pe: PlanExercise = {
          id: uid(), exerciseID: ex.id, exerciseNameSnapshot: ex.name,
          primaryMuscleSnapshot: ex.primaryMuscle, targetSets: 3,
          targetRepsMin: null, targetRepsMax: null, targetWeightKg: null,
          restSeconds: null, notes: null, sortOrder: pes.length, planDayId: day.id,
        };
        await put('planExercises', pe);
        await paintExercises();
      })();
    });
  });

  node.querySelector('#de-save')?.addEventListener('click', () => {
    const name = nameEl.value.trim();
    if (!name) { errEl.textContent = '训练日名称不能为空'; return; }
    void (async () => {
      day.name = name;
      day.isRestDay = restEl.checked;
      day.weekday = weekdayEl.value ? Number(weekdayEl.value) : null;
      await put('planDays', day);
      close();
      onSaved();
    })();
  });

  let delArmed = false;
  node.querySelector('#de-del')?.addEventListener('click', (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    if (!delArmed) { delArmed = true; btn.textContent = '再点一次确认删除'; return; }
    void (async () => {
      const pes = await byIndex<PlanExercise>('planExercises', 'planDayId', day.id);
      for (const pe of pes) await remove('planExercises', pe.id);
      await remove('planDays', day.id);
      close();
      onSaved();
    })();
  });
}

function openPlanExerciseEditor(pe: PlanExercise, onSaved: () => void): void {
  const node = sheetContent(`
    <div class="card-title">配置动作</div>
    <p class="sub">${esc(pe.exerciseNameSnapshot)} · ${esc(pe.primaryMuscleSnapshot)}</p>
    <div class="field"><label>目标组数</label><input class="input" id="px-sets" type="number" inputmode="numeric" min="1" max="20"></div>
    <label class="switch-row"><span>设置次数范围</span><input type="checkbox" class="switch" id="px-hasreps"></label>
    <div id="px-reps" style="display:none">
      <div class="field"><label>最少次数</label><input class="input" id="px-min" type="number" inputmode="numeric" min="1"></div>
      <div class="field"><label>最多次数</label><input class="input" id="px-max" type="number" inputmode="numeric" min="1"></div>
    </div>
    <label class="switch-row"><span>设置目标重量</span><input type="checkbox" class="switch" id="px-hasw"></label>
    <div class="field" id="px-wfield" style="display:none"><label>目标重量 kg</label><input class="input" id="px-weight" inputmode="decimal"></div>
    <label class="switch-row"><span>设置组间休息</span><input type="checkbox" class="switch" id="px-hasr"></label>
    <div class="field" id="px-rfield" style="display:none"><label>休息秒数</label><input class="input" id="px-rest" inputmode="numeric"></div>
    <div class="field"><label>备注（可选）</label><input class="input" id="px-notes"></div>
    <button class="btn btn-accent btn-block" id="px-save">保存</button>`);
  const close = openSheet(node);
  const q = <T extends HTMLElement = HTMLElement>(sel: string) => node.querySelector<T>(sel)!;
  q<HTMLInputElement>('#px-sets').value = String(pe.targetSets);
  const hasReps = q<HTMLInputElement>('#px-hasreps');
  hasReps.checked = pe.targetRepsMin != null;
  q<HTMLInputElement>('#px-min').value = String(pe.targetRepsMin ?? 8);
  q<HTMLInputElement>('#px-max').value = String(pe.targetRepsMax ?? 12);
  const hasW = q<HTMLInputElement>('#px-hasw');
  hasW.checked = pe.targetWeightKg != null;
  q<HTMLInputElement>('#px-weight').value = pe.targetWeightKg != null ? fmt(pe.targetWeightKg) : '';
  const hasR = q<HTMLInputElement>('#px-hasr');
  hasR.checked = pe.restSeconds != null;
  q<HTMLInputElement>('#px-rest').value = pe.restSeconds != null ? String(pe.restSeconds) : '';
  q<HTMLInputElement>('#px-notes').value = pe.notes ?? '';
  const sync = (): void => {
    q('#px-reps').style.display = hasReps.checked ? '' : 'none';
    q('#px-wfield').style.display = hasW.checked ? '' : 'none';
    q('#px-rfield').style.display = hasR.checked ? '' : 'none';
  };
  hasReps.addEventListener('change', sync);
  hasW.addEventListener('change', sync);
  hasR.addEventListener('change', sync);
  sync();

  q('#px-save').addEventListener('click', () => {
    void (async () => {
      pe.targetSets = Math.max(1, Math.round(Number(q<HTMLInputElement>('#px-sets').value) || 1));
      if (hasReps.checked) {
        const lo = Math.max(1, Math.round(Number(q<HTMLInputElement>('#px-min').value) || 1));
        const hi = Math.max(lo, Math.round(Number(q<HTMLInputElement>('#px-max').value) || lo));
        pe.targetRepsMin = lo; pe.targetRepsMax = hi;
      } else { pe.targetRepsMin = null; pe.targetRepsMax = null; }
      const w = parseFloat(q<HTMLInputElement>('#px-weight').value);
      pe.targetWeightKg = hasW.checked && Number.isFinite(w) ? w : null;
      const r = parseInt(q<HTMLInputElement>('#px-rest').value, 10);
      pe.restSeconds = hasR.checked && Number.isFinite(r) ? r : null;
      const notes = q<HTMLInputElement>('#px-notes').value.trim();
      pe.notes = notes || null;
      await put('planExercises', pe);
      close();
      onSaved();
    })();
  });
}

// ---------- 动作选择弹层 ----------

function openExercisePicker(onPick: (ex: Exercise) => void): void {
  const node = sheetContent(`
    <div class="card-title">选择动作</div>
    <div class="field"><input class="input" id="pk-search" placeholder="搜索动作或肌群" autocomplete="off"></div>
    <div id="pk-list" style="max-height:52dvh;overflow-y:auto"></div>`);
  const close = openSheet(node);
  const listEl = node.querySelector<HTMLElement>('#pk-list')!;
  const searchEl = node.querySelector<HTMLInputElement>('#pk-search')!;
  const paint = async (): Promise<void> => {
    const kw = searchEl.value.trim().toLowerCase();
    const exs = (await all<Exercise>('exercises'))
      .filter((e) => !kw || e.name.toLowerCase().includes(kw) || e.primaryMuscle.toLowerCase().includes(kw))
      .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
    listEl.innerHTML = '';
    for (const ex of exs) {
      const row = el(`<button class="list-row" type="button" style="width:100%;text-align:left">
        <span class="row-main"><span class="row-title">${esc(ex.name)}${ex.isCustom ? ' <span class="badge">自定义</span>' : ''}</span>
        <span class="row-sub">${esc(ex.primaryMuscle)}${ex.equipment ? ' · ' + esc(ex.equipment) : ''}</span></span>
        <span class="row-value accent">＋</span></button>`);
      row.addEventListener('click', () => {
        void blurActiveInput().then(() => { close(); onPick(ex); });
      });
      listEl.append(row);
    }
    if (exs.length === 0) listEl.append(el('<p class="muted">没有匹配的动作</p>'));
  };
  searchEl.addEventListener('input', () => void paint());
  void paint();
}

// ---------- 动作库 ----------

export async function renderExerciseLibrary(root: HTMLElement): Promise<void> {
  root.innerHTML = `
    <div class="card rise">
      <div class="row-between"><span class="card-title">动作库</span>
      <button class="btn btn-accent" id="lib-new">＋ 新建动作</button></div>
      <div class="field" style="margin-top:10px"><input class="input" id="lib-search" placeholder="搜索动作或肌群" autocomplete="off"></div>
    </div>
    <div id="lib-list"></div>
    <button class="btn btn-ghost btn-block" id="lib-back">‹ 返回训练</button>`;

  const listRoot = root.querySelector('#lib-list') as HTMLElement;
  const searchEl = root.querySelector<HTMLInputElement>('#lib-search')!;

  const paint = async (): Promise<void> => {
    const kw = searchEl.value.trim().toLowerCase();
    const exs = await all<Exercise>('exercises');
    listRoot.innerHTML = '';
    let any = false;
    for (const muscle of MUSCLE_GROUPS) {
      const items = exs
        .filter((e) => e.primaryMuscle === muscle && (!kw || e.name.toLowerCase().includes(kw) || e.primaryMuscle.toLowerCase().includes(kw)))
        .sort((a, b) => a.name.localeCompare(b.name, 'zh'));
      if (items.length === 0) continue;
      any = true;
      const sec = el(`<div class="card rise"><div class="card-title">${esc(muscle)}</div></div>`);
      for (const ex of items) {
        const row = el(`<div class="list-row">
          <span class="row-main lib-main" style="cursor:pointer"><span class="row-title">${esc(ex.name)}${ex.isCustom ? ' <span class="badge">自定义</span>' : ''}</span>
          <span class="row-sub">${ex.equipment ? esc(ex.equipment) : '　'}</span></span>
          <button class="btn btn-ghost lib-chart" type="button">曲线</button></div>`);
        row.querySelector('.lib-main')?.addEventListener('click', () => {
          void blurActiveInput().then(() => openExerciseEditor(ex, () => void paint()));
        });
        row.querySelector('.lib-chart')?.addEventListener('click', () => {
          void blurActiveInput().then(() => { location.hash = `#/history/${ex.id}`; });
        });
        sec.append(row);
      }
      listRoot.append(sec);
    }
    if (!any) listRoot.append(emptyState('🔍', '没有匹配的动作', '换个关键词，或新建一个自定义动作。'));
  };
  searchEl.addEventListener('input', () => void paint());
  root.querySelector('#lib-new')?.addEventListener('click', () => {
    void blurActiveInput().then(() => openExerciseEditor(null, () => void paint()));
  });
  root.querySelector('#lib-back')?.addEventListener('click', () => { location.hash = '#/training'; });
  await paint();
}

function openExerciseEditor(existing: Exercise | null, onSaved: () => void): void {
  const muscleOpts = MUSCLE_GROUPS.map((m) =>
    `<option value="${esc(m)}"${existing?.primaryMuscle === m ? ' selected' : ''}>${esc(m)}</option>`).join('');
  const node = sheetContent(`
    <div class="card-title">${existing ? '编辑动作' : '新建动作'}</div>
    <div class="field"><label>动作名称</label><input class="input" id="ex-name"></div>
    <div class="field"><label>主要肌群</label><select class="input" id="ex-muscle">${muscleOpts}</select></div>
    <div class="field"><label>辅助肌群（多个用、分隔）</label><input class="input" id="ex-secondary"></div>
    <div class="field"><label>器械（可选）</label><input class="input" id="ex-equip"></div>
    <div class="field"><label>类型（可选）</label><input class="input" id="ex-type"></div>
    <div class="field"><label>备注（可选）</label><input class="input" id="ex-notes"></div>
    <p class="danger" id="ex-err" style="min-height:18px"></p>
    <button class="btn btn-accent btn-block" id="ex-save">保存</button>
    ${existing ? '<button class="btn btn-danger btn-block" id="ex-del" style="margin-top:8px">删除此动作</button><p class="muted">删除后，历史训练中的该动作快照仍会保留。</p>' : ''}`);
  const close = openSheet(node);
  const q = <T extends HTMLElement = HTMLElement>(sel: string) => node.querySelector<T>(sel)!;
  if (existing) {
    q<HTMLInputElement>('#ex-name').value = existing.name;
    q<HTMLInputElement>('#ex-secondary').value = existing.secondaryMuscles.join('、');
    q<HTMLInputElement>('#ex-equip').value = existing.equipment ?? '';
    q<HTMLInputElement>('#ex-type').value = existing.exerciseType ?? '';
    q<HTMLInputElement>('#ex-notes').value = existing.notes ?? '';
  }
  q('#ex-save').addEventListener('click', () => {
    const name = q<HTMLInputElement>('#ex-name').value.trim();
    if (!name) { q('#ex-err').textContent = '动作名称不能为空'; return; }
    void (async () => {
      const secondary = q<HTMLInputElement>('#ex-secondary').value
        .split('、').map((s) => s.trim()).filter(Boolean);
      const ex: Exercise = existing ?? {
        id: uid(), name, primaryMuscle: '', secondaryMuscles: [], equipment: null,
        exerciseType: null, notes: null, isCustom: true, createdAt: Date.now(),
      };
      ex.name = name;
      ex.primaryMuscle = q<HTMLSelectElement>('#ex-muscle').value;
      ex.secondaryMuscles = secondary;
      ex.equipment = q<HTMLInputElement>('#ex-equip').value.trim() || null;
      ex.exerciseType = q<HTMLInputElement>('#ex-type').value.trim() || null;
      ex.notes = q<HTMLInputElement>('#ex-notes').value.trim() || null;
      await put('exercises', ex);
      close();
      onSaved();
    })();
  });
  let delArmed = false;
  q('#ex-del')?.addEventListener('click', (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    if (!delArmed) { delArmed = true; btn.textContent = '再点一次确认删除'; return; }
    void (async () => {
      if (existing) await remove('exercises', existing.id);
      close();
      onSaved();
    })();
  });
}
