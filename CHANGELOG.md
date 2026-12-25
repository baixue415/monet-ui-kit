# 变更记录 · Monet UI Kit

> 版本按里程碑推进，不按文件数量。每个版本的验收都以 `npm run check` 为准（构建扫描 + core 不变量 + 无头 smoke + 页面内「契约自检」）。
> 详细需求/缺口对照见 `docs/PROGRESS-v0.0.4.md`，接入与契约见 `README.md` / `AGENTS.md`。

## v0.2.2 · 2026-12-25
- **候选种子色跟随壁纸**：`wallpaper.js` 新增 `extractCandidates(canvas, 4)`（160×90 → QuantizerCelebi 128 色 → 整图色调 / 主色簇 / 差异色相簇 / ±24°·±48° 变体，推荐项在 `[0]`；`extractSeed` 即候选[0]）。控制台删去固定 6 个预设色块，改为 4 个动态候选，标签 `4 / 4`；启动、换壁纸、恢复默认壁纸、从壁纸取色、重置主题都会重算并选中推荐项。`DEFAULT_THEME.seed` 仅作量化失败回退与 `tokens.css` 首屏基线。
- **滚动条实色加固**：`theme.apply()` 将 `--m-scrollbar-thumb`（outline）、`--m-scrollbar-thumb-hover`（on-surface-variant）、`--m-scrollbar-track`（surface-container）以 hex 内联写在 `<html>`；`kit.css` 的 `scrollbar-color` 与 `::-webkit-scrollbar-*` 同时消费，不再用 `color-mix` / 半透明，也不会被皮肤驱动写在卡片上的局部 role 覆盖带偏。
- **缓存破版本**：`build.mjs` 自动把 `index.html` 中 `styles/tokens.css / kit.css / page.css / kit.bundle.js` 的引用写成 `?v=<package.version>`。
- 验收：smoke **53/53**；core **472,593**；自检 **18/18**；颜色扫描 0/0；令牌扫描（kit.css 原始字号 0 / 数字 z-index 0 / coarse 1）。

## v0.2.1 · 2026-12-25
- **壁纸**：`wallpaper.js` 改为来源状态机（默认程序化渐变 / 导入图片），`drawWallpaperImage`、`resetWallpaper`、`wallpaperLum`；resize 按当前来源重画，不丢自定义壁纸。控制台新增「换壁纸」（`input[type=file]` + 拖拽进页面）、「恢复默认壁纸」、`壁纸：名称（本次会话）` 状态；导入后自动取色、按平均亮度自适应面纱（`--m-scrim-pct`，深色亮壁纸最高 86%，浅色固定 68%，皮肤驱动采样读同一 `theme.scrim()`）、重解可见玻璃面。自定义壁纸只存本次会话内存（≤24 MB，`image/*` 校验 + 解码失败 toast）。
- **滚动条（第一版）**：改为根级令牌跟随主题（v0.2.2 进一步换成实色内联令牌）。
- 文档：README 补充「alpha / blur 是干嘛的」与 §6.2 壁纸流程；图标 +`image`（17 个）。
- 验收：smoke **52/52**；core 472,593；自检 18/18。

## v0.2.0 · 2026-12-25
- **M2 皮肤驱动首版**：
  - 新增 `src/core.js`（零 DOM 求解核心：`slotAlpha / solveGlass / solveBare / sampleFromData / coverRect / pickReadable / pickPrimary / hoverComposite`，语义与 `monet-glass-shell/app.js` 一致，MCU 色调函数由调用方注入）。
  - 新增 `src/skin.js`（壁纸 + 面纱 + blur → 200×125 采样画布 → 视口 ±96px 内 `.m-card` 逐个采样 → 求解 → 写回 `--m-skin-bg / --m-skin-border / --m-hover-tint`、局部 `--md-sys-color-*`、`data-m-solved*`；scroll / resize / 主题变化 rAF 重算；`setAuto()`、`report()`、`m-skin-report`）。
  - hover 状态层改为「远离文字」染色（深色面加黑、浅色面加白），hover 后对比度只升不降；主色在边缘表面够不到 4.5 时回退正文色并标 `data-m-skin-primary="fallback"`。
  - 图鉴控制台：玻璃求解状态行、自动抬升开关、求解报告弹窗 `#dlg-skin`（状态 / 对比度 / hover 后 / α 请求→实际 / tone / B / 次级与主色比 / 4 色块）。
  - 令牌纪律：`--m-fs-*`、`--m-space-*`、`--m-z-*`、`--m-touch-min: 44px`；`kit.css` 清空原始 px 字号与数字 z-index（构建扫描强制）；`@media (pointer: coarse)` 下交互热区 ≥44px。
  - 契约自检 16 → **18 条**（+`skin-contrast`、`tokens-scale`）；新增 `test/core.test.mjs`（**472,593** 断言）；smoke 40 → **48**（+8 条皮肤断言）。
- 已知边界：只解页面上的 `.m-card`；dialog / menu / select / tooltip / toast 等浮层仍走静态令牌（M3）。

## v0.1.2 · 2026-12-25
- Toast 溢出改 **AntD 式**：最多同时 3 行逐行堆叠，第 4 张起顶掉最早一张、不排队；被顶掉 / 静音期间 / 错误级通知默认「待销项」。
- **通知历史**：`toastHistory() / setToastDone() / resolveAllToasts() / clearResolvedToasts()`；顶栏「通知历史」徽标（待销项数）+ `#dlg-history` 弹窗（记录列表、单条销项可反悔、全部销项、清空已销项、空态）；仅本次会话内存（≤60 条）。
- 契约自检 15 → **16 条**（+`toast-history`）；smoke 34 → **40**。

## v0.1.1 · 2026-12-25
- **通知生命周期**：success 2.6s / info 3.0s / warning 4.2s / error 5.2s，带 action 6s，`duration` 夹在 1.2–12s；同文案合并；最多 3 张；悬停 / 聚焦暂停（修 `data-paused` 不同步）；`action: { label, onClick }` 撤销；静音 60 秒并汇总未显示条数（`muteToasts / unmuteToasts / toastsMuted`）。
- 契约自检 14 → **15 条**（+`toast-lifecycle`）；smoke 27 → **34**；AI 约定加反馈规则。

## v0.1.0 · 2026-12-25
- 首个可运行版本：原生 HTML 标准件图鉴（12 张样例：按钮、图标按钮、输入框、开关、滑杆、选择器、标签页、下拉菜单、工具提示、确认对话框、通知、徽标 + `.m-card` 卡面）；Zag 无头行为（`@zag-js/vanilla` 1.49.x：dialog / menu / select / tabs / tooltip / toast）；主题运行时（种子 + 风格 + 明暗 + 对比度 → 49 个 `--md-sys-color-*` + `--m-alpha / --m-blur / --m-radius`，MCU 0.4.0）；图鉴 + `snippets.js` 唯一写法 + 14 条契约自检 + `AGENTS.md` + 无头 smoke 27 项；`monet-kit.js` 纯净库入口。
