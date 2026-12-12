# 知识切片 —— iPhone 随机刷 final_note.md 的 PWA

## 这是什么

把 `../final_note.md` 按 **`##` 章级**切成知识卡片（整章原样进卡、不改一个字，`###` 小节渲染成层级标题），
生成一个单文件网页 APP：**完全随机**出卡（看过的可重复出现）、点"下一张"继续、
"没记住"隔 3-5 张插队重访、"上一题"回看历史、深色模式、字号调节。
章节长内容在卡内滚动。iPhone Safari 打开一次后"添加到主屏幕"，即全屏离线使用，体验同原生 APP。
启动页另有 **🧩 LeetCode 题解** / **⚡ LeetGPU 算子题** 两个文档入口：iframe 加载整本
刷题笔记 HTML（目录导航 + 全文搜索 + MathJax 公式），全部资源离线可用。

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | APP 本体（数据全内嵌，无网络依赖） |
| `sw.js` | Service Worker，离线缓存 + 部署后自动更新 |
| `manifest.webmanifest` | PWA 清单 |
| `icon-180/192/512.png` | 主屏幕图标（三层卡片堆叠） |
| `leetcode.html` + `leetcode-chunks/` + `leetcode-search-index.json` | LeetCode 题解整本（由 build-leetcode-views.py 产物拷入） |
| `leetgpu.html` + `leetgpu-chunks/` + `leetgpu-search-index.json` | LeetGPU 算子题整本（由 build-leetgpu-views.py 产物拷入） |
| `vendor/mathjax/tex-mml-chtml.js` | 两本文档共用的本地 MathJax（公式渲染，不用 CDN） |

## 首次部署（GitHub Pages，约 3 分钟）

```bash
# 1. 在 github.com 网页上新建一个 Public 空仓库（名字随意，如 flip-notes-42）
# 2. 在本目录（flip-app/）执行：
git init
git add -A
git commit -m "init: 知识切片 PWA"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
# 3. 仓库网页 → Settings → Pages → Source 选 main 分支 / root → Save
# 4. 等约 1 分钟，访问 https://<你的用户名>.github.io/<仓库名>/
# 5. iPhone Safari 打开上面的网址 → 分享 → 添加到主屏幕
```

## 改为私有访问（Cloudflare Pages + 密码门，免费）

GitHub Pages 只能公网可达。要"只有我能看"，把部署换到 Cloudflare Pages 并用 `_worker.js` 密码门
（`build_flip.py` 自动生成，密码放环境变量、不进 git；GitHub Pages 上该文件不执行、无害）：

1. **GitHub 仓库转私有**：仓库 Settings → Danger Zone → Change visibility → Make private
   （免费账号私有仓库没有 Pages，旧公网 URL 立即下线）
2. **Cloudflare Pages 接管部署**：dash.cloudflare.com → Workers & Pages → Create → Pages →
   Connect to Git → 授权并选中该私有仓库 → Project name 用无意义词（决定 `xxx.pages.dev` 域名）、
   Production branch `main`、Framework preset `None`、Build command 留空、
   Build output directory `/` → Save and Deploy
3. **设密码**：Pages 项目 → Settings → Environment variables → 添加 `FLIP_PASSWORD`
   （Production 和 Preview 都要）→ Deployments 里最新一条 → ⋯ → Redeploy（让环境变量生效）
4. **iPhone**：Safari 打开 `https://xxx.pages.dev` → 输密码 → 分享 → 添加到主屏幕；
   登录保持 30 天（HttpOnly 签名 cookie），过期重输一次

以后更新流程不变（`python build_flip.py` → `git -C flip-app push`），Cloudflare 检测到 push 自动重新部署；
PWA 离线不受密码门影响（SW cache-first，离线不走网络）。

> 注意：Public 仓库公网可达，仓库名用无意义名字即可（如 flip-notes-42）。
> 若完全不想公开，可改用 Cloudflare Pages（免费、支持访问策略）或 iOS 的 Documents App 本地打开。

## 以后更新内容（final_note.md 加了新知识点后）

```bash
python build_flip.py        # 在 Study-Plan 目录执行，重新生成本目录
cd flip-app && git add -A && git commit -m "update" && git push
```

手机上约 24 小时内自动拉到新版（Service Worker 检测到新版本会自动刷新一次）；
想立即更新：打开 APP → 右上角 Safari 菜单刷新，或杀掉重开。

## 本地预览（桌面浏览器）

```bash
python -m http.server 8800 -d flip-app
# 浏览器打开 http://localhost:8800
```
