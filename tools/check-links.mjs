// 本地站内链接检查：不依赖已部署的线上站点。
// 用法：node tools/check-links.mjs [站点根目录]
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';

const root = resolve(process.argv[2] || '.');
const htmlFiles = [];

(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', '.github', 'lhci', '.lighthouseci'].includes(entry.name)) continue;
      walk(full);
    } else if (entry.name.endsWith('.html')) {
      htmlFiles.push(full);
    }
  }
})(root);

const idsOf = file => new Set(
  [...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
);

let broken = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const ownIds = idsOf(file);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (/^(https?:|mailto:|data:|tel:|javascript:)/.test(url)) continue;

    if (url.startsWith('#')) {
      if (url.length > 1 && !ownIds.has(url.slice(1))) {
        console.log(`缺少锚点  ${relative(root, file)} -> ${url}`);
        broken++;
      }
      continue;
    }

    const [pathPart, hash] = url.split('#');
    let target = pathPart.startsWith('/')
      ? join(root, pathPart)
      : resolve(dirname(file), pathPart);

    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) {
      console.log(`缺少目标  ${relative(root, file)} -> ${url}`);
      broken++;
      continue;
    }
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) {
      console.log(`缺少锚点  ${relative(root, file)} -> ${url}`);
      broken++;
    }
  }
}

if (broken) {
  console.error(`\n${broken} 个站内链接有问题`);
  process.exit(1);
}
console.log(`站内链接全部通过（${htmlFiles.length} 个 HTML 文件）`);
