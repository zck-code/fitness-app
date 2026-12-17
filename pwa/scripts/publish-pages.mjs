#!/usr/bin/env node
// 发布到 GitHub Pages：将 dist/ 推送到 gh-pages 分支（仅静态程序，不含任何用户数据）。
import { execSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });

// 1) 取 origin URL（无 remote 时提示并退出）
let remote;
try {
  remote = execSync('git remote get-url origin', { cwd: root, encoding: 'utf8' }).trim();
} catch {
  remote = '';
}
if (!remote) {
  console.error('未找到 git remote "origin"。请先在 GitHub 创建仓库并添加 remote，例如：');
  console.error('  gh repo create fitness-app --public --source=. --remote=origin');
  console.error('  # 或手动：git remote add origin git@github.com:<你的用户名>/fitness-app.git');
  process.exit(1);
}

// 2) 构建
run('npm run build', root);
if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html 不存在，构建失败。');
  process.exit(1);
}

// 3) 临时目录 init → commit → force push 到 gh-pages
const tmp = mkdtempSync(join(tmpdir(), 'fitness-pages-'));
try {
  cpSync(dist, tmp, { recursive: true });
  run('git init -q', tmp);
  run('git add -A', tmp);
  run('git -c user.name=dev -c user.email=dev@local commit -qm "publish: fitness PWA dist"', tmp);
  run(`git push -f ${remote} HEAD:gh-pages`, tmp);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log('已发布到 gh-pages 分支。开启 Pages：仓库 Settings → Pages → Source 选 gh-pages，即可访问。');
