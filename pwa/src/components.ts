// 共享组件与基础工具
// 硬性约定（见实施计划 Global Constraints）：
// - 所有动画只用 transform/opacity；进度条用 scaleX；
// - 弹层关闭必须先 blur 失焦再移除（防 iOS 转场崩溃）；
// - 计时器全局只有一个 1 秒 ticker，回调只改文本节点；
// - 键盘避让统一走 setupKeyboardInset() 写 --kb 变量。

import { fmt } from './calc';

/** 由 HTML 字符串创建元素（取第一个元素节点）。 */
export function el(html: string): HTMLElement {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const node = t.content.firstElementChild;
  if (!(node instanceof HTMLElement)) throw new Error('el(): 无有效元素');
  return node;
}

/** 让当前聚焦的 input/textarea 失焦，并等键盘收起动画（250ms）后再继续。 */
export function blurActiveInput(): Promise<void> {
  const a = document.activeElement;
  if (a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement) {
    a.blur();
    return new Promise((r) => setTimeout(r, 250));
  }
  return Promise.resolve();
}

/**
 * 打开底部弹层（或居中模态）。返回 close() 函数。
 * 关闭序列固定为：await blurActiveInput() → 加 .closing → 220ms 后移除节点。
 * 禁止绕过 close() 直接删 DOM，键盘开着时删节点会在 iOS 上崩溃。
 */
export function openSheet(content: HTMLElement, opts?: { centered?: boolean }): () => void {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap' + (opts?.centered ? ' modal-wrap' : '');
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  wrap.append(backdrop, content);
  document.body.append(wrap);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    void (async () => {
      await blurActiveInput();
      wrap.classList.add('closing');
      setTimeout(() => wrap.remove(), 220);
    })();
  };
  backdrop.addEventListener('click', close);
  return close;
}

/** 带小抓手的弹层内容容器（底部 sheet）。 */
export function sheetContent(inner: string): HTMLElement {
  return el(`<div class="sheet"><div class="sheet-grab"></div>${inner}</div>`);
}

/** 营养进度条：label + value/target 文本 + scaleX 填充条。target 为 null 时不画满。 */
export function nutrientBar(label: string, value: number, target: number | null): HTMLElement {
  const node = el(`
    <div class="nutrient">
      <div class="nutrient-head">
        <span class="nutrient-label">${label}</span>
        <span class="nutrient-val"></span>
      </div>
      <div class="bar"><div class="bar-fill"></div></div>
    </div>`);
  updateNutrientBar(node, value, target);
  return node;
}

export function updateNutrientBar(node: HTMLElement, value: number, target: number | null): void {
  const fill = node.querySelector<HTMLElement>('.bar-fill');
  const val = node.querySelector<HTMLElement>('.nutrient-val');
  if (!fill || !val) return;
  const unit = node.dataset.unit ?? '';
  if (target === null || target <= 0) {
    fill.style.transform = 'scaleX(0.02)';
    fill.classList.remove('over');
    val.textContent = `${fmt(value)}${unit} / 未设定`;
    return;
  }
  const frac = Math.max(0, value / target);
  fill.style.transform = `scaleX(${Math.min(frac, 1)})`;
  fill.classList.toggle('over', frac > 1);
  val.textContent = `${fmt(value)} / ${fmt(target)}${unit}`;
}

/** 通用进度条（带 set 方法，局部刷新用）。 */
export function progressBar(
  value: number,
  target: number | null,
): { node: HTMLElement; set: (v: number, t: number | null) => void } {
  const node = el(`<div class="bar"><div class="bar-fill"></div></div>`);
  const set = (v: number, t: number | null) => {
    const fill = node.querySelector<HTMLElement>('.bar-fill');
    if (!fill) return;
    if (t === null || t <= 0) {
      fill.style.transform = 'scaleX(0.02)';
      fill.classList.remove('over');
      return;
    }
    const frac = Math.max(0, v / t);
    fill.style.transform = `scaleX(${Math.min(frac, 1)})`;
    fill.classList.toggle('over', frac > 1);
  };
  set(value, target);
  return { node, set };
}

export function emptyState(icon: string, title: string, message: string): HTMLElement {
  return el(`
    <div class="empty">
      <div class="empty-icon">${icon}</div>
      <div class="empty-title">${title}</div>
      <div class="empty-msg">${message}</div>
    </div>`);
}

/** 全局单例 1 秒 ticker；页面隐藏时停、恢复可见时立即 tick 一次。回调只许改文本，禁止重渲染列表。 */
let tickerTimer: ReturnType<typeof setInterval> | null = null;
const tickerSubs = new Set<(nowMs: number) => void>();

export function startTicker(onTick: (nowMs: number) => void): () => void {
  tickerSubs.add(onTick);
  if (!tickerTimer) {
    tickerTimer = setInterval(() => {
      const now = Date.now();
      tickerSubs.forEach((fn) => fn(now));
    }, 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && tickerSubs.size > 0) {
        const now = Date.now();
        tickerSubs.forEach((fn) => fn(now));
      }
    });
  }
  // 立即 tick 一次，让初画面时间正确
  onTick(Date.now());
  return () => {
    tickerSubs.delete(onTick);
    if (tickerSubs.size === 0 && tickerTimer) {
      clearInterval(tickerTimer);
      tickerTimer = null;
    }
  };
}

/** 软键盘避让：visualViewport 收缩量写入 --kb，tabbar 与 .app 高度据此上移。 */
export function setupKeyboardInset(): void {
  const vv = window.visualViewport;
  if (!vv) return;
  const apply = () => {
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--kb', `${Math.round(kb)}px`);
  };
  vv.addEventListener('resize', apply);
  vv.addEventListener('scroll', apply);
  apply();
}
