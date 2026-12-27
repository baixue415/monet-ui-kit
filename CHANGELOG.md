# 变更记录 · Monet UI Kit

> 版本按里程碑推进，不按文件数量。每个版本的验收都以 `npm run check` 为准（构建扫描 + core 不变量 + 无头 smoke + 页面内「契约自检」）。
> 详细需求/缺口对照见 `docs/PROGRESS-v0.0.4.md`，M3 缺件规格见 `docs/M3-GAPS.md`，接入与契约见 `README.md` / `AGENTS.md`，组件契约见 `docs/COMPONENT-CONTRACT.md`。

## v0.7.0 · 2026-12-28 · M7：组件重件补全 + 契约补账

**做了什么（6 件重件）**
- **`.m-combobox`**（可搜索下拉）：Zag combobox 状态机；Kit 自过滤 DOM（隐藏不匹配项）+ `machine.updateProps({ collection })` 动态换集合（machine 31 处经 prop 读取，实测成立）；选择（点击/Enter）冒泡 `m-change { value }`；autohighlight + 清空按钮。
- **`.m-accordion`**：Zag accordion 状态机；单开默认 / `data-multiple` 多开；键盘导航状态机内置。
- **`.m-drawer`**：dialog 状态机侧锚变体（`data-anchor=left|right` slide-in）；Esc/遮罩/焦点陷阱全套复用；`data-m-drawer-open` 委托开启。
- **`.m-upload`**：拖拽 + 浏览双入口；Kit 维护文件清单行（名称/大小/移除）并冒泡 `m-upload-files { files }`；行内状态宿主改 `data-status`（上传逻辑宿主接）。
- **`.m-error-summary`**：`data-m-error-summary="#formId"` 自动列出表单内全部 `data-invalid` 字段（label + helper），点击项聚焦对应输入框；字段修正自动重建、全部修正自动隐藏。
- **`.m-batch`**：`li[data-status]` 由宿主写；MutationObserver 自动计数进 ok/failed-count；零失败禁用重试；点击冒泡 `m-retry-failed { failed: [名称] }`。
- **契约补账**：CONTRACT 新增「M6/M7 组件补充契约」段（模式/事件/禁用只读三列）。
- audit 27 → **28**（+m7-structures：六件结构校验，反例必红）；gallery 26 → **32** 样例；ICONS 25 → **26**（upload）；smoke 116 → **129**（+13）。
- core **514,262** ✓；build 扫描 0/0/1 ✓；`kit.bundle.js` 546 KB。

**为什么这么定**
- combobox 让 Kit 自己过滤 DOM + updateProps 换 collection，而不是让宿主重渲染列表：与「标准件不需要框架」的定位一致。
- Drawer 复用 dialog 状态机：焦点陷阱/遮罩/Esc 一套逻辑，仅 CSS 侧锚差异化。
- Upload/批量面板都走「Kit 管结构与事件、宿主接业务」分工：模板里上传无真实后端，标准件不造假数据。

**验收**：`npm run check` 全绿——build 扫描 + core **514,262** ✓ + smoke **129/129** ✓。

---
## v0.6.0 · 2026-12-27 · M6：表单与导航件补全（原生优先 8 件）

**做了什么**
- **原生四件**：`.m-checkbox` / `.m-radio`（label 包住原生 input，`.m-box` / `.m-dot` 视觉层 aria-hidden；键盘/禁用免费）/ `.m-field` + textarea（`data-m-textarea-count` → Kit 自动计数进 `.m-textarea-count`）/ 数字输入（仍是 .m-field，type=number + min/max/step）。
- **`.m-segmented`**：原生 radio 组（role=radiogroup + aria-label 必填），单选语义与方向键免费。
- **`.m-pagination`**：prev/next/页码统一由 Kit 维护 `aria-current="page"` 与首末禁用；变化冒泡 `m-change { page }`；aria-current 只落在可见页码按钮（data-max-pages 仅用于 info 文案）。
- **`.m-progress`**：determinate（`--p` + aria-valuenow）/ indeterminate（`data-indeterminate`）；indeterminate 动画纳入动效三态（prefers-reduced-motion 与 `data-motion=reduce` 停）。
- **`.m-steps`**：`data-state=done|current|todo` + 当前步 `aria-current="step"`；只读展示（交互式向导用 Dialog 分步）。
- 图鉴 18 → **26** 样例；kit.js 图标 23 → **25**（chevron-left/right）；audit 26 → **27**（+native-controls，反例注入必红）；smoke 106 → **116**（+10：勾选切换视觉、radio 互斥、计数器、分段单选、分页 prev/next/钳制/m-change、indeterminate + reduce 停、steps aria-current、反例）。
- core **514,262** ✓；build 扫描 0/0/1 ✓。

**为什么这么定**
- 原生优先：checkbox/radio/textarea/number/segmented 全部不写状态机——原生语义（键盘、禁用、互斥）免费，Kit 只管视觉层与少量自动化（计数、分页）。
- 分页的 aria-current 只落在可见页码按钮：页码窗口是作者声明的（长列表用 info 文案兜底），Kit 不发明虚拟页。
- steps 是只读展示：交互式向导用 Dialog 分步（状态机的焦点陷阱不可省），步骤条不做可点击。

**验收**：`npm run check` 全绿——build 扫描（颜色 0/0、字号 0、z 0、coarse 1）+ core **514,262** ✓ + smoke **116/116** ✓。

---
## v0.5.0 · 2026-12-27 · R12/S2-7：密度令牌正规化 + 动效三态 + 高对比消费

**做了什么**
- **密度阶**：`--m-density` 三档（`html[data-density=compact|spacious]` → 0.85 / 1.15，默认 1）；`--m-space-*` 12 档与 `--m-h-sm/md/lg`（28/34/40px）全部 `calc(Npx * var(--m-density))`；**字号阶不动**（可读性）、`--m-touch-min: 44px` 在 coarse 下永不随密度缩（无障碍不变量）。标准档渲染与旧版逐像素一致。
- **动效三态**：动画声明移出 media query（无条件定义）；OS `prefers-reduced-motion: reduce` 时规则加 `html:not([data-motion="full"])` 豁免前缀（显式选「完整动画」可覆盖 OS）；新增 `html[data-motion="reduce"]` 无条件强制块（OS 未要求也可手动减少）；page.css 实验室 spinner 同步。
- **高对比**：`@media (prefers-contrast: more)` 下 body 层把 outline-variant 强化到 outline（roles inline 在 :root，body 层覆盖可传导全部组件）。
- audit `tokens-scale` 扩展：密度三档实测（0.85/1.15）+ `--m-h-md` 定义存在 + 44px 热区不变量纳入第 18 条契约。
- smoke 99 → **106**（三档 --m-density 实测、按钮高随档缩放、44px 不缩、data-motion=reduce 停脉冲、OS 减少偏好 + full 豁免（Emulation）、prefers-contrast 规则、audit 密度扩展）；core 514,262 ✓。

**为什么这么定**
- 乘数模式沿用 `--m-radius` 先例（calc(Npx * var(--m-density))），标准档 = 1 → 渲染零变化；
- 密度只缩间距与控件高、不缩字号——小字号再缩可读性崩；
- 动效三态而非二态开关：`full` 的价值是「OS 要求减少时仍可豁免」（演示/截图场景）。

**验收**：`npm run check` 全绿——build 扫描（颜色 0/0、字号 0、z 0、coarse 1）+ core **514,262** ✓ + smoke **106/106** ✓。

---
## v0.4.0 · 2026-12-26（M3 第三批：浮层求解 + 真实像素对账 —— M3 收口）
- **浮层求解（C1）**：6 类浮层纳入皮肤驱动——对话框（α 0.92，背板叠自身 44% 遮罩）/ 通知（α 0.93）/ 菜单 · 选择器 · 气泡（α 1.0）/ 工具提示（α 1.0 反相 = inverse surface）。背板 = 壁纸采样 → 被覆盖时取最上层已求解卡面的合成色 C →（对话框叠遮罩），新增 `core.overlayBackdrop` 层合成（+`DIALOG_SCRIM_ALPHA`）；写回同一套 `--m-skin-bg / --m-skin-border / --m-skin-fg` + 局部 role + `data-m-solved / ratio / alpha / tone / lifted / primary / kind / c / b`；kit 在浮层开合与通知增减时派发 `m-overlay-change`，skin rAF 重解（不做全页 MutationObserver，避免报告弹窗重绘自激）；报告 items 带 `kind / under / scrim / inverted`，报告弹窗自身也入列；6 类浮层 CSS 改为消费 `var(--m-skin-*, 静态回退)`，气泡箭头 `--arrow-background` 跟随。
- **自检 25 → 26 条**：+`overlay-contrast`（可见浮层必须已求解、kind 合法、ratio ≥ 4.5、令牌齐；smoke 注入 ratio 4.10 反例证实会红）；`skin-contrast` 范围扩为「卡面 + 浮层」并校验 `data-m-skin-c`。
- **真实像素对账（C2）**：新增 `npm run pixel-audit`（`test/pixel-audit.js`，零依赖 CDP）：4 场景（深 / 浅 × 默认壁纸 / 程序化亮色壁纸）×（2 卡面 + 6 浮层）= **32 样本**；隐藏子节点与文字 → 整屏截图 → 页面内 canvas 解码 → 3×3 网格取背景、计算样式取前景 → 实测最坏点对比度 vs `data-m-skin-ratio`；阈值 ΔRGB ≤ 12 且 |Δratio| ≤ 0.30 → **26 一致 / 6 超差**（卡面 ×2：3×3 最坏点吃进壁纸渐变方差，ΔRGB 均值仅 0.8；通知 ×4：backdrop-filter blur(20px) saturate(1.2) 未建模）；**模型最低 9.48:1 · 实测最低 7.86:1（最坏点）**；报告 `docs/PIXEL-AUDIT.md` + 原始数据 `docs/pixel-audit.json`；超差只记录并归因，不自动调模型。
- **core**：不变量 472,593 → **514,262**（+ 浮层 5,952 例：4 种子 × 深浅 × 62 B × 6 类浮层 × page/card 背板，全部 ok 且 CR ≥ 4.5、极性与主色 / 次级可读性成立）。
- **smoke 90 → 98 项**：6 类浮层打开即解（kind / ratio / 令牌 / 报告行 / under）、开浮层跑自检（26/26）、ratio 反例、主题切换重解还原。
- 验收：smoke **98/98**；core **514,262**；自检 **26/26**（`file://` 直开）；颜色扫描 0/0；令牌扫描 0/0/coarse 1；`kit.bundle.js` 约 435 KB、`monet-kit.js` 约 306 KB。

## v0.3.1 · 2026-12-26（M3 第二批：状态实验室 + 契约表）- **状态实验室（图鉴 07）**：`.m-tabs` 切 8 个状态——内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界；每页写明「适用 / 不适用 + 理由」。点「首次加载」或「错」里的「重试」→ 切到「载」→ 约 0.9 秒后回「内容」；「异步校验」进入即开始检查（转圈、live 播报、结果只认最后一次）；「只读」用原生 `readonly` + `.m-alert[info]`；「部分成功」给失败清单 + 只重试失败项；「崩溃边界」演示 ErrorBoundary 组件层（`.m-error` 占位 + 重试重建小部件，`MonetKit.start(slot)` 重新水合）。新增 `.m-field` 只读态样式（`readonly` 虚线框 + 浅底，可聚焦可复制）。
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
