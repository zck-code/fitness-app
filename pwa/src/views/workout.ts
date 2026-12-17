import {
  addExerciseToSession,
  byIndex,
  completeExercise,
  finishSession,
  get,
  lastPerformanceSets,
  logSet,
  put,
  remove,
  setsOfEntry,
} from '../db';
import { el, emptyState, openSheet, sheetContent, startTicker } from '../components';
import { fmt, formatClock } from '../calc';
import { esc, fmtDateCN } from './targets';
import type { Exercise, WorkoutExerciseEntry, WorkoutSession, WorkoutSet } from '../model';

type Stop = () => void;

interface CardOpts {
  sessionFinished: boolean;
  onChanged: () => Promise<void>;
}

function entryDuration(entry: WorkoutExerciseEntry, sets: WorkoutSet[]): number | null {
  if (!entry.completedAt) return null;
  const firstRecorded = sets.map((s) => s.recordedAt).filter((v): v is number => v != null).sort((a, b) => a - b)[0];
  const start = entry.startedAt ?? firstRecorded ?? null;
  if (start == null || entry.completedAt <= start) return null;
  return Math.floor((entry.completedAt - start) / 1000);
}

function setTagText(index: number, set: WorkoutSet): string {
  return `${index + 1}. ${fmt(set.weightKg)}kg×${set.reps}` + (set.restSecondsBefore != null ? ` · 休${set.restSecondsBefore}秒` : '');
}

async function openSetEditor(set: WorkoutSet, onChanged: () => Promise<void>): Promise<void> {
  const wrap = el(
    `<div>
      <div class="card-title">修改本组</div>
      ${set.restSecondsBefore != null ? `<div class="sub timer-text">本组前组间休息 ${formatClock(set.restSecondsBefore)}（${set.restSecondsBefore} 秒）</div>` : ''}
      <div class="field"><label>重量 kg</label><input class="input w" type="number" inputmode="decimal" step="0.5" min="0" value="${set.weightKg}"></div>
      <div class="field"><label>次数</label><input class="input r" type="number" inputmode="numeric" step="1" min="0" value="${set.reps}"></div>
      <button class="btn btn-accent btn-block save">保存修改</button>
      <button class="btn btn-danger btn-block del" style="margin-top:10px">删除本组</button>
    </div>`,
  );
  const close = openSheet(sheetContent(wrap.outerHTML));
  // sheetContent 复制了 HTML，改在弹层节点上绑定
  const sheet = document.body.querySelector('.sheet:last-of-type') ?? document.body.lastElementChild;
  void sheet;
  const root = document.body.querySelectorAll('.sheet-wrap');
  const scope = (root[root.length - 1] ?? wrap) as HTMLElement;
  const wIn = scope.querySelector('.w') as HTMLInputElement;
  const rIn = scope.querySelector('.r') as HTMLInputElement;
  scope.querySelector('.save')?.addEventListener('click', async () => {
    const w = Math.max(0, Number(wIn.value) || 0);
    const r = Math.max(0, Math.floor(Number(rIn.value) || 0));
    await put('sets', { ...set, weightKg: w, reps: r });
    await close();
    await onChanged();
  });
  scope.querySelector('.del')?.addEventListener('click', async () => {
    await remove('sets', set.id);
    const rest = (await setsOfEntry(set.entryId)).sort((a, b) => a.setIndex - b.setIndex);
    for (let i = 0; i < rest.length; i++) {
      if (rest[i].setIndex !== i) await put('sets', { ...rest[i], setIndex: i });
    }
    await close();
    await onChanged();
  });
}

function confirmModal(message: string, confirmLabel: string, onConfirm: () => Promise<void>): void {
  const node = el(
    `<div class="modal">
      <div style="font-size:15px;line-height:1.5">${esc(message)}</div>
      <button class="btn btn-accent btn-block ok" style="margin-top:14px">${esc(confirmLabel)}</button>
      <button class="btn btn-ghost btn-block cancel" style="margin-top:8px">取消</button>
    </div>`,
  );
  const close = openSheet(node, { centered: true });
  node.querySelector('.ok')?.addEventListener('click', async () => {
    await close();
    await onConfirm();
  });
  node.querySelector('.cancel')?.addEventListener('click', () => void close());
}

/** 单个动作卡片（进行中快速记录 + 已完成锁定态）。 */
export async function renderEntryCard(
  entry: WorkoutExerciseEntry,
  opts: CardOpts,
): Promise<{ node: HTMLElement; stop: Stop }> {
  const stops: Stop[] = [];
  const sets = await setsOfEntry(entry.id);
  const suggestion = entry.isCompleted ? [] : await lastPerformanceSets(entry.exerciseID, entry.exerciseNameSnapshot);
  const last = sets[sets.length - 1];
  let currentWeight = last ? last.weightKg : (suggestion[0]?.weightKg ?? 20);
  let currentReps = last ? (last.reps > 0 ? last.reps : 10) : (suggestion[0]?.reps ?? 10);

  const duration = entryDuration(entry, sets);
  const headerRight = entry.isCompleted
    ? `<span class="badge solid">✓ 已完成</span>`
    : sets.length > 0
      ? `<span class="badge">已记 ${sets.length} 组</span>`
      : '';

  const card = el(
    `<div class="card rise">
      <div class="row-between">
        <div>
          <div style="font-size:16px;font-weight:700">${esc(entry.exerciseNameSnapshot)}</div>
          <div class="sub">${esc(entry.primaryMuscleSnapshot)}</div>
          <div class="sub timer-text act-timer" style="min-height:14px"></div>
        </div>
        <div>${headerRight}</div>
      </div>
      <div class="body-slot"></div>
    </div>`,
  );
  const slot = card.querySelector('.body-slot') as HTMLElement;
  const stop = () => {
    for (const s of stops.splice(0)) s();
  };

  // 动作计时（进行中）
  const timerStart = entry.startedAt ?? sets.find((s) => s.recordedAt != null)?.recordedAt ?? null;
  const timerEl = card.querySelector('.act-timer') as HTMLElement;
  if (!entry.isCompleted && !opts.sessionFinished && timerStart != null) {
    const off = startTicker((now) => {
      timerEl.textContent = `⏱ ${formatClock(Math.max(0, Math.floor((now - timerStart) / 1000)))}`;
    });
    stops.push(off);
  }

  if (entry.isCompleted) {
    const tags = sets.map((s, i) => `<span class="set-tag locked">${esc(setTagText(i, s))}</span>`).join('');
    slot.innerHTML = `
      ${sets.length ? `<div class="set-tags">${tags}</div>` : ''}
      <div class="row-between" style="margin-top:10px">
        <span class="sub">
          ${duration != null ? `<span class="timer-text">用时 ${formatClock(duration)}</span>` : ''}
          ${entry.restSecondsAfter != null ? ` <span class="timer-text">末组后休息 ${entry.restSecondsAfter} 秒</span>` : ''}
        </span>
        <span class="sub">🔒 已锁定</span>
      </div>`;
    return { node: card, stop };
  }

  // —— 未完成：标签（可点改）+ 休息条 + 记录面板 + 完成本动作 ——
  const frag = el('<div></div>');
  if (sets.length === 0 && suggestion[0]) {
    const f = suggestion[0];
    frag.appendChild(el(`<div class="sub" style="margin-bottom:8px">上次第一组 ${fmt(f.weightKg)}kg × ${f.reps} 次，练完点下方记录</div>`));
  }
  if (sets.length > 0) {
    const grid = el('<div class="set-tags"></div>');
    sets.forEach((s, i) => {
      const b = el(`<button class="set-tag">${esc(setTagText(i, s))}</button>`) as HTMLButtonElement;
      b.addEventListener('click', () => void openSetEditor(s, opts.onChanged));
      grid.appendChild(b);
    });
    frag.appendChild(grid);
  }

  // 组间休息条
  const lastRecorded = [...sets].reverse().find((s) => s.recordedAt != null)?.recordedAt ?? null;
  if (!opts.sessionFinished && lastRecorded != null) {
    const target = entry.targetRestSeconds && entry.targetRestSeconds > 0 ? entry.targetRestSeconds : null;
    const banner = el(
      `<div class="rest-banner" style="margin-top:12px">
        <div class="row-between">
          <span class="timer-text rest-now">组间休息 00:00</span>
          <span class="sub">${target != null ? `目标 ${formatClock(target)}` : '练完点记录停表'}</span>
        </div>
        ${target != null ? '<div class="bar" style="margin-top:6px"><div class="bar-fill rest-fill"></div></div>' : ''}
      </div>`,
    );
    const nowEl = banner.querySelector('.rest-now') as HTMLElement;
    const fillEl = banner.querySelector('.rest-fill') as HTMLElement | null;
    const off = startTicker((now) => {
      const elapsed = Math.max(0, Math.floor((now - lastRecorded) / 1000));
      const over = target != null && elapsed > target;
      nowEl.textContent = `组间休息 ${formatClock(elapsed)}${over ? `（已超过目标 ${formatClock(target)}）` : ''}`;
      nowEl.className = `timer-text rest-now ${over ? 'amber' : ''}`;
      if (fillEl && target) {
        fillEl.style.transform = `scaleX(${Math.min(elapsed / target, 1)})`;
        fillEl.classList.toggle('amber-fill', over);
      }
    });
    stops.push(off);
    frag.appendChild(banner);
  }

  // 记录面板
  const logger = el(
    `<div class="logger" style="margin-top:12px">
      <div class="logger-nums">
        <div class="field" style="margin:0">
          <label>重量 kg</label>
          <div class="row-between" style="gap:6px">
            <button class="icon-btn w-minus">−</button>
            <input class="input w-in" type="number" inputmode="decimal" step="0.5" min="0" style="text-align:center">
            <button class="icon-btn w-plus">＋</button>
          </div>
        </div>
        <div class="sub" style="padding-top:22px">×</div>
        <div class="field" style="margin:0">
          <label>次数</label>
          <div class="row-between" style="gap:6px">
            <button class="icon-btn r-minus">−</button>
            <input class="input r-in" type="number" inputmode="numeric" step="1" min="0" style="text-align:center">
            <button class="icon-btn r-plus">＋</button>
          </div>
        </div>
      </div>
      <div class="reps-quick" style="margin-top:10px">${[6, 8, 10, 12, 15].map((r) => `<button class="chip${currentReps === r ? ' on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>
      <button class="btn btn-accent btn-block log-btn" style="margin-top:12px">完成本组并记录（第 ${sets.length + 1} 组）</button>
    </div>`,
  );
  const wIn = logger.querySelector('.w-in') as HTMLInputElement;
  const rIn = logger.querySelector('.r-in') as HTMLInputElement;
  const logBtn = logger.querySelector('.log-btn') as HTMLButtonElement;
  const quickBtns = [...logger.querySelectorAll('.reps-quick .chip')] as HTMLElement[];
  const syncInputs = () => {
    wIn.value = String(currentWeight);
    rIn.value = String(currentReps);
    logBtn.disabled = currentReps <= 0;
    quickBtns.forEach((b) => b.classList.toggle('on', Number(b.dataset.r) === currentReps));
  };
  wIn.addEventListener('input', () => {
    currentWeight = Math.max(0, Number(wIn.value) || 0);
  });
  rIn.addEventListener('input', () => {
    currentReps = Math.max(0, Math.floor(Number(rIn.value) || 0));
    logBtn.disabled = currentReps <= 0;
    quickBtns.forEach((b) => b.classList.toggle('on', Number(b.dataset.r) === currentReps));
  });
  logger.querySelector('.w-minus')?.addEventListener('click', () => {
    currentWeight = Math.max(0, currentWeight - 2.5);
    syncInputs();
  });
  logger.querySelector('.w-plus')?.addEventListener('click', () => {
    currentWeight += 2.5;
    syncInputs();
  });
  logger.querySelector('.r-minus')?.addEventListener('click', () => {
    currentReps = Math.max(0, currentReps - 1);
    syncInputs();
  });
  logger.querySelector('.r-plus')?.addEventListener('click', () => {
    currentReps += 1;
    syncInputs();
  });
  quickBtns.forEach((b) =>
    b.addEventListener('click', () => {
      currentReps = Number(b.dataset.r);
      syncInputs();
    }),
  );
  logBtn.addEventListener('click', async () => {
    if (currentReps <= 0) return;
    const before = sets.length;
    await logSet(entry.id, currentWeight, currentReps, Date.now());
    if (before + 1 < suggestion.length) currentReps = suggestion[before + 1].reps;
    await opts.onChanged();
  });
  syncInputs();
  frag.appendChild(logger);

  // 删最后一组 + 完成本动作
  const footer = el(
    `<div class="row-between" style="margin-top:10px">
      <button class="btn btn-danger del-last" ${sets.length === 0 ? 'disabled' : ''}>删最后一组</button>
      <span class="sub">${sets.length ? '点已记组可修改' : ''}</span>
    </div>`,
  );
  footer.querySelector('.del-last')?.addEventListener('click', async () => {
    const lastSet = sets[sets.length - 1];
    if (!lastSet) return;
    await remove('sets', lastSet.id);
    const rest = await setsOfEntry(entry.id);
    for (let i = 0; i < rest.length; i++) {
      if (rest[i].setIndex !== i) await put('sets', { ...rest[i], setIndex: i });
    }
    await opts.onChanged();
  });
  frag.appendChild(footer);

  if (!opts.sessionFinished) {
    const done = el(
      `<button class="btn btn-block complete-btn" style="margin-top:12px;border:1px solid var(--accent);color:var(--accent)" ${sets.length === 0 ? 'disabled' : ''}>⚑ 完成本动作</button>`,
    ) as HTMLButtonElement;
    done.addEventListener('click', () => {
      confirmModal('完成本动作？完成后该动作不可再修改，计时器将停止并定格用时。', '完成本动作', async () => {
        await completeExercise(entry.id, Date.now());
        await opts.onChanged();
      });
    });
    frag.appendChild(done);
  }

  slot.appendChild(frag);
  return { node: card, stop };
}

async function loadEntries(sessionId: string): Promise<WorkoutExerciseEntry[]> {
  const entries = await byIndex<WorkoutExerciseEntry>('entries', 'sessionId', sessionId);
  return entries.sort((a, b) => a.sortOrder - b.sortOrder);
}

async function sessionGroupsText(session: WorkoutSession): Promise<number> {
  const entries = await loadEntries(session.id);
  let n = 0;
  for (const e of entries) n += (await setsOfEntry(e.id)).length;
  return n;
}

async function openExercisePicker(
  sessionId: string,
  onPicked: () => Promise<void>,
): Promise<void> {
  const exercises = (await byIndex<Exercise>('exercises', 'name', undefined as never)).length
    ? []
    : [];
  void exercises;
  const all = (await import('../db')).all<Exercise>('exercises');
  const list = [...(await all)].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  const rows = list
    .map(
      (e) =>
        `<button class="list-row pick" data-id="${e.id}" style="width:100%;text-align:left;background:none;border:none;border-bottom:1px solid var(--stroke);cursor:pointer">
          <span class="row-main"><span class="row-title">${esc(e.name)}</span><span class="row-sub">${esc(e.primaryMuscle)}${e.equipment ? ` · ${esc(e.equipment)}` : ''}</span></span>
        </button>`,
    )
    .join('');
  const wrap = el(`<div><div class="card-title">添加动作</div><div class="pick-list" style="max-height:55vh;overflow:auto">${rows}</div></div>`);
  const close = openSheet(sheetContent(wrap.outerHTML));
  const sheetRoot = document.body.querySelectorAll('.sheet-wrap');
  const scope = (sheetRoot[sheetRoot.length - 1] ?? wrap) as HTMLElement;
  scope.querySelectorAll('.pick').forEach((b) => {
    b.addEventListener('click', async () => {
      const ex = list.find((x) => x.id === (b as HTMLElement).dataset.id);
      if (!ex) return;
      await addExerciseToSession(sessionId, ex, Date.now());
      await close();
      await onPicked();
    });
  });
}

export function renderActiveWorkout(root: HTMLElement, sessionId: string): void {
  void paint(root, sessionId);
}

async function paint(root: HTMLElement, sessionId: string): Promise<void> {
  const session = (await get<WorkoutSession>('sessions', sessionId)) ?? null;
  root.innerHTML = '';
  if (!session) {
    root.appendChild(emptyState('🏋️', '训练不存在', '这条进行中训练可能已被删除。'));
    return;
  }
  const stops: Stop[] = [];
  const stopAll = () => {
    for (const s of stops.splice(0)) s();
  };

  const header = el(
    `<div class="card">
      <input class="title-input" value="${esc(session.title)}" style="font-size:19px;font-weight:800;background:none;border:none;color:var(--text);width:100%;font-family:inherit">
      <div class="sub" style="margin-top:6px">⏱ <span class="elapsed timer-text">00:00:00</span> · <span class="groups-count"></span></div>
      <div class="sub" style="margin-top:2px">自动保存 · 退出后可继续训练</div>
    </div>`,
  );
  root.appendChild(header);
  const titleIn = header.querySelector('.title-input') as HTMLInputElement;
  titleIn.addEventListener('change', async () => {
    const t = titleIn.value.trim();
    if (t && t !== session.title) {
      session.title = t;
      await put('sessions', session);
    }
  });
  const elapsedEl = header.querySelector('.elapsed') as HTMLElement;
  const off = startTicker((now) => {
    const secs = Math.max(0, Math.floor((now - session.startedAt) / 1000));
    elapsedEl.textContent = `${String(Math.floor(secs / 3600)).padStart(2, '0')}:${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  });
  stops.push(off);

  const listBox = el('<div></div>');
  root.appendChild(listBox);

  const repaint = async (): Promise<void> => {
    stopAll();
    // 头部 ticker 重新注册
    stops.push(
      startTicker((now) => {
        const secs = Math.max(0, Math.floor((now - session.startedAt) / 1000));
        elapsedEl.textContent = `${String(Math.floor(secs / 3600)).padStart(2, '0')}:${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
      }),
    );
    listBox.innerHTML = '';
    const entries = await loadEntries(session.id);
    const groupsEl = header.querySelector('.groups-count') as HTMLElement;
    let total = 0;
    if (entries.length === 0) {
      listBox.appendChild(emptyState('🏋️', '还没有动作', '点击下方「添加动作」，选一个预置或自定义动作开始练。'));
    }
    for (const entry of entries) {
      const rendered = await renderEntryCard(entry, {
        sessionFinished: false,
        onChanged: repaint,
      });
      stops.push(rendered.stop);
      total += (await setsOfEntry(entry.id)).length;
      listBox.appendChild(rendered.node);
    }
    groupsEl.textContent = `已记 ${total} 组`;
  };

  const actions = el(
    `<div style="display:grid;gap:10px;margin-top:4px">
      <button class="btn btn-ghost btn-block add-ex">添加动作</button>
      <button class="btn btn-accent btn-block finish-btn">完成训练</button>
    </div>`,
  );
  actions.querySelector('.add-ex')?.addEventListener('click', () => void openExercisePicker(session.id, repaint));
  actions.querySelector('.finish-btn')?.addEventListener('click', () => {
    confirmModal('完成本次训练？未填写的组将被移除。', '完成训练', async () => {
      await finishSession(session.id, Date.now());
      location.hash = '#/training';
    });
  });
  root.appendChild(actions);

  await repaint();
}

export function renderSessionDetail(root: HTMLElement, sessionId: string): void {
  void paintDetail(root, sessionId);
}

async function paintDetail(root: HTMLElement, sessionId: string): Promise<void> {
  const session = (await get<WorkoutSession>('sessions', sessionId)) ?? null;
  root.innerHTML = '';
  if (!session) {
    root.appendChild(emptyState('📋', '记录不存在', '这条训练记录可能已被删除。'));
    return;
  }
  const stops: Stop[] = [];
  const stopAll = () => {
    for (const s of stops.splice(0)) s();
  };

  const back = el(`<button class="btn btn-ghost" style="margin-bottom:10px">← 返回训练列表</button>`);
  back.addEventListener('click', () => {
    location.hash = '#/training';
  });
  root.appendChild(back);

  const header = el(
    `<div class="card">
      <div style="font-size:20px;font-weight:800">${esc(session.title)}</div>
      ${session.sourcePlanNameSnapshot ? `<div class="sub" style="margin-top:4px">来源：${esc(session.sourcePlanNameSnapshot)}${session.sourcePlanDayNameSnapshot ? ` · ${esc(session.sourcePlanDayNameSnapshot)}` : ''}</div>` : ''}
      <div class="sub" style="margin-top:8px">📅 ${fmtDateCN(session.date)} · ⏱ ${session.durationSeconds != null ? formatClock(session.durationSeconds) : '—'} · <span class="groups-count"></span></div>
    </div>`,
  );
  root.appendChild(header);

  const listBox = el('<div></div>');
  root.appendChild(listBox);

  const repaint = async (): Promise<void> => {
    stopAll();
    listBox.innerHTML = '';
    const entries = await loadEntries(session.id);
    let total = 0;
    if (entries.length === 0) {
      listBox.appendChild(emptyState('🏋️', '暂无已记录组数', '这条训练未记录有效组。'));
    }
    for (const entry of entries) {
      const rendered = await renderEntryCard(entry, {
        sessionFinished: session.endedAt != null,
        onChanged: repaint,
      });
      stops.push(rendered.stop);
      total += (await setsOfEntry(entry.id)).length;
      listBox.appendChild(rendered.node);
    }
    (header.querySelector('.groups-count') as HTMLElement).textContent = `共 ${total} 组`;
  };

  if (session.endedAt == null) {
    const cont = el(`<button class="btn btn-accent btn-block" style="margin-top:12px">继续训练</button>`);
    cont.addEventListener('click', () => {
      location.hash = `#/workout/${session.id}`;
    });
    root.appendChild(cont);
  }

  let armed = false;
  const del = el(`<button class="btn btn-danger btn-block" style="margin-top:12px">🗑 删除此条训练记录</button>`);
  del.addEventListener('click', async () => {
    if (!armed) {
      armed = true;
      del.textContent = '再点一次确认删除';
      setTimeout(() => {
        armed = false;
        del.textContent = '🗑 删除此条训练记录';
      }, 3000);
      return;
    }
    const entries = await loadEntries(session.id);
    for (const e of entries) {
      for (const s of await setsOfEntry(e.id)) await remove('sets', s.id);
      await remove('entries', e.id);
    }
    await remove('sessions', session.id);
    location.hash = '#/training';
  });
  root.appendChild(del);

  await repaint();
}

export { sessionGroupsText };
