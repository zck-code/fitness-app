import { el, emptyState, openSheet, sheetContent } from '../components';
import { all, put, remove, uid } from '../db';
import type { BodyMeasurement } from '../model';
import { BODY_METRICS } from '../model';
import { fmt } from '../calc';
import { esc, fmtDateCN } from './targets';

const ICONS: Record<string, string> = {
  weight: '⚖️',
  waist: '📏',
  chest: '🧍',
  shoulder: '🏋️',
  leftArm: '💪',
  rightArm: '💪',
  leftThigh: '🦵',
  rightThigh: '🦵',
  calf: '🦿',
  bodyFatPercent: '🧮',
};

function toLocalInput(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 日期输入值 → 本地中午时间戳，避免时区偏移到前一天。 */
function fromLocalInput(v: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).getTime();
}

/** 自然日开始（本地 0 点）比较用时间戳。 */
function dayStart(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function renderBody(root: HTMLElement): void {
  void paintList(root);
}

async function paintList(root: HTMLElement): Promise<void> {
  const items = await all<BodyMeasurement>('measurements');
  const sorted = [...items].sort((a, b) => b.date - a.date);
  const latest = new Map<string, BodyMeasurement>();
  for (const it of sorted) if (!latest.has(it.metricRaw)) latest.set(it.metricRaw, it);

  root.innerHTML = '';
  const head = el(`<div class="row-between"><h2>身体数据</h2></div>`);
  const quick = el(`<button class="btn btn-ghost" type="button">＋ 记体重</button>`);
  quick.addEventListener('click', () => openEditor(root, 'weight', null, sorted.filter((i) => i.metricRaw === 'weight')));
  head.appendChild(quick);
  root.appendChild(head);

  const card = el(`<section class="card"></section>`);
  for (const m of BODY_METRICS) {
    const last = latest.get(m.key);
    const row = el(`
      <button type="button" class="list-row" style="width:100%;text-align:left;background:none;border:none;color:inherit">
        <span class="row-main">
          <span class="row-title">${ICONS[m.key] ?? '•'} ${m.label}</span>
          <span class="row-sub">${last ? `${fmtDateCN(last.date)}` : '未记录'}</span>
        </span>
        <span class="row-value ${last ? '' : 'muted'}">${last ? `${fmt(last.value)} ${m.unit}` : '—'}</span>
      </button>`);
    row.addEventListener('click', () => void paintDetail(root, m.key));
    card.appendChild(row);
  }
  root.appendChild(card);
}

async function paintDetail(root: HTMLElement, metricKey: string): Promise<void> {
  const metric = BODY_METRICS.find((m) => m.key === metricKey);
  if (!metric) return;
  const items = (await all<BodyMeasurement>('measurements'))
    .filter((i) => i.metricRaw === metricKey)
    .sort((a, b) => b.date - a.date);

  root.innerHTML = '';
  const back = el(`<button class="btn btn-ghost" type="button">← 返回身体数据</button>`);
  back.addEventListener('click', () => void paintList(root));
  root.appendChild(back);

  const headCard = el(`<section class="card"></section>`);
  headCard.appendChild(el(`<div class="card-title">${metric.label}</div>`));
  if (items.length === 0) {
    headCard.appendChild(emptyState('📏', '暂无记录', `还没有${metric.label}数据，添加第一条记录后会在这里显示。`));
  } else {
    const last = items[0];
    const prev = items[1];
    headCard.appendChild(el(`<div class="big-num">${fmt(last.value)}<span class="muted" style="font-size:18px"> ${metric.unit}</span></div>`));
    headCard.appendChild(el(`<div class="muted">最近 ${fmtDateCN(last.date)}</div>`));
    if (prev) {
      const diff = Math.round((last.value - prev.value) * 100) / 100;
      const text = diff === 0 ? '与上一条持平' : diff > 0 ? `较上一条 ↑ ${fmt(diff)} ${metric.unit}` : `较上一条 ↓ ${fmt(-diff)} ${metric.unit}`;
      const cls = diff === 0 ? 'muted' : diff > 0 ? 'accent' : 'amber';
      headCard.appendChild(el(`<div class="${cls}">${text}（${fmtDateCN(prev.date)} ${fmt(prev.value)} ${metric.unit}）</div>`));
    }
  }
  root.appendChild(headCard);

  const add = el(`<button class="btn btn-accent btn-block" type="button">＋ 添加${metric.label}记录</button>`);
  add.addEventListener('click', () => openEditor(root, metricKey, null, items));
  root.appendChild(add);

  if (items.length > 0) {
    const card = el(`<section class="card"></section>`);
    for (const it of items) {
      const row = el(`
        <button type="button" class="list-row" style="width:100%;text-align:left;background:none;border:none;color:inherit">
          <span class="row-main">
            <span class="row-title">${fmtDateCN(it.date)}</span>
            ${it.notes ? `<span class="row-sub">${esc(it.notes)}</span>` : ''}
          </span>
          <span class="row-value">${fmt(it.value)} ${metric.unit}</span>
        </button>`);
      row.addEventListener('click', () => openEditor(root, metricKey, it, items));
      card.appendChild(row);
    }
    root.appendChild(card);
  }
}

function openEditor(
  root: HTMLElement,
  metricKey: string,
  existing: BodyMeasurement | null,
  _items: BodyMeasurement[],
): void {
  const metric = BODY_METRICS.find((m) => m.key === metricKey);
  if (!metric) return;
  const dateVal = toLocalInput(existing?.date ?? Date.now());
  const content = sheetContent(`
    <div class="card-title">${existing ? '编辑记录' : `添加${metric.label}`}</div>
    <div class="field"><label>日期</label><input class="input" name="date" type="date" value="${dateVal}"></div>
    <div class="field"><label>${metric.label}（${metric.unit}）</label><input class="input" name="value" type="number" inputmode="decimal" step="0.1" min="0" placeholder="如 ${metric.key === 'weight' ? '70' : metric.unit === '%' ? '18' : '82'}" value="${existing ? existing.value : ''}"></div>
    <div class="field"><label>备注（可选）</label><input class="input" name="notes" type="text" placeholder="备注" value="${existing?.notes ? esc(existing.notes) : ''}"></div>
    <div class="muted" name="err" style="min-height:18px"></div>
    <button class="btn btn-accent btn-block" type="button" name="save">保存</button>
    ${existing ? '<button class="btn btn-danger btn-block" type="button" name="del" style="margin-top:8px">删除此条记录</button>' : ''}
  `);
  const close = openSheet(content);
  const q = (n: string) => content.querySelector<HTMLInputElement>(`[name="${n}"]`)!;
  const err = content.querySelector<HTMLElement>('[name="err"]')!;

  content.querySelector('[name="save"]')!.addEventListener('click', () => {
    void (async () => {
      const date = fromLocalInput(q('date').value);
      const value = Number(q('value').value);
      if (date === null) { err.textContent = '请选择日期'; return; }
      if (!Number.isFinite(value) || value <= 0) { err.textContent = `请输入大于 0 的${metric.label}`; return; }
      const rec: BodyMeasurement = {
        id: existing?.id ?? uid(),
        date,
        metricRaw: metricKey,
        value,
        notes: q('notes').value.trim() || null,
      };
      await put('measurements', rec);
      close();
      // 编辑后回到单项页或列表刷新
      if (existing || dayStart(Date.now()) > 0) {
        void paintDetail(root, metricKey);
      } else {
        void paintList(root);
      }
    })();
  });

  if (existing) {
    const delBtn = content.querySelector<HTMLButtonElement>('[name="del"]')!;
    let armed = false;
    delBtn.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        delBtn.textContent = '再点一次确认删除';
        return;
      }
      void (async () => {
        await remove('measurements', existing.id);
        close();
        void paintDetail(root, metricKey);
      })();
    });
  }
}
