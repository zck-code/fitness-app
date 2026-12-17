import { all, byIndex, currentSettings, put, remove } from '../db';
import type { BodyMeasurement, UserSettings, WorkoutExerciseEntry, WorkoutSession, WorkoutSet } from '../model';
import { fmt, isInconsistent } from '../calc';
import { el, emptyState } from '../components';
import { resolveTargets, fmtDateCN, esc } from './targets';

function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '未知';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function numOrNull(raw: string): number | null {
  const t = raw.trim();
  if (t === '') return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export function renderProfile(root: HTMLElement): void {
  void paint(root);
}

async function paint(root: HTMLElement): Promise<void> {
  let settings = await currentSettings();
  const weights = await byIndex<BodyMeasurement>('measurements', 'metricRaw', 'weight');
  weights.sort((a, b) => b.date - a.date);
  const latestWeight = weights[0];
  const sessions = await all<WorkoutSession>('sessions');
  const inProgress = sessions
    .filter((s) => s.endedAt == null)
    .sort((a, b) => b.startedAt - a.startedAt);

  root.innerHTML = '';
  const wrap = el(`<div class="rise">
    <div class="card">
      <div class="card-title">个人资料</div>
      <div class="field"><span>身高（cm）</span><input class="input" id="pf-height" inputmode="decimal" placeholder="如 175"></div>
      <div class="field"><span>年龄</span><input class="input" id="pf-age" inputmode="numeric" placeholder="如 28"></div>
      <div class="field"><span>训练目标</span><input class="input" id="pf-goal" placeholder="如 增肌"></div>
      <button class="btn btn-accent btn-block" id="pf-save-profile">保存资料</button>
      <div class="sub muted" id="pf-profile-saved" style="display:none">已保存</div>
    </div>

    <div class="card" id="pf-weight-card" role="button">
      <div class="row-between"><span class="card-title" style="margin:0">当前体重</span><span class="accent">›</span></div>
      <div class="row-value" id="pf-weight-value"></div>
      <div class="sub muted" id="pf-weight-date"></div>
    </div>

    <div class="card">
      <div class="card-title">营养目标</div>
      <div class="seg" id="pf-mode-seg">
        <button data-mode="autoByWeight">按体重自动</button>
        <button data-mode="manual">手动设置</button>
      </div>
      <div class="field"><span>总热量目标（kcal）</span><input class="input" id="pf-cal" inputmode="decimal"></div>
      <div id="pf-manual-fields" style="display:none">
        <div class="field"><span>手动热量（kcal，可空）</span><input class="input" id="pf-mcal" inputmode="decimal" placeholder="空则用总热量"></div>
        <div class="field"><span>蛋白质（g）</span><input class="input" id="pf-mp" inputmode="decimal"></div>
        <div class="field"><span>碳水（g）</span><input class="input" id="pf-mc" inputmode="decimal"></div>
        <div class="field"><span>脂肪（g）</span><input class="input" id="pf-mf" inputmode="decimal"></div>
      </div>
      <div class="sub" id="pf-preview"></div>
      <div class="sub amber" id="pf-warn" style="display:none"></div>
      <button class="btn btn-accent btn-block" id="pf-save-targets">保存营养目标</button>
    </div>

    <div class="card">
      <div class="card-title">快捷入口</div>
      <div class="list-row" id="pf-go-training" role="button"><div class="row-main"><div class="row-title">训练</div></div><span class="muted">›</span></div>
      <div class="list-row" id="pf-go-diet" role="button"><div class="row-main"><div class="row-title">饮食</div></div><span class="muted">›</span></div>
    </div>

    <div class="card">
      <div class="card-title">数据与导出</div>
      <div class="row-between"><span class="sub">本地数据大小</span><span id="pf-size">…</span></div>
      <div class="row-between" style="opacity:.55"><span class="sub">导出全部数据（ZIP）</span><span class="badge gray">第三阶段开放</span></div>
      <div class="sub muted">数据只保存在这台设备的浏览器中，不上传服务器；清理浏览器数据会丢失记录。</div>
    </div>

    <div id="pf-inprogress"></div>
    <div class="sub muted" style="text-align:center;padding:8px 0 16px">健身记录 · 本地优先，无账号</div>
  </div>`);
  root.appendChild(wrap);

  const q = <T extends HTMLElement = HTMLElement>(sel: string): T => wrap.querySelector(sel) as T;
  const heightEl = q<HTMLInputElement>('#pf-height');
  const ageEl = q<HTMLInputElement>('#pf-age');
  const goalEl = q<HTMLInputElement>('#pf-goal');
  heightEl.value = settings.heightCm != null ? String(settings.heightCm) : '';
  ageEl.value = settings.age != null ? String(settings.age) : '';
  goalEl.value = settings.trainingGoal ?? '';

  q('#pf-save-profile').addEventListener('click', () => {
    void (async () => {
      settings = {
        ...settings,
        heightCm: numOrNull(heightEl.value),
        age: numOrNull(ageEl.value) != null ? Math.round(numOrNull(ageEl.value) as number) : null,
        trainingGoal: goalEl.value.trim(),
      };
      await put('settings', settings);
      const saved = q('#pf-profile-saved');
      saved.style.display = '';
      window.setTimeout(() => { saved.style.display = 'none'; }, 1500);
    })();
  });

  // 当前体重行 → 身体页
  q('#pf-weight-value').textContent = latestWeight ? `${fmt(latestWeight.value)} kg` : '未记录';
  q('#pf-weight-date').textContent = latestWeight ? fmtDateCN(latestWeight.date) : '点这里去记录体重';
  q('#pf-weight-card').addEventListener('click', () => { location.hash = '#/body'; });
  q('#pf-go-training').addEventListener('click', () => { location.hash = '#/training'; });
  q('#pf-go-diet').addEventListener('click', () => { location.hash = '#/diet'; });

  // 营养目标
  const calEl = q<HTMLInputElement>('#pf-cal');
  const mcalEl = q<HTMLInputElement>('#pf-mcal');
  const mpEl = q<HTMLInputElement>('#pf-mp');
  const mcEl = q<HTMLInputElement>('#pf-mc');
  const mfEl = q<HTMLInputElement>('#pf-mf');
  const manualFields = q('#pf-manual-fields');
  const previewEl = q('#pf-preview');
  const warnEl = q('#pf-warn');
  let mode: string = settings.targetModeRaw === 'manual' ? 'manual' : 'autoByWeight';

  const renderPreview = () => {
    const draft: UserSettings = {
      ...settings,
      targetModeRaw: mode,
      calorieTargetKcal: numOrNull(calEl.value) ?? settings.calorieTargetKcal,
      manualCalorieKcal: numOrNull(mcalEl.value),
      manualProteinG: numOrNull(mpEl.value),
      manualCarbsG: numOrNull(mcEl.value),
      manualFatG: numOrNull(mfEl.value),
    };
    const r = resolveTargets(draft, latestWeight?.value ?? null);
    const parts = [
      `热量 ${fmt(r.calories)} kcal`,
      `蛋白 ${r.protein != null ? fmt(r.protein) + ' g' : '—'}`,
      `碳水 ${r.carbs != null ? fmt(r.carbs) + ' g' : '—'}`,
      `脂肪 ${r.fat != null ? fmt(r.fat) + ' g' : '—'}`,
    ];
    previewEl.textContent = `当前生效：${parts.join(' · ')}`;
    if (mode === 'autoByWeight' && !latestWeight) {
      previewEl.textContent += '（录入体重后自动计算宏量）';
      warnEl.style.display = 'none';
    } else if (r.protein != null && r.carbs != null && r.fat != null && isInconsistent({ calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat })) {
      warnEl.textContent = '提示：宏量按 4/4/9 换算与热量目标不一致，仅提示，不会自动改数值。';
      warnEl.style.display = '';
    } else {
      warnEl.style.display = 'none';
    }
  };

  const paintMode = () => {
    manualFields.style.display = mode === 'manual' ? '' : 'none';
    wrap.querySelectorAll('#pf-mode-seg button').forEach((b) => {
      b.classList.toggle('on', (b as HTMLElement).dataset.mode === mode);
    });
    renderPreview();
  };
  calEl.value = String(settings.calorieTargetKcal);
  mcalEl.value = settings.manualCalorieKcal != null ? String(settings.manualCalorieKcal) : '';
  mpEl.value = settings.manualProteinG != null ? String(settings.manualProteinG) : '';
  mcEl.value = settings.manualCarbsG != null ? String(settings.manualCarbsG) : '';
  mfEl.value = settings.manualFatG != null ? String(settings.manualFatG) : '';
  wrap.querySelectorAll('#pf-mode-seg button').forEach((b) => {
    b.addEventListener('click', () => { mode = (b as HTMLElement).dataset.mode ?? 'autoByWeight'; paintMode(); });
  });
  [calEl, mcalEl, mpEl, mcEl, mfEl].forEach((input) => input.addEventListener('input', renderPreview));
  paintMode();

  q('#pf-save-targets').addEventListener('click', () => {
    void (async () => {
      settings = {
        ...settings,
        targetModeRaw: mode,
        calorieTargetKcal: numOrNull(calEl.value) ?? settings.calorieTargetKcal,
        manualCalorieKcal: numOrNull(mcalEl.value),
        manualProteinG: numOrNull(mpEl.value),
        manualCarbsG: numOrNull(mcEl.value),
        manualFatG: numOrNull(mfEl.value),
      };
      await put('settings', settings);
      renderPreview();
      const btn = q<HTMLButtonElement>('#pf-save-targets');
      const old = btn.textContent;
      btn.textContent = '已保存';
      window.setTimeout(() => { btn.textContent = old; }, 1200);
    })();
  });

  // 数据大小
  void (async () => {
    try {
      const est = await navigator.storage?.estimate();
      q('#pf-size').textContent = est && typeof est.usage === 'number' ? formatBytes(est.usage) : '未知';
    } catch {
      q('#pf-size').textContent = '未知';
    }
  })();

  // 进行中训练（可删除，二次确认，级联删条目与组）
  const ipWrap = q('#pf-inprogress');
  if (inProgress.length > 0) {
    const card = el(`<div class="card"><div class="card-title">进行中的训练</div></div>`);
    for (const s of inProgress) {
      const row = el(`<div class="list-row"><div class="row-main"><div class="row-title"></div><div class="row-sub">${fmtDateCN(s.date)}</div></div></div>`);
      (row.querySelector('.row-title') as HTMLElement).textContent = s.title;
      const del = el(`<button class="btn btn-danger">删除</button>`);
      let armed = false;
      del.addEventListener('click', () => {
        if (!armed) { armed = true; del.textContent = '再点一次确认删除'; return; }
        void (async () => {
          const entries = await byIndex<WorkoutExerciseEntry>('entries', 'sessionId', s.id);
          for (const e of entries) {
            const sets = await byIndex<WorkoutSet>('sets', 'entryId', e.id);
            for (const st of sets) await remove('sets', st.id);
            await remove('entries', e.id);
          }
          await remove('sessions', s.id);
          paint(root);
        })();
      });
      row.appendChild(del);
      card.appendChild(row);
    }
    ipWrap.appendChild(card);
  }
}
