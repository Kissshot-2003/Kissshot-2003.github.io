// 数字花园的反向链接：扫描 notes/*.html 正文里的站内链接，
// 把结果写进每页的 garden:backlinks 标记之间。
// 用法：node tools/build-garden.mjs [站点根目录] [--check]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const check = args.includes('--check');
const root = resolve(args.filter(a => a !== '--check')[0] || '.');
const notesDir = join(root, 'notes');

const files = readdirSync(notesDir)
  .filter(f => f.endsWith('.html') && f !== 'index.html')
  .sort();
const byPath = new Map(files.map(f => [resolve(notesDir, f), f]));

const docs = new Map();
for (const f of files) {
  const html = readFileSync(join(notesDir, f), 'utf8');
  const titleMatch = html.match(/<h1 class="note-title">([\s\S]*?)<\/h1>/);
  const title = titleMatch ? decode(titleMatch[1].replace(/<[^>]+>/g, '')).trim() : f;
  const bodyStart = html.indexOf('<div class="note-body">');
  const markerStart = html.indexOf('<!-- garden:backlinks:start -->');
  const body = bodyStart >= 0 && markerStart > bodyStart ? html.slice(bodyStart, markerStart) : '';
  const links = [...body.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map(m => m[1]);
  docs.set(f, { html, title, links });
}

function decode(s) {
  return s
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
}
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const incoming = new Map(files.map(f => [f, new Set()]));
for (const [from, doc] of docs) {
  for (const href of doc.links) {
    if (/^(https?:|mailto:|#|data:|tel:|javascript:)/.test(href)) continue;
    const clean = href.split('#')[0];
    if (!clean) continue;
    const to = byPath.get(resolve(notesDir, clean));
    if (to && to !== from) incoming.get(to).add(from);
  }
}

function blockFor(f) {
  const froms = [...incoming.get(f)].sort();
  if (!froms.length) return '';
  const items = froms.map(from =>
    `      <li><a href="${esc(from)}">${esc(docs.get(from).title)}</a></li>`
  ).join('\n');
  return `  <section class="note-backlinks" aria-label="反向链接">\n    <h2>反向链接</h2>\n    <ul>\n${items}\n    </ul>\n  </section>`;
}

const re = /(<!-- garden:backlinks:start -->)[\s\S]*?(<!-- garden:backlinks:end -->)/;
let changed = 0;
for (const f of files) {
  const doc = docs.get(f);
  const block = blockFor(f);
  // 保留原文件的行尾风格（Windows 检出通常是 CRLF）
  const eol = doc.html.includes('\r\n') ? '\r\n' : '\n';
  const withEol = block.replace(/\n/g, eol);
  const next = doc.html.replace(re, (m, a, b) => a + eol + (withEol ? withEol + eol : '') + '  ' + b);
  if (next === doc.html) continue;
  changed++;
  if (check) {
    console.log(`过期：notes/${f}`);
  } else {
    writeFileSync(join(notesDir, f), next);
    console.log(`更新：notes/${f}`);
  }
}

if (check && changed) {
  console.error(`\n${changed} 个文件的反向链接不是最新的，请运行 node tools/build-garden.mjs`);
  process.exit(1);
}
console.log(check ? `反向链接已是最新（${files.length} 篇）` : `完成（${changed} 个文件有更新）`);
