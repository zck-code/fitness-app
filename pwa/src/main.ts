import './style.css';
import { el, emptyState, setupKeyboardInset } from './components';
import { importSeedIfNeeded } from './db';
import { renderHome } from './views/home';
import { renderBody } from './views/body';
import { renderProfile } from './views/profile';

// 五个底部页面（训练/饮食先占位，Task 7/8 接入真实视图）
export type PageKey = 'home' | 'training' | 'diet' | 'body' | 'profile';

const ICONS: Record<PageKey, string> = {
  home: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
  training: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/></svg>',
  diet: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v6M4.8 3v5h4.4V3M7 12v9"/><path d="M17 3c-1.8 2.8-2 6.6 0 9v9"/></svg>',
  body: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9v3M11 9v3M15 9v3"/></svg>',
  profile: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/></svg>',
};

export const PAGES: Record<PageKey, { label: string; hash: string; icon: string; render: (root: HTMLElement) => void | Promise<void> }> = {
  home: {
    label: '首页', hash: '#/home', icon: ICONS.home,
    render: (root) => renderHome(root),
  },
  training: {
    label: '训练', hash: '#/training', icon: ICONS.training,
    render: (root) => { root.append(emptyState('🏋️', '训练页', '即将接入：新建训练、动作库与训练记录。')); },
  },
  diet: {
    label: '饮食', hash: '#/diet', icon: ICONS.diet,
    render: (root) => { root.append(emptyState('🍽️', '饮食页', '即将接入：食物选择、四餐卡与食谱。')); },
  },
  body: {
    label: '身体', hash: '#/body', icon: ICONS.body,
    render: (root) => renderBody(root),
  },
  profile: {
    label: '我的', hash: '#/profile', icon: ICONS.profile,
    render: (root) => renderProfile(root),
  },
};

export function navigate(hash: string): void {
  location.hash = hash;
}

function pageKeyFromHash(): PageKey {
  const h = location.hash || '#/home';
  const key = h.replace('#/', '').split('/')[0] as PageKey;
  return key in PAGES ? key : 'home';
}

async function boot(): Promise<void> {
  setupKeyboardInset();
  try {
    await importSeedIfNeeded();
  } catch {
    // 种子导入失败不阻断界面（食物库为空时各页空状态呈现）
  }

  const appEl = document.getElementById('app');
  if (!appEl) return;
  appEl.className = 'app';

  const pagesEl = el('<main class="pages"></main>');
  const sections = new Map<PageKey, HTMLElement>();
  (Object.keys(PAGES) as PageKey[]).forEach((key) => {
    const sec = el(`<section class="page" id="page-${key}"></section>`) as HTMLElement;
    sections.set(key, sec);
    pagesEl.append(sec);
  });

  const tabbar = el('<nav class="tabbar"></nav>');
  const tabBtns = new Map<PageKey, HTMLElement>();
  (Object.keys(PAGES) as PageKey[]).forEach((key) => {
    const p = PAGES[key];
    const btn = el(`<button class="tabbar-item" type="button">${p.icon}<span>${p.label}</span></button>`);
    btn.addEventListener('click', () => navigate(p.hash));
    tabBtns.set(key, btn);
    tabbar.append(btn);
  });

  appEl.append(pagesEl, tabbar);

  const rendered = new Set<PageKey>();
  const show = (key: PageKey): void => {
    sections.forEach((sec, k) => sec.classList.toggle('active', k === key));
    tabBtns.forEach((btn, k) => btn.classList.toggle('active', k === key));
    if (!rendered.has(key)) {
      rendered.add(key);
      void Promise.resolve(PAGES[key].render(sections.get(key)!)).catch(() => { /* 单页失败不影响其他页 */ });
    }
  };

  const route = (): void => show(pageKeyFromHash());
  window.addEventListener('hashchange', route);
  route();

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* 离线缓存失败不阻断使用 */ });
  }
}

void boot();
