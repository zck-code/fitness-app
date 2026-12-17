// 临时演示入口（Task 5 验证用）：样式系统与组件冒烟。Task 6 起替换为正式五页路由。
import './style.css';
import { el, nutrientBar, openSheet, sheetContent, startTicker, setupKeyboardInset } from './components';
import { fmt } from './calc';

const app = document.getElementById('app');
if (!app) throw new Error('找不到 #app 容器');

app.className = 'app';
const protein = nutrientBar('蛋白质', 42.8, 140);
protein.dataset.unit = 'g';
const clock = el('<p class="sub"></p>');
const stop = startTicker((now) => {
  clock.textContent = `当前时间 ${new Date(now).toLocaleTimeString('zh-CN')}`;
});
app.append(
  el('<div class="page active"><div class="card-title" style="padding:4px 2px 10px">健身记录</div></div>'),
);
const page = app.querySelector<HTMLElement>('.page');
if (!page) throw new Error('页面容器缺失');

const card = el('<div class="card"></div>');
card.append(protein, clock);
const openBtn = el('<button class="btn btn-accent btn-block">打开弹层测试</button>');
openBtn.addEventListener('click', () => {
  const content = sheetContent(`
    <div class="field"><label>测试输入框（键盘应避让，关闭时先失焦）</label>
      <input class="input" inputmode="decimal" placeholder="输入试试" /></div>
    <p class="sub">点背景或下方按钮关闭：会先收键盘再关页。</p>`);
  const closeBtn = el('<button class="btn btn-accent btn-block" style="margin-top:12px">关闭（${fmt(0)}）</button>');
  content.append(closeBtn);
  const close = openSheet(content);
  closeBtn.addEventListener('click', close);
});
card.append(openBtn);
page.append(card);
void stop;

setupKeyboardInset();

if (import.meta.env.PROD) {
  navigator.serviceWorker.register('sw.js').catch(() => undefined);
}
