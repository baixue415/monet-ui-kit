# M3 缺件清单（已确认 · 三批全部完成：v0.3.0 / v0.3.1 / v0.4.0）

> 范围：只列本仓库（组件层）缺的标准件与能力。壳层（路由 / 持久化 / 撤销栈 / 命令面板 / App Shell）归 M4，不在本表。
> 依据：`docs/PROGRESS-v0.0.4.md` §4 的 M3 行与逐项表（R4 / R5 / R6 / S1-3 / S1-5 / S2-5 / S3-7 / S3-8 / 逐控件求解）；基线文档 §3.4、§4、§6.1。
> 状态：**三批全部完成**：第一批 A1–A9（v0.3.0）· 第二批 B1–B5（v0.3.1）· 第三批 C1–C2（v0.4.0：18 样例 / 26 自检 / 98 smoke / core 514,262 / 像素对账 `docs/PIXEL-AUDIT.md`）。
> 确认的默认决定：D1 Alert 合并为一个 `.m-alert[data-layout]` · D2 已保存常驻时间线 · D3 加 `@zag-js/popover@1.49.4` · D4 禁用原因用 `aria-disabled="true"` + `aria-describedby`。

## 0. 现状（v0.2.2，不重复列）

| 面 | 已有 |
|---|---|
| 标准件 13 类 / 样例 12 张 | 按钮、图标按钮、卡面 `.m-card`、徽标、输入框、开关、滑杆、选择器、标签页、下拉菜单、工具提示、确认对话框、通知（生命周期 / 合并 / AntD 式顶替 / 暂停 / 静音 / 历史销项） |
| 主题与皮肤 | 49 角色、风格 / 明暗 / 四材质参数、壁纸导入与 4 候选种子、自适应面纱、可见 `.m-card` 皮肤求解、滚动条令牌 |
| 强制层 | 18 条自检 · 53 项无头 smoke · 472,593 条 core 不变量 · kit.css 颜色字面量 0 / 原始 px 字号 0 / 数字 z-index 0 · 图标 17 |

## 1. M3 缺件总表

| 编号 | 缺件 | 现在缺什么 | 批次 |
|---|---|---|---|
| A1 | 行内提示 / 横幅 `.m-alert` | 无类、无样式；持续可见的问题没有标准落点（只能塞 toast） | 一（v0.3.0）✅ |
| A2 | 空态 `.m-empty` | 无类；空态三件套（说明 / 引导 / CTA）与四种 kind 无标准 | 一 ✅ |
| A3 | 骨架屏 `.m-skeleton` | 无类；加载态只有按钮 `aria-busy` 转圈 | 一 ✅ |
| A4 | 错误块 `.m-error` | 无类；「失败给出路 + 重试」没有标准块，重试事件不存在 | 一 ✅ |
| A5 | 轻确认气泡 `[data-m-popover]` | 只有 Modal Dialog 与 tooltip / menu；无锚定轻确认 | 一 ✅ |
| A6 | 保存四态 `.m-save` | 无指示器；`setSaveState`、`m-save-retry`、竞态 rev 均不存在 | 一 ✅ |
| A7 | Toast error 重试 action | 能力已有（action / duration），缺标准写法、样例按钮与硬规则 | 一 ✅ |
| A8 | 字段 aria 自动关联 | 未把 helper 与 input 用 `aria-describedby` 串起来，`data-invalid` 不写 `aria-invalid` | 一 ✅ |
| A9 | 禁用 + 可达原因 | `disabled` 不可聚焦，原因无规范、无断言（R5 / S1-4 遗留） | 一 ✅ |
| B1 | 组件状态实验室 | 图鉴只有静态样例，不能切 内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 | 二 ✅ |
| B2 | 故障注入最小版 | 不能一键模拟失败 / 慢网 / 静音溢出 | 二 ✅ |
| B3 | `COMPONENT-CONTRACT.md` | 缺状态适用性矩阵（适用 / 不适用 + 理由）、API 表、反馈选择表 | 二 ✅ |
| B4 | tabs 方向键断言 | tabs 走 Zag 键盘，但 smoke 没有方向键 / Home / End 断言 | 二 ✅ |
| B5 | ErrorBoundary | 组件层用 A4 `.m-error` 占位 + 重试；运行时全局捕获归壳层 M4 | 二 ✅ / M4 |
| C1 | 浮层求解 | dialog / menu / select / tooltip / toast / popover 仍走静态令牌，未进皮肤驱动 | 三 ✅ |
| C2 | 真实像素对账 | ratio 是均值模型值；缺截图取色的实测对账 | 三 ✅ |

## 2. 第一批缺件（A1–A9）规格

### A1 行内提示 / 横幅 `.m-alert`

| 项 | 约定 |
|---|---|
| 入口 | `.m-alert[data-tone="info\|success\|warning\|error"][data-layout="inline\|banner"]`；tone 缺省为 info，layout 缺省为 inline |
| 子件 | `__icon`（自动注入）、`__title`、`__desc`、`__action`（`.m-btn[data-variant="text"]`）；关闭按钮带 `data-m-alert-close` |
| 语义 | warning / error 由 Kit 写 `role="alert"`；info / success 写 `role="status"`；不手写 |
| 图标 | 按 tone 自动：info → info，success → circle-check，warning → alert，error → circle-x（形状不同，不只靠颜色） |
| 行为 | 点 `[data-m-alert-close]` → 所属 `.m-alert` 置 `hidden`，冒泡 `m-dismiss` |
| 规则 | 持续可见的问题写进 `.m-alert`，不进 toast；inline 放卡片 / 表单内，banner 通栏常驻、可关；**InlineAlert 与 Banner 共用一个 `.m-alert`，不另起 `.m-banner`** |

### A2 空态 `.m-empty`

| 项 | 约定 |
|---|---|
| 入口 | `.m-empty[data-kind="first\|no-result\|cleared\|forbidden"]` |
| 结构 | `__icon`（可省；forbidden 自动锁图标）+ `__title` + `__desc` + `__actions`（至少 1 个 `.m-btn`） |
| 四种 kind | first 首次使用（CTA：新建 / 导入示例）；no-result 筛选无结果（CTA：清除筛选）；cleared 清空后（CTA：新建 / 恢复）；forbidden 无权限（CTA：申请权限 / 返回） |
| 规则 | 说明 + 引导 + CTA 三件套必须齐；**加载失败不得用 Empty**（改用 A4 `.m-error`）；Empty 里不得放 `.m-skeleton` |
| 新增图标 | inbox（空态默认）、lock（forbidden） |

### A3 骨架屏 `.m-skeleton`

| 项 | 约定 |
|---|---|
| 入口 | `.m-skeleton[data-shape="line\|title\|block\|circle"]`；组合容器 `.m-skeleton-group` |
| 语义 | 每块 `aria-hidden="true"`；外层容器 `aria-busy="true"`，并放一个 `.m-sr-only` 的「加载中」文本 |
| 动效 | 单色脉冲（只用令牌色），`prefers-reduced-motion: reduce` 时停动画 |
| 新增工具类 | `.m-sr-only`（视觉隐藏、读屏可见；全 Kit 唯一的通用工具类） |
| 规则 | 纯装饰，不承载文案、不代替空态；数据到了就整块换掉，不在骨架里塞按钮 |

### A4 错误块 `.m-error`

| 项 | 约定 |
|---|---|
| 入口 | `.m-error`；部件 `__icon`（默认 alert，自动注入）、`__title`、`__desc`、`__actions` |
| 语义 | `role="alert"`；Kit 给 `__title` 自动配 id 并写 `aria-labelledby` |
| 重试 | 重试按钮带 `data-m-retry`（`.m-btn`，tonal 或 outlined）；点击冒泡 `m-retry`（`detail: { kind }`，`kind` 取 `data-error-kind`，可省） |
| 不可重试 | 不放 `data-m-retry` 时，`__actions` 里必须有 ≥1 个替代出路按钮（改输入 / 申请权限 / 返回），且 `__desc` 说明为什么 |
| 规则 | 错误块必须同时给「原因 + 下一步」；区块级 / 页面级错误用它，toast 只做瞬时告知 |

### A5 轻确认气泡 `[data-m-popover]`

| 项 | 约定 |
|---|---|
| 入口 | `[data-m-popover]`；Zag popover 1.49.4（新依赖 `@zag-js/popover@1.49.4`，与现有 core / types / utils / popper 同版） |
| 结构 | `data-part`：trigger（在 root 内）、positioner、content、arrow、title、description、close-trigger；确认按钮 `data-m-popover-confirm`；`data-placement` 缺省 bottom |
| 行为 | 非模态（无遮罩、不锁滚动）；Esc / 外部点击关闭；打开时焦点进 content，关闭后归还 trigger；确认后关闭并冒泡 `m-confirm` |
| API | `MonetKit.popover(scope)` 返回实例（`open()` / `close()`） |
| 规则 | 低风险可撤销 → 不确认；要防误触 / 说明后果 → Popover；不可逆 / 高破坏 / 需阻断 → Dialog；卡片内小操作优先 Popover |
| 断言 | `popover-structure`：trigger / content / title / description 齐全且 title、description 非空；至少有 close-trigger 或 confirm |

### A6 保存四态 `.m-save`

| 项 | 约定 |
|---|---|
| 入口 | `<span class="m-save" data-m-save data-state="dirty\|saving\|saved\|error">`；`role="status" aria-live="polite" aria-atomic="true"` 由 Kit 写 |
| 显示 | dirty 圆点 +「未保存」；saving 转圈 +「保存中…」；saved ✓ +「已保存于 HH:mm」；error 警示 +「保存失败」+ 重试按钮 |
| 属性 | `data-state` 必填；`data-saved-at="HH:mm"`（saved 可省，缺省取当前本地时间）；`data-label-dirty / saving / saved / error` 可覆写文案，saved 文案可含 `{time}` |
| API | `MonetKit.setSaveState(el, state, { at?, rev? }) → { applied, rev }`。进入 `saving` 或 `dirty` 时 rev 自增；`saved` / `error` 带 `rev` 且不等于当前 rev 时丢弃（`applied: false`）；不带 rev 无条件应用（供静态切换 / 演示） |
| 事件 | error 态的重试按钮点击 → 冒泡 `m-save-retry`（不自动跳态，由应用调 `setSaveState(el, 'saving')`） |
| 流转 | dirty → saving → saved 或 error；error →（重试）saving；saved →（再次编辑）dirty；saving 期间又编辑 → 记新的 rev，旧结果作废 |
| 规则 | saved **常驻**「已保存于 HH:mm」直到下次 dirty，不自动消失；显式保存的瞬时确认交给 toast；saving 期间按钮防重；失败不得清空内容；error 的提示由 alert 图标 + 文字 + 重试三样齐 |

### A7 Toast error 重试 action（无新类）

| 项 | 约定 |
|---|---|
| 标准写法 | `MonetKit.toast({ title: '保存失败', description: '网络中断，内容仍在本机。', tone: 'error', action: { label: '重试', onClick: () => retrySave() } })` |
| 规则 | error tone 必须带 `action`（重试 / 查看 / 去处理），或在 description 里指向页面内的 `.m-error` / `.m-alert`；带 action 的 toast 6 秒窗口；重试成功用 success toast 收尾；重复失败复用同一个 action，不叠多条（同文案合并） |
| 样例 | 通知样例加「错误 + 重试」按钮：点击出 error toast + 重试 → 点重试先 info「正在重试…」再 success「重试成功」 |

### A8 字段 aria 自动关联（无新类）

| 项 | 约定 |
|---|---|
| 行为 | Kit 为每个 `.m-field__helper` 补 id（缺省 `m-fh-<n>`），并写到同 field 内 `.m-field__input` 的 `aria-describedby`（已有就不覆盖）；field 带 `data-invalid` 时给 input 写 `aria-invalid="true"`，移除时删掉 |
| 同步 | 动态切 `data-invalid` 时自动同步（属性观察），不需要重跑 `start()` |
| 断言 | `field-aria`：所有 `.m-field[data-invalid]` 的 `.m-field__input` 都有 `aria-invalid="true"`；所有 `aria-describedby` 引用的 id 都存在；helper 的 id 唯一 |

### A9 禁用 + 可达原因（R5 / S1-4 遗留）

| 项 | 约定 |
|---|---|
| 入口 | 需要解释原因的禁用用 `aria-disabled="true"`（保留可聚焦；CSS 已与 `disabled` 同样淡化，icon-btn 补上）；原因用 `aria-describedby` 指向紧邻说明，或非空 `title` |
| 原生 `disabled` | 只用于短暂、原因自明的场景（提交防重由 `aria-busy` 承担、禁用输入框等）；不用于需要解释的禁用 |
| 行为 | `aria-disabled="true"` 不拦截点击，由应用在点击时说明原因（样例：点「发布」toast 提示「先补全 2 个必填项」） |
| 断言 | `disabled-reason`：所有 `[aria-disabled="true"]` 的 `.m-btn` / `.m-icon-btn` 都有可达原因（`aria-describedby` 指向存在且非空的文本，或非空 `title`）；样例里至少 1 个 |

## 3. 第二批（B1–B5，M3 收口）· ✅ v0.3.1 已完成

| 编号 | 内容 | 验收 |
|---|---|---|
| B1 | 组件状态实验室：图鉴新增节，顶部切 内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功，下方实时预览（复用 A1–A6）；保存四态单独一组 playground；每态标「适用组件族 / 不适用 + 理由」 | 切态可交互复现；smoke 覆盖至少 4 种切换 |
| B2 | 故障注入最小版：「下一次保存失败」「字段异步校验失败」「慢网 1.2s」「静音期间连发 5 条」四个开关，只影响图鉴演示 | 每个开关一条 smoke |
| B3 | `COMPONENT-CONTRACT.md`：六族状态适用性矩阵（适用 / 不适用 + 理由）、每标准件 API 表（受控 / 非受控、属性、事件 detail、禁用 / 只读语义）、反馈选择表（风险 × 范围 × 阻断性 → Toast / Popover / Banner / Alert / Error / Dialog） | 文档入仓，README 与 PROGRESS 链接过去 |
| B4 | tabs 方向键断言：ArrowLeft / ArrowRight / Home / End + roving tabindex | smoke +1 |
| B5 | ErrorBoundary：组件层 = `.m-error` 占位 + 重试回调（在 B1 里演示「局部崩溃 → 重试恢复」）；`window.onerror` / `unhandledrejection` 全局边界归 M4 | B1 内含演示 |

## 4. 第三批（C1–C2，仍属 M3）· ✅ v0.4.0 已完成

| 编号 | 内容 | 验收 |
|---|---|---|
| C1 | 浮层求解：dialog / menu / select / tooltip / toast / popover 纳入皮肤驱动（采样其背后卡面 → 求解 → 写局部令牌） | 自检新增浮层对比度断言；core 不变量补浮层合成样例 |
| C2 | 真实像素对账：截图取色实测 vs 求解模型值 | 出一份对账报告（样本数、最大偏差、超差清单）；超差只记录，是否调模型另议 |

## 5. 明确不在 M3

| 项 | 归属 | 理由 |
|---|---|---|
| URL 路由、本地持久化 schema / 迁移、撤销栈、命令面板、App Shell（侧栏 / 面包屑 / PageHeader）、通知中心完整版、Mock 场景库 | M4 | 并入 `monet-glass-shell` 时做 |
| 任务中心、全局结果页（403 / 404 / 500 / 离线 / 维护） | M4 / 壳层 | 当前无长任务；页面级结果归壳 |
| 账号、多租户、协作、跨标签、流式事件 | N/A | 单用户本地模板 |
| i18n | N/A | 自用中文 |
| Drawer / 批量结果面板 / FormErrorSummary / Accordion / DatePicker / Combobox / Upload / Tree / DataGrid 等 v0.0.4 组件 | **M7 已补（v0.7.0）：Drawer / 批量结果面板 / FormErrorSummary / Accordion / Combobox / Upload；DatePicker / Tree / DataGrid → M8** | 属 v0.0.4 领域 / 按需清单；谁用谁先补标准再使用。**Progress / Steps / Checkbox / Radio / Textarea / Number / SegmentedControl / Pagination 已于 M6（v0.6.0）补标准** |
| 密度与完整动效阶令牌（S2-7 尾巴） | M5+ | M3 只补骨架屏动画与 reduced-motion |

## 6. 待确认（默认方案已填，改哪条说哪条）

| 编号 | 决定 | 默认 | 备选 / 影响 |
|---|---|---|---|
| D1 | Alert 形态 | 一个 `.m-alert[data-layout="inline\|banner"]` | 拆成 `.m-alert` + `.m-banner` 两类（样例 +1，契约清单 +1 个类名） |
| D2 | 已保存显示 | 常驻「已保存于 HH:mm」直到下次编辑 | 闪现 2 秒后回落为空白 |
| D3 | Popover 实现 | 加 `@zag-js/popover@1.49.4`，定位 / 焦点 / 外部点击全交给状态机 | 不加依赖，用非模态 dialog + 手写定位（不推荐，违背「不手写定位」） |
| D4 | 禁用原因 | `aria-disabled="true"` + `aria-describedby`（可聚焦、可解释） | 只用原生 `disabled` + `title`（键盘 / 读屏拿不到原因） |

其他默认（不另问）：A6 文案 Kit 内置中文、`data-label-*` 可覆写；版本 0.2.2 → **0.3.0**；A5 样式与行为由 Zag 管，不手写定位。

## 7. 确认后的施工顺序与验收

顺序：A6 `.m-save` → A1 `.m-alert` → A2 / A3 / A4 状态块（含 `.m-sr-only`）→ A5 Popover（装依赖）→ A7 / A8 / A9 胶水 → snippets 与契约 → 自检与 smoke → 截图与四份文档 → 版本 0.3.0。

验收（完成判据）：

- 样例 12 → 18（alert / empty / skeleton / error / popover / save）；导航新增「06 状态块」，AI 约定顺延 07。
- 自检 18 → 24：`alert-a11y` / `state-blocks` / `save-states` / `field-aria` / `popover-structure` / `disabled-reason`；每条都在 smoke 里注入过反例，证实会红。
- smoke 53 → 约 80：Popover Esc / 外部点击 / 焦点归还；四态流转、旧 rev 丢弃、重试事件；alert role 与图标；Empty / Error / Skeleton 结构；字段 aria 同步；error toast 重试；禁用原因。
- `npm run check` 全绿；kit.css 维持 0 颜色字面量 / 0 原始 px 字号 / 0 数字 z-index；图标 17 → 21（inbox / lock / circle-check / circle-x）；依赖 +`@zag-js/popover@1.49.4`。
- 第二批补记（v0.3.1）：图鉴新增「07 状态实验室」（8 切页，含崩溃边界）与保存 playground + 4 故障开关；导航 AI 约定顺延 08；自检 24 → 25（+ `state-lab`）；smoke 73 → 90；截图 `s28-lab-content.png` / `s29-lab-partial.png` / `s30-lab-faults.png`；契约文档见 `docs/COMPONENT-CONTRACT.md`。
- 第三批补记（v0.4.0）：自检 25 → 26（+ `overlay-contrast`）；smoke 90 → 98；core +5,952 浮层例（`overlayBackdrop`）；像素对账 `docs/PIXEL-AUDIT.md`（4 场景 32 样本 · 26 一致 · 6 超差只记录 · 实测最低 7.86:1）。
- README、AGENTS、CHANGELOG、PROGRESS 四份同步；`file://` 直开自检 24/24。
