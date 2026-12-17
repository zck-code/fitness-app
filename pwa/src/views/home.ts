import { all, byIndex, currentSettings, dayDietTotals, normalizedDay, setsOfEntry, type BodyMeasurement, type WorkoutSession } from '../db';
import { el, emptyState, nutrientBar, updateNutrientBar } from '../components';
import { fmt } from '../calc';
import { fmtDateCN, resolveTargets, WEEKDAY_CN } from './targets';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return '上午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

async function sessionSetCount(sessionId: string): Promise<number> {
  const entries = await byIndex<{ id: string }>('entries', 'sessionId', sessionId);
  let n = 0;
  for (const e of entries) n += (await setsOfEntry(e.id)).length;
  return n;
}

function latestOf(list: BodyMeasurement[], metric: string): BodyMeasurement | undefined {
  return list.filter((m) => m.metricRaw === metric).sort((a, b) => b.date - a.date)[0];
}

export function renderHome(root: HTMLElement): void {
  void (async () => {
    const now = Date.now();
    const today = normalizedDay(now);
    const settings = await currentSettings();
    const totals = await dayDietTotals(today);
    const measurements = await all<BodyMeasurement>('measurements');
    const latestWeight = latestOf(measurements, 'weight')?.value ?? null;
    const targets = resolveTargets(settings, latestWeight);

    const d = new Date(today);
    const dateLine = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAY_CN[d.getDay()]}`;

    // 今日热量卡
    const remain = targets.calories - totals.calories;
    const remainText = remain >= 0
      ? `<span class="accent">还可摄入 ${fmt(remain)} kcal</span>`
      : `<span class="danger">超出 ${fmt(-remain)} kcal</span>`;
    const calCard = el(`<section class="card">
      <div class="row-between"><span class="card-title">今日热量</span>${remainText}</div>
      <div class="big-num">${fmt(totals.calories)}<span class="muted" style="font-size:16px"> / ${fmt(targets.calories)} kcal</span></div>
    </section>`);
    const mkBar = (label: string, value: number, target: number | null, unit: string) => {
      const bar = nutrientBar(label, value, target);
      bar.dataset.unit = unit;
      updateNutrientBar(bar, value, target);
      return bar;
    };
    calCard.append(
      mkBar('热量', totals.calories, targets.calories, ' kcal'),
      mkBar('蛋白质', totals.protein, targets.protein, ' g'),
      mkBar('碳水', totals.carbs, targets.carbs, ' g'),
      mkBar('脂肪', totals.fat, targets.fat, ' g'),
    );
    if (settings.targetModeRaw !== 'manual' && latestWeight === null) {
      calCard.append(el(`<div class="muted" style="font-size:13px;margin-top:6px">录入体重后自动计算</div>`));
    }

    // 今日训练卡
    const sessions = (await all<WorkoutSession>('sessions')).sort((a, b) => b.startedAt - a.startedAt);
    const finished = sessions.filter((s) => s.endedAt !== null);
    const monday = today - ((d.getDay() + 6) % 7) * 86_400_000;
    const weekCount = finished.filter((s) => s.date >= monday).length;
    const todaySession = finished.find((s) => normalizedDay(s.date) === today);
    const trainCard = el(`<section class="card">
      <div class="row-between"><span class="card-title">今日训练</span><span class="muted">本周已完成 ${weekCount} 次</span></div>
    </section>`);
    if (todaySession) {
      const n = await sessionSetCount(todaySession.id);
      trainCard.append(el(`<div style="margin-top:8px"><span style="font-size:17px;font-weight:700">${todaySession.title}</span>
        <div class="muted">今日已完成 · 共 ${n} 组</div></div>`));
    } else if (finished[0]) {
      const last = finished[0];
      const n = await sessionSetCount(last.id);
      trainCard.append(el(`<div style="margin-top:8px"><span style="font-size:17px;font-weight:700">上次：${last.title}</span>
        <div class="muted">${fmtDateCN(last.date)} · 共 ${n} 组</div></div>`));
    } else {
      trainCard.append(el(`<div class="muted" style="margin-top:8px">暂无训练记录，去「训练」页开始第一次训练吧</div>`));
    }

    // 身体数据卡：仅体重/腰围/胸围/体脂率有值时显示对应行
    const bodyCard = el(`<section class="card"><span class="card-title">身体数据</span></section>`);
    const rows: [string, string][] = [['weight', '体重'], ['waist', '腰围'], ['chest', '胸围'], ['bodyFatPercent', '体脂率']];
    const unitOf: Record<string, string> = { weight: 'kg', waist: 'cm', chest: 'cm', bodyFatPercent: '%' };
    let anyRow = false;
    for (const [key, label] of rows) {
      const m = latestOf(measurements, key);
      if (!m) continue;
      anyRow = true;
      bodyCard.append(el(`<div class="row-between" style="margin-top:10px">
        <span class="muted">${label}</span>
        <span><b>${fmt(m.value)} ${unitOf[key]}</b> <span class="muted">${fmtDateCN(m.date)}</span></span></div>`));
    }
    if (!anyRow) {
      bodyCard.append(el(`<div class="muted" style="margin-top:8px">暂无记录，添加体重或围度后会在这里显示最新值</div>`));
    }

    root.replaceChildren(
      el(`<div style="padding:4px 0 8px"><div class="accent" style="font-weight:700">${dateLine}</div>
        <div style="font-size:34px;font-weight:800;line-height:1.15">${greeting()}</div>
        <div class="muted">坚持记录，就是进步</div></div>`),
      calCard,
      trainCard,
      bodyCard,
    );
    if (!finished[0] && totals.calories === 0) {
      root.append(emptyState('🏋️', '刚打开的自己', '先去记一餐或练一次，首页就会动起来。'));
    }
  })();
}
