# AGENTS.md · Monet UI Kit

本项目是自用的原生 HTML 标准件库（Monet UI Kit）。在这个仓库或任何引入它的壳项目里做 UI，必须遵守下面的约定。完整说明见 `README.md`，进度与缺口见 `docs/PROGRESS-v0.0.4.md`（M3 缺件规格 `docs/M3-GAPS.md`），状态适用 / API / 反馈选择契约见 `docs/COMPONENT-CONTRACT.md`，像素对账证据见 `docs/PIXEL-AUDIT.md`，一切以 `index.html` 图鉴为准。

## 硬性规则

1. 只用图鉴里出现过的标准件与类名：`m-btn` / `m-icon-btn` / `m-card` / `m-badge` / `m-field` / `m-switch` / `m-slider` / `m-select` / `m-menu` / `m-tooltip` / `m-tabs` / `m-dialog` / `m-toast`（`MonetKit.toast()`）/ `m-alert` / `m-empty` / `m-skeleton` / `m-error` / `m-save` / `[data-m-popover]`。不要发明新组件、新前缀、新变体。
2. 不写颜色字面量，不写圆角、阴影、字号；只用 `var(--md-sys-color-*)` 与 `var(--m-*)`。需要新的颜色语义时，先用已有角色，或先改 Kit 再使用。
3. 按钮必须有显式 `type`；只含图标的按钮必须有 `aria-label`；图标只写 `<span class="m-icon" data-m-icon="名称"></span>`，名称必须在 `src/kit.js` 的 `ICONS` 里。
4. 浮层（对话框 / 菜单 / 选择器 / 轻确认气泡 / 提示 / 通知）只用 Kit 的结构（`data-m-dialog` / `data-m-menu` / `data-m-select` / `data-m-popover` / `data-m-tooltip` / `MonetKit.toast`），不要手写定位、焦点陷阱、外部点击关闭、`role` 与 `aria-*` 状态（由状态机或水合写）。
5. 图鉴里没有的控件或状态：停下来先说明需求，先在图鉴补标准样例与标准写法（`src/gallery.js` + `src/snippets.js`），在 `src/audit.js` 补断言，`npm run check` 全绿后再在业务里使用。状态的「适用 / 不适用 + 理由」、每标准件 API、反馈选择查 `docs/COMPONENT-CONTRACT.md`；空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界先在「状态实验室」（图鉴 07）里切一遍。
6. 标准写法的唯一真源是 `src/snippets.js`；不要另起一份"示例"。
7. 颜色字面量只允许出现在 `styles/tokens.css`（以及 `src/wallpaper.js` / 种子列表这类主题数据里）。
8. 反馈：成功/失败/可撤销结果只用 `MonetKit.toast()`（自带生命周期：默认 2.6–5.2 秒、上限 12 秒、同文案合并、最多 3 张，第 4 张起顶掉最早一张、不排队、悬停/聚焦暂停；被顶掉或静音期间的记录进「通知历史」，用 `MonetKit.toastHistory()` / `setToastDone()` / `resolveAllToasts()` / `clearResolvedToasts()` 回看与销项）。不要把 toast 当常驻日志堆屏——持续可见的问题写进页面内：行内提示 / 横幅用 `.m-alert`（inline 或 banner），区块错误用 `.m-error`，空态用 `.m-empty`，加载用 `.m-skeleton`；error 级 toast 必须带 `action`（重试 / 去处理）或在 `description` 里指向页面内的 `.m-error` / `.m-alert`；可撤销动作必须提供 `action`「撤销」；暂时免打扰用 `MonetKit.muteToasts()`，不要自己写第二套 toast。
9. 玻璃表面一律用 `.m-card`（或带 `data-skin-name` 的玻璃容器），由 `src/skin.js` 的皮肤驱动求解并写 `data-m-solved`、`--m-skin-bg`、`--m-skin-border`、`--m-skin-fg`、`--m-hover-tint` 与局部 `--md-sys-color-*`；浮层（对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知）打开时同样由皮肤驱动求解（写 `data-m-skin-kind` 与同一套 `--m-skin-*`）。不要在已求解面上手写颜色、覆盖这些变量，也不要绕开求解器自己算对比度。
10. 确认与状态：低风险可撤销不确认；要防误触用 `[data-m-popover]` 轻确认；不可逆 / 高破坏才用 `[data-m-dialog]`。保存状态一律用 `.m-save` + `MonetKit.setSaveState(el, state, { rev })`（dirty / saving / saved / error；saved 常驻「已保存于 HH:mm」；error 内置重试冒泡 `m-save-retry`），不要自己写已保存文本；空态 `.m-empty` 必须齐「说明 + 引导 + CTA」，加载失败不得用空态；骨架屏 `.m-skeleton` 只做装饰并放在 `aria-busy="true"` 容器里；需要解释原因的禁用用 `aria-disabled="true"` + `aria-describedby`，不用原生 `disabled` 硬藏原因。
11. 完成后运行 `npm run check`（构建 + core 不变量 + 无头冒烟 98 项），并在浏览器打开 `index.html` 点「契约自检」（26 条）必须全部通过；交付说明里列出用到的标准件。

## 常用命令

```bash
npm run build   # tokens.css + 颜色/令牌扫描 + 打包 kit.bundle.js / monet-kit.js
npm run test:core  # core.js 的 Node 不变量扫描（47 万+ 断言）
npm run check   # build + test:core + test/smoke.js（98 项）
npm run pixel-audit   # C2 真实像素对账（生成 docs/PIXEL-AUDIT.md + docs/pixel-audit.json）
npm run shots   # 巡检截图到 shots/
```

## 改哪里

- 改求解核心（零 DOM）：`src/core.js`，改完跑 `npm run test:core`
- 改采样 / 求解目标（卡面 + 浮层）/ 写回令牌：`src/skin.js`（浮层触发走 `kit.js` 的 `m-overlay-change`）；改背板合成 / 求解数学：`src/core.js`（`overlayBackdrop` / `solveGlass`）+ `npm run test:core`；换主题/材质的色调函数：`src/theme.js` 的 `palette()`
- 加/改标准样例、主题控制台、状态实验室（07）与故障注入：`src/gallery.js`（+ `styles/page.css` 的 `.lab__*`）
- 改标准写法文本：`src/snippets.js`
- 改标准件行为（Zag 接线、图标表、toast、alert / 状态块 / 字段 aria / 保存四态水合、`setSaveState`、`m-overlay-change` 派发）：`src/kit.js`
- 改令牌/主题映射：`src/theme.js`（角色过滤与顺序在 `scripts/gen-tokens.mjs` 同步核对）
- 换壁纸 / 面纱 / 滚动条：`src/wallpaper.js`（默认与导入重画、取种子、平均亮度）、`src/theme.js` 的 `scrim()` / `setWall()`、`styles/kit.css` 的 `--m-scrollbar-thumb`
- 改样式：`styles/kit.css`（组件）、`styles/page.css`（图鉴页）。不得出现颜色字面量；`kit.css` 还不得出现原始 px 字号与数字 z-index（构建扫描强制），字号/间距/层级只用 `--m-fs-*` / `--m-space-*` / `--m-z-*`
- 改状态适用性 / API / 反馈选择契约：`docs/COMPONENT-CONTRACT.md`（与 `src/audit.js` 的 `state-lab` 断言同步）
- 加断言：`src/audit.js`，并在 `test/smoke.js` 里补一条对应检查（含"注入坏样本必须报错"的反例）
- 图鉴页静态骨架与对话框：`index.html`
