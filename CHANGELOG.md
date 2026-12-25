# 变更记录 · Monet UI Kit

> 版本按里程碑推进，不按文件数量。每个版本的验收都以 `npm run check` 为准（构建扫描 + core 不变量 + 无头 smoke + 页面内「契约自检」）。
> 详细需求/缺口对照见 `docs/PROGRESS-v0.0.4.md`，M3 缺件规格见 `docs/M3-GAPS.md`，接入与契约见 `README.md` / `AGENTS.md`，组件契约见 `docs/COMPONENT-CONTRACT.md`。

## v0.3.1 · 2026-12-26（M3 第二批：状态实验室 + 契约表）
- **状态实验室（图鉴 07）**：`.m-tabs` 切 8 个状态——内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界；每页写明「适用 / 不适用 + 理由」。点「首次加载」或「错」里的「重试」→ 切到「载」→ 约 0.9 秒后回「内容」；「异步校验」进入即开始检查（转圈、live 播报、结果只认最后一次）；「只读」用原生 `readonly` + `.m-alert[info]`；「部分成功」给失败清单 + 只重试失败项；「崩溃边界」演示 ErrorBoundary 组件层（`.m-error` 占位 + 重试重建小部件，`MonetKit.start(slot)` 重新水合）。新增 `.m-field` 只读态样式（`readonly` 虚线框 + 浅底，可聚焦可复制）。
- **保存四态 playground + 故障注入 4 开关**：「下一次保存失败」（触发后自动复位）/「字段异步校验失败」/「慢网 1.2s」（保存、加载、校验延时都到 1.2s）/「静音期间连发 5 条」（开 = 静音并连发 5 条；关 = 解除静音并汇总）；只影响本页演示，刷新复位；顶栏静音按钮与开关双向同步。
- **`docs/COMPONENT-CONTRACT.md`**：六族状态适用性矩阵（适用 / 不适用 + 理由 + Kit 落点 / 未做归属）、标准件 API 表（模式 / 关键属性 / 事件 detail / 禁用只读语义）、反馈选择表（风险 × 范围 × 阻断性 → Toast / Popover / Alert / Banner / Error / Empty / Dialog）、确认升级路径与只读 / 禁用语义。
- **契约自检 24 → 25 条**：+`state-lab`（≥6 个状态切页成对且各有「适用」说明 · 4 个故障开关有名称 · 保存 playground 就位）；smoke 注入反例证实会红。
- **smoke 73 → 90 项**：状态实验室 8 切页与交互（空 / 载 / 错→重试→载→内容 / 只读 / 异步校验可用与失败 / 部分成功 / 崩溃边界崩溃与恢复）、4 个故障开关各 1 条、tabs 键盘（← → Home End + roving tabindex）、`state-lab` 反例。
- 验收：smoke **90/90**；core 472,593；自检 **25/25**（含 `file://` 直开）；颜色扫描 0/0；令牌扫描 0/0/coarse 1；新截图 `s28-lab-content.png` / `s29-lab-partial.png` / `s30-lab-faults.png`。

## v0.3.0 · 2026-12-25（M3 第一批：反馈与状态件）
- **行内提示 / 横幅 `.m-alert`**：`data-layout="inline|banner"`、`data-tone="info|success|warning|error"`；warning / error 自动 `role="alert"`，其余 `role="status"`；图标按 tone 自动注入（info / circle-check / alert / circle-x）；`data-m-alert-close` 点击隐藏并冒泡 `m-dismiss`。InlineAlert 与 Banner 共用一个类。
- **空态 `.m-empty`**：`data-kind="first|no-result|cleared|forbidden"`；`__title` + `__desc` + `__actions`（至少一个 `.m-btn`）；`__icon` 自动注入（inbox；forbidden 用 lock）。加载失败不得用空态。
- **骨架屏 `.m-skeleton`**：`data-shape="line|title|block|circle"`、`data-width="short|medium"`；每块自动 `aria-hidden="true"`；外层 `aria-busy="true"` + `.m-sr-only` 文案；脉冲动画尊重 reduced-motion。新增全 Kit 唯一通用工具类 `.m-sr-only`。
- **错误块 `.m-error`**：`role="alert"` + 自动 `aria-labelledby`；必给「原因 + 下一步」；`data-m-retry` → 冒泡 `m-retry`（`detail.kind` = `data-error-kind`）；不可重试必须有其他 `.m-btn` 出路。
- **保存四态 `.m-save`**：`data-state="dirty|saving|saved|error"`；Kit 渲染图标 / 文案 / `role="status" aria-live="polite" aria-atomic="true"`；saved 常驻「已保存于 HH:mm」（`data-saved-at` 可预设，`data-label-*` 可覆写，saved 支持 `{time}`）；error 内置重试按钮 → `m-save-retry`。新 API `MonetKit.setSaveState(el, state, { at?, rev? }) → { applied, rev }`：saving / dirty 自增 rev，带旧 rev 的 saved / error 被丢弃。
- **轻确认气泡 `[data-m-popover]`**：新依赖 `@zag-js/popover@1.49.4`；`data-part` trigger / positioner / content / arrow / title / description / close-trigger；`data-m-popover-confirm` → 关闭并冒泡 `m-confirm`；非模态、Esc / 外部点击关闭、焦点进层并归还 trigger；`MonetKit.popover(scope)`。关闭按钮有可见文字时，可访问名称跟随可见文案。
- **配套**：错误 toast 标准写法（`tone:'error'` 必须带重试 / 去处理 `action` 或指向 `.m-error` / `.m-alert`）；`.m-field` 自动 aria（helper 配 `id` 进 `aria-describedby`、`data-invalid` ↔ `aria-invalid` 用 MutationObserver 同步）；`aria-disabled="true"` 禁用原因规范（保留可聚焦 + `aria-describedby`，CSS hover / active 不再作用于 aria-disabled）。
- **图鉴**：样例 12 → **18**（+alert / save / popover / empty / skeleton / error），新增「06 状态块」节，AI 约定顺延 07；新图标 4 个（inbox / lock / circle-check / circle-x，共 **21**）。
- **契约自检 18 → 24 条**：+`alert-a11y` / `state-blocks` / `save-states` / `field-aria` / `popover-structure` / `disabled-reason`，smoke 各注入反例证实会红。
- 验收：smoke **73/73**；core **472,593**；自检 **24/24**（含 `file://` 直开）；颜色扫描 0/0；令牌扫描（原始字号 0 / 数字 z-index 0 / coarse 1）；`kit.bundle.js` 405 KB、`monet-kit.js` 303 KB。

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
