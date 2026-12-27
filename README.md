# Monet UI Kit · v0.7.0

原生 HTML 标准件 + 莫奈（M3）动态配色令牌 + Zag 无头行为内核。

它要省的不是"写一个按钮"的时间，而是**每次 vibecoding 都重新发明"按钮、对话框、下拉框该长什么样、该怎么交互"的时间**：标准件只有一套 DOM 与类名，难写的键盘 / 焦点 / 定位交给状态机，颜色只来自 49 个 `--md-sys-color-*` 变量，并且有一组会失败的断言盯着你有没有写歪。

> 自用模板，离线可用。双击 `index.html` 即可打开图鉴，不需要服务器、不需要联网。

---

## 1. 30 秒体验

1. 打开 `index.html`（或 `npm run check` 后看 `shots/`）。
2. 在「主题运行时」里点种子、切浅色/深色、拖 alpha / blur / radius / contrast —— 组件一行不用改。
3. 往下翻 32 张标准样例卡（M3 反馈与状态件 + M6 表单导航件 + M7 重件）：左边能点，右边是**唯一标准写法**与规则；再往下是 07 状态实验室（切 8 种状态 + 4 个故障注入开关）；打开任意浮层（对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知）时，皮肤驱动会对浮层实时求解并写回 `--m-skin-*`，真实像素对账见 `docs/PIXEL-AUDIT.md`。
4. 点右上角「契约自检」：26 条断言直接扫描当前页面。
5. 点「复制 AI 约定」：把这段贴进任何新会话，AI 就只会用标准件。

## 2. 目录

```
monet-ui-kit/
├─ index.html            图鉴 + 确认对话框 + 契约自检面板 + 角色表（静态骨架）
├─ kit.bundle.js         图鉴应用本体（含主题、标准件、图鉴、自检）— 由 src/main.js 打包
├─ monet-kit.js          纯净库入口（不含图鉴）— 新壳直接引这个
├─ vendor/mcu.iife.js    Google material-color-utilities 0.4.0（与 monet-glass-shell 同一份）
├─ styles/
│  ├─ tokens.css         ★ 唯一允许出现颜色字面量的样式文件（基线令牌，构建时生成）
│  ├─ kit.css            标准件样式：0 个颜色字面量，只读 --md-sys-color-* 与 --m-*
│  └─ page.css           图鉴页布局：同样 0 个颜色字面量
├─ src/
│  ├─ theme.js           种子 + 风格 + 明暗 + 对比度 → 49 个角色变量；材质参数 → --m-*；palette() 给求解器供色阶
│  ├─ core.js            ★ 零 DOM 求解核心：slotAlpha / solveGlass / solveBare / sampleFromData / pickReadable / pickPrimary / hoverComposite / overlayBackdrop
│  ├─ skin.js            ★ 皮肤驱动：壁纸 + 面纱 + blur → 200×125 采样画布 → 可见 .m-card 与打开的浮层（对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知）逐个求解 → 写回令牌与 data-m-solved
│  ├─ kit.js             标准件行为层：图标表、原生控件增强、dialog/drawer/menu/select/combobox/accordion/tabs/tooltip/toast 接线、alert / 状态块 / 字段 aria / 保存四态 / 上传 / 错误汇总 / 批量面板水合
│  ├─ gallery.js         图鉴、主题控制台、状态实验室（07）与故障注入（所有样例都从这里注册）
│  ├─ snippets.js        ★ 标准写法唯一真源（图鉴代码块、复制按钮、AI 约定都引用它）
│  ├─ audit.js           契约自检：26 条断言（结构 / 约定 / 可访问名称 / 颜色字面量 / 皮肤对比度（卡面+浮层）/ 令牌纪律 / M3 状态件 / 状态实验室 / 浮层求解）
│  ├─ wallpaper.js       壁纸（默认渐变 / 导入图片，resize 保留来源）+ 整图色调取种子 + 平均亮度
│  ├─ lib.js             纯净库入口
│  └─ main.js            图鉴应用入口
├─ scripts/gen-tokens.mjs  生成 styles/tokens.css 基线
├─ build.mjs             esbuild 打包 + 颜色字面量与令牌纪律扫描（结果注入自检）
├─ test/smoke.js         无头 Chrome 回归（129 项断言）
├─ test/core.test.mjs    core.js 的 Node 不变量扫描（51 万+ 断言，含浮层合成样例）
├─ test/shots.js         巡检截图（深/浅、各区块、窄屏）
├─ test/pixel-audit.js   C2 真实像素对账：模型值 vs 截图取色（npm run pixel-audit）
├─ docs/PROGRESS-v0.0.4.md  对照 v0.0.4 的进度、缺口与下一里程碑
├─ docs/M3-GAPS.md       M3 缺件清单与规格（三批全部完成）
├─ docs/COMPONENT-CONTRACT.md 组件契约：六族状态适用性矩阵 + 每标准件 API 表 + 反馈选择表 + 确认 / 禁用 / 只读语义
├─ docs/PIXEL-AUDIT.md    真实像素对账报告（C2：模型 vs 截图取色；超差只记录）
├─ CHANGELOG.md          版本记录（v0.1.0 → v0.7.0，每版对应验收数字）
├─ THIRD-PARTY-NOTICES.md 第三方许可（MCU Apache-2.0 / Zag MIT / Lucide ISC / esbuild MIT）
├─ AGENTS.md             给 AI 的硬约定（仓库级）
└─ README.md
```

> 文档地图：**怎么用**看本文件；**AI 每次会话先读**看 `AGENTS.md`；**现在做到哪、还差什么**看 `docs/PROGRESS-v0.0.4.md`（M3 缺件规格见 `docs/M3-GAPS.md`）；**状态适用 / API / 反馈选择**看 `docs/COMPONENT-CONTRACT.md`；**像素对账证据**看 `docs/PIXEL-AUDIT.md`；**每个版本改了什么**看 `CHANGELOG.md`；**第三方许可**看 `THIRD-PARTY-NOTICES.md`。图鉴页 `index.html` 是唯一验收现场（自动生成的 `shots/0*.png` 不入库，精选巡检图 `shots/s*.png` 入库）。

## 3. 新壳最小接入

把整个目录（或至少 `styles/tokens.css`、`styles/kit.css`、`vendor/mcu.iife.js`、`monet-kit.js`）放进新项目，新页面只写布局：

```html
<!DOCTYPE html>
<html lang="zh-CN" data-m-mode="dark">
<head>
  <link rel="stylesheet" href="monet-ui-kit/styles/tokens.css">
  <link rel="stylesheet" href="monet-ui-kit/styles/kit.css">
  <link rel="stylesheet" href="app.css"> <!-- 只写布局/栅格；颜色与圆角只用 var(--md-sys-color-*) / var(--m-*) -->
</head>
<body>
  <button type="button" class="m-btn" data-variant="filled">保存</button>

  <!-- …标准件结构照抄 index.html 里的样例，或看图鉴右侧「标准写法」… -->

  <script src="monet-ui-kit/vendor/mcu.iife.js"></script>
  <script src="monet-ui-kit/monet-kit.js"></script>
  <script>
    const theme = MonetKitLib.createTheme();  // 写入 49 个 --md-sys-color-* + --m-alpha/--m-blur/--m-radius
    MonetKitLib.start(document);              // 绑定 m-slider / m-dialog / m-menu / m-select / m-tabs / m-tooltip / popover / toast + alert / 状态块 / 字段 aria / 保存四态
    const wp = document.getElementById('m-wallpaper'); // 你的壁纸 canvas（程序化 / 系统壁纸）
    const skin = MonetKitLib.createSkin({ theme, canvas: wp });
    skin.start();                             // M2：对可见 .m-card 逐个采样求解（≥4.5:1），写 --m-skin-bg 与局部 role 覆盖
    // 换主题：theme.set({ seed:'#2563EB', style:'vibrant', dark:false, alpha:.72, blur:18, radius:1 })
    // 发通知：MonetKitLib.toast({ title:'已保存', description:'…', tone:'success' })
  </script>
</body>
</html>
```

要点：

- 页面自己不写组件 DOM：从图鉴复制标准写法；图鉴里没有的控件，先补图鉴再使用。
- 页面自己不写颜色、圆角、阴影、字号：只用 `var(--md-sys-color-*)` 与 `var(--m-*)`（字号/间距/层级令牌见 §6）。
- 玻璃面用 `.m-card`：皮肤驱动会写 `data-m-solved`、`--m-skin-bg`、`--m-skin-border`、`--m-hover-tint` 与局部 `--md-sys-color-*`，不要自己覆盖；不想要求解可标 `data-skin="off"`，`data-skin-name` 用作报告名。
- `data-m-mode` 由 `theme.set()` 自动维护（同时写 `color-scheme`），浅色下背景面纱会变厚，保证直接落在背景上的文字仍可读。

## 4. 标准件清单（v0）

| 标准件 | 类 / 入口 | 行为来源 | 关键约定 |
|---|---|---|---|
| 按钮 | `.m-btn` | 原生 `<button>` + CSS | `data-variant` ∈ filled / tonal / outlined / text / danger；`data-size` ∈ sm / md / lg；`disabled`；`aria-busy="true"`；`aria-pressed`（切换态）；要解释原因的禁用用 `aria-disabled="true"` + `aria-describedby`（保持可聚焦、可读屏，点击由应用说明原因） |
| 图标按钮 | `.m-icon-btn` | 原生 | 必须 `aria-label`；`data-variant` ∈ tonal / outlined；`data-size` |
| 卡面（玻璃） | `.m-card` | CSS + **皮肤驱动** | 未求解时 `--m-alpha` / `--m-blur` / `--m-radius`；被求解后写 `data-m-solved` ∈ ok / lifted / bare / fail、`data-m-skin-ratio`、`--m-skin-bg`、`--m-skin-border`、`--m-skin-fg`、`--m-hover-tint` 与局部 `--md-sys-color-*`，并带 `data-m-skin-c` / `data-m-skin-b`（模型合成色 / 背板，供自检与像素对账读取）；`data-opaque` 去玻璃；`data-skin="off"` 跳过求解 |
| 浮层求解（皮肤驱动） | 6 类浮层的 `content` / `.m-toast__inner` | **皮肤驱动**（打开即解） | `data-m-skin-kind` ∈ dialog / menu / select / popover / tooltip / toast；α：对话框 0.92、通知 0.93、菜单 / 选择器 / 气泡 1.0、工具提示 1.0 反相；背板 = 壁纸采样 →（被覆盖时取最上层卡面合成色 C）→（对话框再叠 44% scrim），`core.overlayBackdrop` 合成后走同一 `solveGlass`；写回同一套令牌与 `data-m-solved / ratio / alpha / tone / lifted / primary / kind / c / b`；浮层开合 / 通知增减 → `m-overlay-change` 触发重解 |
| 徽标 | `.m-badge` | CSS | `data-tone` ∈ primary / tertiary / error / outline；不承载点击 |
| 输入框 | `.m-field` | 原生 `<input>` + Kit 自动 aria 关联 | `<label>` 包住整块；错误态 `data-invalid` + `.m-field__helper`；Kit 自动给 helper 配 `id` 并写进 input 的 `aria-describedby`，`data-invalid` 与 `aria-invalid="true"` 自动同步（属性观察，不用重跑 start）；禁用用原生 `disabled` |
| 开关 | `.m-switch` | 原生 checkbox + `role="switch"` | 零 JS |
| 滑杆 | `.m-slider` + `data-m-slider` | 原生 `<input type=range>` + 4 行增强 | 输出框 `data-m-slider-output` 自动填；`data-decimals` / `data-suffix` / `data-sign` |
| 选择器 | `[data-m-select]` | **Zag select** | `data-part` 固定：label / trigger / value-text / indicator / positioner / content / list / item / item-text / item-indicator；`data-default-value`；`data-placeholder` |
| 标签页 | `[data-m-tabs]` | **Zag tabs** | trigger 与 content 的 `data-value` 成对；`data-default-value` |
| 下拉菜单 | `[data-m-menu]` | **Zag menu** | trigger / positioner / content / item（`data-value` 必填）/ separator；危险项 `data-tone="danger"` |
| 工具提示 | `[data-m-tooltip]` | **Zag tooltip** | trigger 在 root 内；`data-placement`、`data-open-delay`；只放说明文字 |
| 确认对话框 | `[data-m-dialog]` + `data-m-dialog-open="id"` | **Zag dialog** | 必须有 title 与 description；关闭/确认按钮用 `data-m-dialog-close` / `data-m-dialog-confirm`；确认事件 `m-confirm` 冒泡 |
| 通知 | `MonetKit.toast({...})` | **Zag toast** | `tone` ∈ info / success / warning / error；默认 2.6–5.2 秒自动消失（`duration` 夹在 1.2–12 秒）；同文案合并；最多同时 3 行逐行堆叠（新卡片贴右下角、旧卡片上移，300ms 过渡）；第 4 张起**顶掉最早一张**（AntD 式，不排队）；悬停/聚焦暂停；`action: { label, onClick }` 做撤销；**error 级必须带 action（重试 / 去处理，6 秒窗口）或在 description 里指向页面内的 `.m-error` / `.m-alert`**；被顶掉 / 静音期间 / 错误级通知进「通知历史」并标待销项，顶栏徽标显示数量，可在历史弹窗里销项；顶栏「静音通知」/ `MonetKit.muteToasts(60000)` 暂屏蔽 60 秒 |
| 行内提示 / 横幅 | `.m-alert` + `data-layout="inline\|banner"` + `data-tone` | CSS + 水合 | tone ∈ info / success / warning / error（缺省 info）；warning / error 自动 `role="alert"`，其余 `role="status"`；图标按 tone 自动注入（info / circle-check / alert / circle-x）；部件 `__icon` / `__body` / `__title` / `__desc`，可加 `.m-btn` 动作；关闭按钮带 `data-m-alert-close` → 隐藏并冒泡 `m-dismiss`；持续可见的问题写它，不进 toast |
| 空态 | `.m-empty` + `data-kind` | CSS + 水合 | kind ∈ first / no-result / cleared / forbidden；必须齐「说明 + 引导 + CTA」：`__title` + `__desc` + `__actions` 至少 1 个 `.m-btn`；`__icon` 自动注入（inbox；forbidden 用 lock）；加载失败不得用空态，空态里不得放骨架屏 |
| 骨架屏 | `.m-skeleton` + `data-shape`，`.m-skeleton-group` | CSS + 水合 | shape ∈ line / title / block / circle；`data-width` ∈ short / medium；每块自动 `aria-hidden="true"`，外层容器必须 `aria-busy="true"` + `.m-sr-only`「加载中」；脉冲动画在 reduced-motion 下停止；纯装饰 |
| 错误块 | `.m-error` | CSS + 水合 | `role="alert"`，`__title` 自动配 id 并写 `aria-labelledby`；`__icon`（alert）自动注入；必给「原因 + 下一步」：`__title` + `__desc` + `__actions`；能重试用 `data-m-retry` → 冒泡 `m-retry`（`detail.kind` = `data-error-kind`）；不能重试必须给替代出路（其他 `.m-btn`） |
| 保存四态 | `.m-save` + `data-m-save` + `data-state` | CSS + `MonetKit.setSaveState` | state ∈ dirty / saving / saved / error；文案 / 图标 / `role="status" aria-live="polite" aria-atomic="true"` 由 Kit 写；saved 显示「已保存于 HH:mm」（`data-saved-at` 可预设，时间线常驻）；`data-label-dirty/saving/saved/error` 可覆写文案（saved 支持 `{time}`）；error 内置「重试」按钮 → 冒泡 `m-save-retry`；`setSaveState(el, state, { at?, rev? }) → { applied, rev }`：saving / dirty 自增 rev，带旧 rev 的 saved / error 被丢弃 |
| 轻确认气泡 | `[data-m-popover]` | **Zag popover** | `data-part`：trigger / positioner / content / arrow / title / description / close-trigger；确认按钮 `data-m-popover-confirm` → 关闭并冒泡 `m-confirm`；`data-placement`（缺省 bottom）；非模态、Esc / 外部点击关闭、焦点进层并归还 trigger；`MonetKit.popover(scope)` 取实例 |

事件：菜单选择 → `m-select`（`detail.value`）；选择器/标签页变化 → `m-change`；对话框与轻确认确认 → `m-confirm`；提示关闭 → `m-dismiss`；错误块重试 → `m-retry`（`detail.kind`）；保存失败重试 → `m-save-retry`。全部冒泡，可委托。

图标：只允许 `<span class="m-icon" data-m-icon="名称"></span>`，由 Kit 注入 SVG 并加 `aria-hidden="true"`。当前 21 个：check / x / chevron-down / plus / trash / info / copy / sliders / refresh / sun / moon / alert / search / bell / bell-off / history / image / inbox / lock / circle-check / circle-x。新增图标改 `src/kit.js` 的 `ICONS`。

## 5. 契约是怎么被强制的

只写文档没用，这里用四层把标准钉住：

1. **唯一真源**：`src/snippets.js` 是标准写法的唯一出处；图鉴右侧代码块、样例右上角「复制」、`AGENTS.md` 都指向它。
2. **图鉴即验收单**：32 张样例卡注册在 `src/gallery.js`（01 按钮 / 02 表单（含勾选/单选/多行/数字/可搜索下拉/错误汇总/上传） / 03 浮层（含侧滑面板） / 04 导航（含分页/步骤条） / 05 反馈（含批量结果面板/进度条） / 06 状态块（含折叠面板））；（01 按钮 / 02 表单（含勾选/单选/多行/数字/分段） / 03 浮层 / 04 导航（含分页/步骤条） / 05 反馈（含进度条） / 06 状态块）；每个样例必须带动手能点的实时预览 + 标准写法 + 规则；另有 07 状态实验室（8 个状态切页 + 4 个故障注入开关 + 保存 playground），每个切页写明「适用 / 不适用 + 理由」。没有样例的东西不算标准件。
3. **契约自检（26 条断言，页面里跑）**：
   令牌完整 · 组件样式零颜色字面量 · 所有 button 有 type · 图标按钮有 aria-label · 图标已水合且隐藏 ·
   变体/尺寸白名单 · 标准件零内联颜色 · 对话框结构 · 选择器结构 · 菜单结构 · 标签页值成对 ·
   表单控件有可访问名称 · 对话框触发器引用有效 · 标准样例齐全带代码 · 通知生命周期与静音入口 · 通知历史与销项入口 ·
   皮肤求解对比度（已求解卡面 ≥1、全部 ratio ≥ 4.5、无 fail、求解令牌齐全）· 字号/层级令牌纪律（kit.css 原始字号 0 / 数字 z-index 0 / coarse 块存在）·
   **M3 新增 8 条**：提示/横幅（tone 白名单、role 对应、图标已注入、关闭按钮有名称）· 状态块（空态三件套 + kind、错误块原因+出路+labelledby、骨架屏 aria-hidden 且在 aria-busy 容器内）· 保存四态（白名单、live region、时间线、error 带重试）· 字段 aria（helper 进 aria-describedby、失效写 aria-invalid）· 轻确认气泡结构 · 禁用原因可达（aria-disabled 必须有 aria-describedby 或 title）· 状态实验室（≥6 个状态切页成对且各有「适用」说明、故障注入 4 开关有名称、保存 playground 就位）· 浮层求解（可见浮层必须已求解、kind 合法、ratio ≥ 4.5、令牌齐）。
   它是真会失败的：`test/smoke.js` 里专门注入过缺 `type` 的按钮与 8 种 M3 坏样本（改错 role、骨架屏移出 aria-busy、保存状态写非法值、删掉 aria-describedby、清空气泡描述、删掉禁用原因、清空实验室切页说明、把打开的对话框 ratio 改成 4.10），断言对应 id 必须报错、恢复后全绿。
4. **AI 约定**：`AGENTS.md` / 页面「复制 AI 约定」。每次新会话先贴，把"自由发挥"换成"先查图鉴、只用标准件、自检通过"。
5. **皮肤求解也被断言**：`src/skin.js` 把 `data-m-solved` / `data-m-skin-ratio` 写在卡面与浮层上；自检第 17 条（卡面 + 浮层）与第 26 条（可见浮层）都要求 ≥4.5:1；`npm run test:core` 在 Node 里扫 51 万+ 求解不变量（含 3,448 条抬升样例与 5,952 例浮层合成）；smoke 注入过「标成未达标」的卡面与「ratio 4.10 的对话框」验证 `skin-contrast` / `overlay-contrast` 会红。

扩展一个新控件的顺序：先在 `gallery.js` 加样例与标准写法（`snippets.js`）→ 在 `audit.js` 加对应断言 → `npm run check` 全绿 → 再在业务里用。

## 6. 主题运行时

```
seed（hex）+ style（tonalSpot / vibrant / expressive / content / neutral / monochrome）
  + dark（bool）+ contrast（-1…1）
        │  MCU：Hct → Scheme* → MaterialDynamicColors
        ▼
49 个 --md-sys-color-*（写在内联 <html> 上，tokens.css 只是首屏基线）
```

材质参数：`--m-alpha`（底色浓度，0.55–0.96）、`--m-blur`（模糊 0–40px）、`--m-radius`（圆角系数 0–1.6，乘到 `--m-r-xs/sm/md/lg`）——只改 CSS 变量。

- **底色浓度 alpha 是干嘛的**：玻璃卡面「自身底色」的不透明度请求值 α_req。0 = 完全透明（只剩文字压在壁纸上），1 = 完全不透明盖住壁纸。它同时决定三件事：① 实际写进卡面的背景 `--m-skin-bg = rgba(G, α)`；② 求解器选色阶时的背景权重 `wBg = 1 − 0.8α`（α 越高越不跟局部背景走、越趋同统一基色）；③ 请求值下所有色阶都达不到 4.5:1 时，「自动抬升」按 0.05 步进把 α 抬高直到达标，并在报告里显示 `α 0.62 → 0.75` 与「已抬升」；关掉自动抬升则如实标「未达标」。
- **模糊 blur 是干嘛的**：`backdrop-filter: blur(var(--m-blur))` 的半径，决定背后壁纸被磨平 / 乳化的程度——0 = 背后清晰可见，越大越毛玻璃、越看不清图案。它同时也是求解器采样矩形的外扩 `pad`（四边各多采 blur px，因为模糊会把周围像素混进来）。按不变量 blur 不改变色相与色板，只改观感与采样宽度。

### 6.2 壁纸：换图 / 取色 / 恢复默认

- 控制台「候选种子色」区：4 个从当前壁纸量化出来的候选色块（推荐项在最左，标注「整图色调」或「主色簇 · 推荐」；悬停看标签），点任意一个即切换种子；同区还有 **从壁纸取色**、**换壁纸**（`#btnWallPick` → 隐藏 `input[type=file]`，也可把图片直接拖进页面）、**恢复默认壁纸**（仅在自定义壁纸时出现）。接受 png / jpg / webp / gif 等，≤ 24 MB。
- 导入后一条链：图片按 cover 铺满视口 canvas → 从新壁纸重新取种子（整图色调：HCT 色相环形加权平均）→ 49 角色重算 → 按壁纸平均亮度自适应面纱 → 皮肤驱动重采样重解 → toast 报「种子 / 可见面数 / 面纱百分比」；状态行显示 `壁纸：文件名（本次会话）`。
- **自适应面纱**：浅色固定 68% 背景色；深色基础 32%，壁纸平均亮度高时按 `(lum − 0.10) / lum` 加厚（上限 86%），写入 `--m-scrim-pct`；`.m-scrim` 与皮肤驱动的采样画布读同一个 `theme.scrim()`，直接压在壁纸上的文案与求解结果同步变稳。
- **恢复默认壁纸**：回到程序化渐变 + 重新量化默认壁纸的 4 个候选（种子 = 候选[0]）+ 默认面纱 32%。resize 时 `drawWallpaper()` 按当前来源重画（默认渐变或上次导入的图），不会把自定义壁纸弄丢。
- 自定义壁纸只存在本次会话内存里，**刷新后回到默认渐变**（持久化属 M4 本地存储）。
- **滚动条（v0.2.2 加固）**：三个**实色**根级令牌 `--m-scrollbar-thumb / --m-scrollbar-track / --m-scrollbar-thumb-hover`（由 `theme.apply()` 内联写在 `<html>` 上，取 `outline / surface-container / on-surface-variant` 的当前 hex）；`* { scrollbar-color: thumb track; scrollbar-width: thin }` + `::-webkit-scrollbar-*` 同步消费。不用 color-mix / 半透明，且内联在根上，既不会被皮肤驱动写进卡片的局部 `outline-variant` 冲淡，也不会在个别 WebView 里因解析失败回退成系统黑色滚动条；代码框、弹窗、选择器列表、页面滚动条全部一致。
- **缓存破版本**：`build.mjs` 会把 `index.html` 里 `styles/tokens.css / kit.css / page.css / kit.bundle.js` 的引用自动写成 `?v=<package.version>`，避免预览 WebView / 浏览器缓存继续加载旧 CSS / JS。

### 6.1 皮肤驱动（M2）

```
壁纸 canvas ──(blur·k + cover)──▶ 200×125 采样画布 ──(+ 背景色面纱 暗 32% / 浅 68%)──▶ getImageData
视口内 .m-card 的 rect ──(pad = blur)──▶ sampleFromData → B
B + slotAlpha(alpha, 槽偏移) + auto + light → solveGlass → { F, G, C, alpha, tone, ratio, ok, adjusted }
浮层（v0.4.0）：打开的浮层 rect ──(pad = blur)──▶ 壁纸采样 B0
              ──被卡面覆盖：取最上层卡面合成色 C（under=card）──▶（对话框再叠 scrim 44%）──▶ overlayBackdrop → B
B + α（dialog .92 / toast .93 / menu·select·popover 1.0 / tooltip 1.0 反相）→ solveGlass → 同一套写回
写回：--m-skin-bg = rgba(G,α) · --m-skin-border · --m-skin-fg · --m-hover-tint · 局部 --md-sys-color-{on-surface, on-surface-variant, primary, outline, outline-variant}
标记：data-m-solved = ok | lifted | bare | fail · data-m-skin-ratio · data-m-skin-alpha · data-m-skin-tone · data-m-skin-lifted · data-m-skin-primary · data-m-skin-c / b · data-m-skin-kind（浮层）
```

- **目标**：`.m-card`（`[data-opaque]` / `[data-skin="off"]` 跳过）与打开的 6 类浮层，只解视口 ±96px 内的面；壁纸是 fixed 的，所以 scroll / resize / 主题变化后按 rAF 重算（`main.js` 在 resize 重画壁纸后也会立刻 `skin.solve()`）；浮层开合与通知增减由 kit 派发 `m-overlay-change` → 皮肤驱动 rAF 重解（不用全页 MutationObserver，避免报告弹窗重绘自激）。
- **二次令牌**：正文 F 来自求解；次级文字（on-surface-variant）取 `neutralVariant` 色阶里第一个对 C ≥ 4.5 的；主色取 `primary` 色阶里第一个对 C ≥ 4.5 的（主题方向优先、反相兜底），都够不到时回退 F 并标 `data-m-skin-primary="fallback"`（32264 例里 24 例）。
- **hover 状态层**：染色改为「远离文字」方向——深色面 `--m-hover-tint: var(--md-sys-color-scrim)`（加黑）、浅色面 `var(--md-sys-color-surface-bright)`（加白），outlined/text 按钮与图标按钮的 hover/active 背景消费它，因此 hover 后对比度只升不降；报告里带 `hoverRatio`。
- **自动抬升开关**：控制台「自动抬升」关掉时 `auto=false`——α 不够只会如实标「未达标」，不会偷偷改参数；默认开（0.05 步进）。
- **求解报告**：控制台状态行（`玻璃求解：N 个可见面 · 最低 x:1 · 已抬升 n · 未达标 m · 自动抬升开/关`）+「求解报告」弹窗（每面：状态、对比度、hover 后、α 请求→实际、tone、B、次级/主色比、4 个色块）；报告 items 带 `kind`（card / dialog / menu / select / popover / tooltip / toast）、`under`（page / card，浮层背板来源）、`scrim`、`inverted`；报告弹窗自身也会被求解并列出（`shots/s19-skin-report.png` 即证据）。
- **浮层求解（v0.4.0）**：见上图；6 类浮层打开即解（α 与极性见目录表），不透明浮层（α=1）实测偏差 0；真实像素对账见 `docs/PIXEL-AUDIT.md`。
- **令牌纪律（v0.5.0 密度阶落地）**：`--m-fs-*`（11…19px，不随密度缩）、`--m-space-*`（2…32px，`calc(Npx * var(--m-density))`）、`--m-h-sm/md/lg`（28/34/40px × density）、`--m-z-*`（topbar 40 / select 62 / menu 64 / popover 66 / tooltip 72 / dialog 80–81 / toast 100）、`--m-touch-min: 44px`（**永不随密度缩**）；`html[data-density=compact|spacious]` 三档切换，`html[data-motion=system|reduce|full]` 动效三态（OS 减少偏好可被 full 豁免）；`@media (prefers-contrast: more)` 下 outline-variant 强化到 outline；`kit.css` 字号与 z-index 全部走令牌（构建扫描 0/0），`@media (pointer: coarse)` 下热区 ≥44px。

### 6.3 候选种子色（壁纸量化）

- **来源**：`src/wallpaper.js` 的 `extractCandidates(canvas, 4)` —— 壁纸缩到 160×90 → `MCU.QuantizerCelebi.quantize(px, 128)` → 4 个候选：① 整图色调（HCT 色相环形加权平均，权重 chroma²×面积；彩度 ≥8 时作推荐项）；② 主色簇（`Score.score` 的 top1，整图色调彩度不够时它当推荐项）；③ 其余彼此色相 / 明度差 > 28 的主色簇；④ 簇不够时补主色相的 ±24° / ±48° 变体（同 `monet-glass-shell` 的 `pickCandidates` 思路）。
- **何时重算**：启动（用默认壁纸算完并把候选[0] 设为初始种子）、换壁纸（导入即重算候选并选新推荐项）、恢复默认壁纸、点「从壁纸取色」、重置主题（种子回到当前候选[0]）。每张色块有 `data-seed` 与 `aria-pressed`，只高亮当前种子那一张。
- **没有固定预设色板了**：种子全部来自当前壁纸的量化；`DEFAULT_THEME.seed`（#6750A4）只作为量化失败时的回退与 `tokens.css` 首屏基线。量化用 MCU 的 WSmeans，不同次运行簇结果可能有细微浮动（推荐项「整图色调」稳定）。

## 7. v0 边界（如实说）

- **反馈与状态件（v0.3.0 + v0.3.1，M3 第一、二批）**：第一批（v0.3.0）：`.m-alert`（inline / banner，4 tone，自动 role 与图标，可关）、`.m-empty`（4 kind，三件套断言）、`.m-skeleton`（4 shape + 可选宽度，自动 aria-hidden，外层 aria-busy + `.m-sr-only` 文案）、`.m-error`（原因 + 出路，`data-m-retry` → `m-retry`）、`.m-save` 四态（`setSaveState` + rev 竞态保护 + `m-save-retry`）、轻确认气泡 `[data-m-popover]`（Zag popover 1.49.4）、错误 toast 重试标准写法、字段 aria 自动关联、`aria-disabled` 禁用原因规范。第二批（v0.3.1）：图鉴「07 状态实验室」（8 个切页：内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界，每页标适用 / 不适用 + 理由，标签页可用 ←/→/Home/End 切）；保存四态 playground；4 个故障注入开关（下一次保存失败 / 字段异步校验失败 / 慢网 1.2s / 静音期间连发 5 条，只影响本页演示、刷新复位）；ErrorBoundary 组件层演示（`.m-error` 占位 + 重试重建小部件）；`docs/COMPONENT-CONTRACT.md`（六族状态矩阵 + API 表 + 反馈选择表）。M3 第三批（v0.4.0）已完成：浮层求解 + `docs/PIXEL-AUDIT.md` 真实像素对账；`.m-save` 的 rev 与时间只在内存不落盘；`.m-alert` 关闭只置 `hidden`；气泡不 portal、箭头纯色；`ErrorBoundary` 的运行时全局捕获（`window.onerror` / `unhandledrejection`）归 M4 壳层；批量结果面板、离线状态条、全局结果页归 M4 / M5。
- **通知（v0.1.2）**：AntD 式溢出——最多同时 3 行逐行堆叠（新卡贴右下角、旧卡上移），第 4 张起顶掉最早一张、不排队；被顶掉 / 静音期间 / 错误级通知进入「通知历史」并标「待销项」（顶栏「通知历史」徽标显示数量），可在历史弹窗里单条销项（可反悔）、全部销项、清空已销项。另有 2.6–5.2 秒自动消失（上限 12 秒）、同文案合并、悬停/聚焦暂停、action 撤销、静音 60 秒汇总；通知历史只在本次会话内存里（≤60 条，不落盘）。
- **M3 求解范围（v0.4.0）**：卡面 + 6 类浮层全部进皮肤驱动；浮层背板是近似模型（中心点覆盖卡面 + 44% 遮罩；未建模 `backdrop-filter` 的 blur / saturate 与整页混合）；不透明浮层（α=1）实测偏差 0，对话框 / 通知偏差 ≤ ΔRGB 13；对账明细见 `docs/PIXEL-AUDIT.md`（32 样本 · 26 一致 · 6 超差，实测最低 7.86:1）。
- **壁纸边界**：导入的壁纸只在本次会话内存（刷新回默认渐变）；只接受 `image/*` 且 ≤24 MB；取色是整图色调均值（不做分区取色——分区在皮肤驱动的每卡采样里）；自适应面纱只调 `--m-scrim-pct`，不改色板；`createSkin({ canvas })` 在别的项目复用时，需要同样把壁纸画进传入的 canvas，并在换图后调用 `skin.solve()`。
- 采样画布 200×125 是均值模型：未建模 `backdrop-filter` 的 `saturate()`、显示器色域、子像素与文本抗锯齿；报告的 ratio 是模型值，像素实测对账见 `docs/PIXEL-AUDIT.md`（C2，超差只记录）。
- 自动抬升分支在图鉴默认壁纸 + α≥0.55 下不触发（默认 12:1 左右），由 core 扫描 3,448 例抬升 + fail 分支覆盖；报告里的「已抬升 / 未达标」徽标要真实场景才会亮。
- 主色边缘回退：32264 例中 24 例 primary 色阶够不到 4.5，回退正文色并在报告里标「主色回退正文色」。
- 主题切换 / 滚动后求解是 rAF 异步（约 1 帧）；极低 α（<0.02）走裸文字分支已有逻辑但控制台滑杆下限是 0.55，暂未开放。
- **浮层未 portal 到 body**：菜单 / 选择器 / 提示的 positioner 在标准件根内绝对定位（`z-index` 由 `--z-index` 给），祖先带 `transform` 或 `overflow: clip` 会被裁。图鉴已经避开；浮层求解已接入（v0.4.0），portal 仍未做（v1 再定）。
- **选择器未接 hidden native select**，表单提交/必填校验未接；**combobox（可搜索）、日期选择、数据表格、树、命令面板**未做。
- **图标 21 个**，按需扩充。
- **契约自检是结构与约定检查**，不是完整 WCAG 审计；对比度、读屏实测、真实键盘遍历仍要靠 smoke 测试与人工。
- 主题切换只重写变量、不重排 DOM，但 49 角色 × 每次滑动都会重算（毫秒级）；求解由皮肤驱动在 rAF 里完成，可见卡面在下一帧切到新解。
- 依赖版本：Zag 包 1.49.3–1.49.5（`overrides` 锁定 core/types/utils/store/dom 1.49.4；`@zag-js/popover` 固定 1.49.4），esbuild 0.28.2；`monet-kit.js` 约 303 KB、`kit.bundle.js` 约 405 KB（已压缩）。

## 8. 命令

```bash
npm run build       # 生成 tokens.css + 颜色/令牌扫描 + 打包 kit.bundle.js 与 monet-kit.js
npm run test:core   # Node：core.js 求解不变量扫描（47 万+ 断言）
npm run check       # build + test:core + test/smoke.js（无头 Chrome/Edge，98 项断言；CHROME_PATH 可指定浏览器）
npm run pixel-audit # C2 真实像素对账（模型 vs 截图取色），生成 docs/PIXEL-AUDIT.md 与 docs/pixel-audit.json
npm run shots     # 巡检截图到 shots/
node test/smoke.js --shots   # 断言同时把关键状态截到 shots/0x-*.png
```

## 9. 与 monet-glass-shell 的关系

- 复用了 `monet-glass-shell/vendor` 里的 MCU 0.4.0 与"整图色调"取种子思路（`src/wallpaper.js`）。
- 设计语言沿用：13px UI 字体、8/10/14/20 圆角阶梯、`color-mix` 玻璃面、克制的动效。
- 求解语义与 `monet-glass-shell/app.js` 的 `solveGlass / solveBare / slotAlpha / TONES / TARGET_CR` 一致，已抽成零 DOM 的 `src/core.js` 由本仓库维护；尚未合并回壳（M4：让壳改为消费本仓库的 core/skin/标准件，替换它自己的 app.js 求解与手写控件）。

## 10. 进度与路线（v0.0.4）

对照《前端交互动作 · 数据类型 · 组件映射 v0.0.4》的逐项状态（已做/部分/未做/N/A+理由）、通知生命周期与 §4 的对应、以及 M2–M5 里程碑，见 `docs/PROGRESS-v0.0.4.md`；M3 缺件规格与批次见 `docs/M3-GAPS.md`，状态适用 / API / 反馈选择契约见 `docs/COMPONENT-CONTRACT.md`，像素对账证据见 `docs/PIXEL-AUDIT.md`。现状：M1 标准件与通知生命周期完成；M2 皮肤驱动首版完成（可见 `.m-card` 求解 + 求解报告 + 令牌纪律/44px 热区 + 自定义壁纸/自适应面纱/滚动条跟随主题）；M3 三批全部完成（v0.3.0 / v0.3.1 / v0.4.0）：`.m-alert` / `.m-empty` / `.m-skeleton` / `.m-error` / `.m-save` 四态 / `[data-m-popover]` 轻确认 / 错误 toast 重试 / 字段 aria / 禁用原因 + 07 状态实验室 + `COMPONENT-CONTRACT.md` + **卡面与 6 类浮层全部求解**（26 断言 · 98 smoke · core 514,262 · 像素对账 32 样本 26 一致 / 6 超差）；下一步 M4 并入 `monet-glass-shell` 做壳层。
