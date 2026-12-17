import { fmtDateCN } from './views/targets';

export interface ChartPoint {
  x: number;
  y: number;
}

/**
 * Canvas 折线图（仅调用时绘制一次，无动画循环）。
 * 按容器宽高 × DPR 设画布；Y 域留 10% 边距；X 轴日期抽稀；点上标数值。
 */
export function drawLineChart(
  canvas: HTMLCanvasElement,
  points: ChartPoint[],
  color: string,
  yLabel: (v: number) => string,
): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const cssW = canvas.clientWidth || canvas.parentElement?.clientWidth || 320;
  const cssH = 190;
  canvas.style.width = '100%';
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.display = 'block';

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  const padL = 6;
  const padR = 6;
  const padT = 22;
  const padB = 22;
  const plotW = Math.max(10, cssW - padL - padR);
  const plotH = Math.max(10, cssH - padT - padB);

  const textColor = '#9AA79D';
  ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  if (points.length === 0) {
    ctx.fillStyle = textColor;
    ctx.fillText('暂无数据', cssW / 2, cssH / 2);
    return;
  }

  const ys = points.map((p) => p.y);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);
  if (yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  } else {
    const pad = (yMax - yMin) * 0.1;
    yMin -= pad;
    yMax += pad;
  }
  const xs = points.map((p) => p.x);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);

  const px = (x: number): number =>
    points.length === 1 ? padL + plotW / 2 : padL + ((x - xMin) / Math.max(1, xMax - xMin)) * plotW;
  const py = (y: number): number => padT + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  // 网格：3 条横线（max / mid / min）
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  for (const gy of [yMin, (yMin + yMax) / 2, yMax]) {
    const y = py(gy);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
  }

  // 填充区域
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = px(p.x);
    const y = py(p.y);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineTo(px(points[points.length - 1].x), padT + plotH);
  ctx.lineTo(px(points[0].x), padT + plotH);
  ctx.closePath();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;

  // 数据点
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(px(p.x), py(p.y), 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#12100E';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 点值标签：点少时全标，点多时只标首尾
  const labelIdx = new Set<number>();
  if (points.length <= 8) points.forEach((_, i) => labelIdx.add(i));
  else {
    labelIdx.add(0);
    labelIdx.add(points.length - 1);
  }
  ctx.fillStyle = '#F2F5F0';
  points.forEach((p, i) => {
    if (!labelIdx.has(i)) return;
    ctx.fillText(yLabel(p.y), px(p.x), py(p.y) - 8);
  });

  // X 轴日期（抽稀，最多约 6 个）
  ctx.fillStyle = textColor;
  const step = Math.max(1, Math.ceil(points.length / 6));
  points.forEach((p, i) => {
    if (i % step !== 0 && i !== points.length - 1) return;
    ctx.fillText(fmtDateCN(p.x), px(p.x), cssH - 6);
  });
}
