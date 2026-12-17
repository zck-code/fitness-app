// 临时最小入口（Task 1）：后续任务替换为路由与五页挂载。
const app = document.getElementById('app');
if (app) {
  app.textContent = '健身记录 PWA 加载中…';
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => undefined);
}
