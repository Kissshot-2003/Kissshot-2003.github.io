# 洛橙 · 个人主页

纯静态个人主页，通过 GitHub Pages 发布。

在线访问：<https://kissshot-2003.github.io/>

## 本地预览

```bash
python -m http.server 8000
```

然后打开 <http://localhost:8000>。

## 站点文件

- `index.html` — 主页
- `404.html` — 自定义 404 页面
- `assets/style.css` — 样式
- `assets/app.js` — 交互脚本
- `assets/favicon.svg` / `assets/favicon-32.png` / `assets/apple-touch-icon.png` — 站点图标
- `assets/avatar.webp` / `assets/avatar.png` — 头像（WebP 优先，PNG 回退）
- `assets/og-cover.png` — 社交分享封面（1200×630）
- `assets/project-*.svg` — 项目配图
- `assets/icon-192.png` / `assets/icon-512.png` — PWA 图标
- `manifest.json` — PWA 清单
- `notes/` — 笔记列表、6 篇文章与 `feed.xml`
- `assets/notes.css` — 笔记页样式
- `sitemap.xml` / `robots.txt` — 抓取引导
- `.nojekyll` — 告知 GitHub Pages 关闭 Jekyll 处理
- `.github/workflows/ci.yml` — HTML 校验、链接检查与 Lighthouse CI
- `lighthouserc.json` — Lighthouse CI 配置（静态目录与报告输出）

> `_headers` 在 GitHub Pages 上不生效（仅 Netlify / Cloudflare Pages 支持）。
> 文件内已注明；若迁移到支持该文件的平台，规则会自动启用，届时需重新核对 CSP。

## 发布

推送到 `main` 分支后，GitHub Pages 会自动发布。

## 笔记

`notes/` 是从本地学术手稿改写出的通俗文章：

- 索引：<https://kissshot-2003.github.io/notes/>
- RSS：<https://kissshot-2003.github.io/notes/feed.xml>

文章保留原始结论与边界；仿真结论只说明机制，不等同于真实工程实证，也不会包含具体项目数据。

## 质量检查

CI 会运行 `html-validate`、链接检查和 Lighthouse CI。本地可先跑：

```bash
npx --yes html-validate@latest index.html 404.html notes/*.html
node tools/check-links.mjs
```

## 可选：访问统计

如需统计，可在 `index.html` 的 `</body>` 前加入隐私友好的 GoatCounter：

```html
<script data-goatcounter="https://YOURCODE.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
```

先到 <https://www.goatcounter.com/> 注册，再把 `YOURCODE` 换成自己的站点代码。

## License

代码以 MIT 许可证发布；站点文字、头像与配图 © 洛橙，保留所有权利。
