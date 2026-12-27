// 把网页运行需要的文件复制到 dist/，只有这里的文件会发布到 Cloudflare。
// 清单直接取自 sw.js 的 SHELL_FILES，新增网页文件时只改那一处。
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const list = readFileSync(join(root, 'sw.js'), 'utf8').match(/SHELL_FILES = \[([\s\S]*?)\]/)[1];
const files = [...list.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);

rmSync(dist, { recursive: true, force: true });
for (const file of ['index.html', 'sw.js', ...files]) {
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  cpSync(join(root, file), join(dist, file));
}
console.log(`dist/: ${files.length + 2} files`);
