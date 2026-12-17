import { el, emptyState } from '../components';
import { all, get } from '../db';
import type { Exercise, WorkoutExerciseEntry, WorkoutSession, WorkoutSet } from '../model';
import { buildHistoryPoints, rangeStart, type HistoryPoint, type HistoryRange } from '../history';
import { drawLineChart } from '../charts';
import { fmt } from '../calc';
import { esc, fmtDateCN } from './targets';

const RANGE_DEFS: { key: HistoryRange; label: string }[] = [
  { key: '1m', label: '近1个月' },
  { key: '3m', label: '近3个月' },
  { key: '6m', label: '近半年' },
  { key: 'all', label: '全部' },
];

/** 单动作进步曲线页（与原生同口径）：统计卡 + 范围切换 + 重量/最高次数双 Canvas + 记录列表。 */
export function renderExerciseHistory(root: HTMLElement, exerciseId: string): void {
  void paint(root, exerciseId);
}

async function paint(root: HTMLElement, exerciseId: string): Promise<void> {
  const exercise = await get<Exercise>('exercises', exerciseId);
  root.innerHTML = '';

  const back = el('<button class="btn btn-ghost" type="button">‹ 返回动作库</button>');
  back.addEventListener('click', () => {
    location.hash = '#/library';
  });
  root.append(back);

  if (!exercise) {
    root.append(emptyState('🔍', '动作不存在', '该动作已被删除。'));
    return;
  }

  const [sessions, entries, sets] = await Promise.all([
    all<WorkoutSession>('sessions'),
    all<WorkoutExerciseEntry>('entries'),
    all<WorkoutSet>('sets'),
  ]);

  let range: HistoryRange = '6m';
  const header = el('<div></div>');
  const bodyBox = el('<div></div>');
  root.append(header, bodyBox);

  const pointsFor = (): HistoryPoint[] =>
    buildHistoryPoints(sessions, entries, sets, exercise.id, exercise.name, rangeStart(range, Date.now()));

  const draw = (): void => {
    const points = pointsFor();

    // 头部：标题、统计与各肌群/器械标签
    header.innerHTML = `
      <div class="card">
        <div class="card-title">${esc(exercise.name)}</div>
        <div class="sub">${esc(exercise.primaryMuscle)}${exercise.equipment ? ` · ${esc(exercise.equipment)}` : ''}</div>
        <div style="display:flex;gap:16px;margin-top:12px;flex-wrap:wrap">
          <div><div class="sub">训练次数</div><div style="font-size:22px;font-weight:800">${points.length}</div></div>
          <div><div class="sub">最高重量</div><div style="font-size:22px;font-weight:800">${points.length ? `${fmt(Math.max(...points.map((p) => p.maxWeightKg)))} kg` : '—'}</div></div>
          <div><div class="sub">最近重量</div><div style="font-size:22px;font-weight:800">${points.length ? `${fmt(points[points.length - 1].maxWeightKg)} kg` : '—'}</div></div>
          <div><div class="sub">与首次对比</div>${deltaBadge(points)}</div>
        </div>
      </div>
      <div class="seg" style="margin-bottom:14px"></div>
    `;
    const seg = header.querySelector('.seg')!;
    for (const def of RANGE_DEFS) {
      const b = el(`<button type="button" class="${def.key === range ? 'on' : ''}">${def.label}</button>`);
      b.addEventListener('click', () => {
        range = def.key;
        draw();
      });
      seg.append(b);
    }

    if (points.length === 0) {
      bodyBox.innerHTML = '';
      bodyBox.append(emptyState('📈', '暂无记录', '完成该动作的训练后，这里会显示近期的重量与次数变化。'));
      return;
    }

    // 双曲线卡
    bodyBox.innerHTML = `
      <div class="card">
        <div class="card-title">最大重量进步</div>
        <div class="sub" style="margin-bottom:8px">每次训练的最大重量（kg）</div>
        <canvas class="chart-weight" style="width:100%"></canvas>
      </div>
      <div class="card">
        <div class="card-title">单组最高次数</div>
        <div class="sub" style="margin-bottom:8px">每次训练单组最高次数</div>
        <canvas class="chart-reps" style="width:100%"></canvas>
      </div>
      <div class="card">
        <div class="card-title">训练记录</div>
      </div>
    `;
    const weightCanvas = bodyBox.querySelector<HTMLCanvasElement>('.chart-weight')!;
    const repsCanvas = bodyBox.querySelector<HTMLCanvasElement>('.chart-reps')!;
    const listCard = bodyBox.querySelector('.card:last-child')!;

    drawLineChart(
      weightCanvas,
      points.map((p) => ({ x: p.dateMs, y: p.maxWeightKg })),
      '#FF8A3D',
      (v) => `${fmt(v)}kg`,
    );
    drawLineChart(
      repsCanvas,
      points.map((p) => ({ x: p.dateMs, y: p.maxReps })),
      '#FFC24D',
      (v) => `${fmt(v)}次`,
    );

    // 记录列表：最近在前
    for (const p of [...points].reverse()) {
      const setsText = p.sets.map((s) => `${fmt(s.weightKg)}kg×${s.reps}`).join(' · ');
      const row = el(`
        <button class="list-row" type="button">
          <span class="row-main">
            <span class="row-title">${esc(p.sessionTitle)}</span>
            <span class="row-sub">${fmtDateCN(p.dateMs)} · ${setsText}</span>
          </span>
          <span class="row-value">${fmt(p.maxWeightKg)} kg</span>
        </button>`);
      row.addEventListener('click', () => {
        location.hash = `#/session/${encodeURIComponent(p.sessionId)}`;
      });
      listCard.append(row);
    }
  };

  draw();
}

function deltaBadge(points: HistoryPoint[]): string {
  if (points.length < 2) return '<span class="badge gray">—</span>';
  const first = points[0].maxWeightKg;
  const last = points[points.length - 1].maxWeightKg;
  const diff = last - first;
  if (diff === 0) return '<span class="badge gray">持平</span>';
  const arrow = diff > 0 ? '↑' : '↓';
  const cls = diff > 0 ? 'badge solid' : 'badge danger-badge';
  return `<span class="${cls}">${arrow} ${diff > 0 ? '+' : ''}${fmt(diff)} kg</span>`;
}
