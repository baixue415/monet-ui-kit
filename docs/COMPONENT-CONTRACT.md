# 组件契约 · COMPONENT-CONTRACT

> 对应《前端交互动作 · 数据类型 · 组件映射 v0.0.4》§3.4 状态适用性矩阵、§6.2 组件与数据访问契约、§4.2 反馈选择。
> 适用版本：Monet UI Kit **v0.4.0**（18 张样例 · 26 条自检 · 98 项 smoke · core 514,262 · 像素对账 `PIXEL-AUDIT.md`）。
> 相关：用法看 `README.md`；进度与缺口看 `PROGRESS-v0.0.4.md`；M3 缺件批次看 `M3-GAPS.md`；一切以 `index.html`（图鉴 + 状态实验室）为准。

原则（沿用 v0.0.4）：**状态不是单个巨型枚举，而是正交维度**（交互、内容加载、值生命周期、权限、同步可同时成立）；每族组件必须声明「适用 / 不适用 + 理由」，**N/A 不给理由不算完成**；标了「未做」的项就是还没有，不写成已支持。

---

## 1. 状态适用性矩阵（六族）

### 1.1 命令控件（Button / Menu / Command）

| 状态 / 能力 | 适用 | 落点与说明 |
|---|---|---|
| 默认 / hover / pressed / focus-visible | ✅ | `.m-btn[data-variant]`；`:active` 缩放；切换态 `aria-pressed="true"`；统一 focus-visible 环 |
| 禁用 + 可达原因 | ✅ | 需解释原因：`aria-disabled="true"` + `aria-describedby` 指向原因（保持可聚焦，点击由应用说明原因）；原因自明 / 短暂：原生 `disabled`、`aria-busy`。自检 `disabled-reason` |
| loading / 防重 | ✅ | `aria-busy="true"`（转圈 + `pointer-events: none`，文案保持可读） |
| 成功 / 失败反馈 | ✅ | 成功用 success toast（或 `.m-save` saved）；失败用 error toast（必须带重试 / 去处理 action）或 `.m-error` |
| 空态 | ❌ 不适用 | 按钮 / 菜单是命令不是容器，没有「内容为空」；集合为空时用容器级 `.m-empty`，不要把按钮变空 |
| 跨页全选 | ❌ 不适用 | 属集合容器能力（当前无集合组件，未做） |
| 只读 | ❌ 不适用 | 命令只有 可用 / 禁用 / 忙碌 三态，没有只读语义 |
| 二次确认 | 按升级路径 | 低风险可撤销 → 不确认；防误触 → `[data-m-popover]`；不可逆 / 高破坏 → `[data-m-dialog]`（见 §3） |

### 1.2 输入控件（Input / Select / 日期等）

| 状态 / 能力 | 适用 | 落点与说明 |
|---|---|---|
| 默认 / focus / filled | ✅ | `.m-field`、`.m-field__box:focus-within`；`.m-select__trigger[aria-expanded="true"]` |
| 只读 | ✅ | 原生 `readonly`（可聚焦、可复制；`.m-field__box` 虚线边框 + 浅底区分）；**不是 `disabled`** |
| 禁用 | ✅ | 原生 `disabled`（值变灰、不可聚焦，配 `.m-field__helper` / `aria-describedby` 说明原因）；输入框不用 `aria-disabled`（它不阻止键入） |
| 必填 | ◐ 适用（标记未标准化） | 原生 `required` 可用；「必填标记」样式未封装（M5+ 表单域） |
| 校验失败 | ✅ | `.m-field[data-invalid]` + `.m-field__helper`；Kit 自动写 `aria-invalid="true"` 与 `aria-describedby`；自检 `field-aria` |
| 异步校验中 | ✅ | 不标红：helper「检查中…」+ 转圈 + live 播报；**结果只认最后一次请求**；状态实验室「异步校验」可切 |
| 脏态 | ✅ / ◐ | 表单级用 `.m-save[data-state="dirty"]`；逐字段「已修改」点为 M5+ |
| 清除 / 重置语义 | ✅ | 应用提供清除按钮（`icon-btn` x 或 text 按钮）；重置后清 `data-invalid` / `aria-invalid` 与 dirty |
| 骨架空态 | ❌ 通常不适用 | 输入框本身不做骨架；异步选项容器例外（未做） |
| 异步选项（可搜索 / 远程） | 未做 | 无 Combobox / DatePicker 标准件（M5+ 按需） |

### 1.3 内容容器（Card / Panel / Page）

| 状态 / 能力 | 适用 | 落点与说明 |
|---|---|---|
| 首次加载 | ✅ | `.m-skeleton-group` + 外层 `[aria-busy="true"]` + `.m-sr-only`「加载中」；自检 `state-blocks` |
| 刷新保旧 | ✅ 规则 | 保留旧内容 + `aria-busy="true"`，**不整块换骨架**；骨架只用于首次加载 |
| 空 | ✅ | `.m-empty[data-kind="first\|no-result\|cleared\|forbidden"]`：说明 + 引导 + CTA 三件套；**加载失败 ≠ 空** |
| 错 | ✅ | `.m-error`：原因 + 下一步（`data-m-retry` 或替代出路）；`role="alert"`；自检 `state-blocks` |
| 无权限 | ✅ | 区块内 `.m-empty[data-kind="forbidden"]`（申请权限 / 返回）；整页 403 归 M4 壳层结果页 |
| 离线 / 过期 | ◐ 规则就绪、数据未接 | 横幅用 `.m-alert[data-layout="banner"]`、过期引导用 `.m-empty[cleared]`；网络状态与持久化归 M4 壳 |
| 局部崩溃恢复 | ✅ 组件层 | ErrorBoundary：边界内换 `.m-error` 占位 + 重试重建小部件（状态实验室「崩溃边界」）；全局 `window.onerror` / `unhandledrejection` 归 M4 |
| pressed / 半选 | ❌ 不适用 | 容器不是命令 / 选择控件 |

### 1.4 集合容器（List / Tree / DataGrid）

当前没有集合类标准件（M5+ 按需）。规则先钉死，谁做谁遵守：

| 状态 / 能力 | 适用 | 落点与说明 |
|---|---|---|
| 容器全部状态 | ✅ 规则 | 同 1.3：骨架 → 首屏、空 → `.m-empty`、错 → `.m-error`、无权限 → `forbidden` |
| 无结果 / 清除筛选 | ✅ 规则 | 必须用 `.m-empty[data-kind="no-result"]`，CTA 固定「清除筛选」；不与「首次使用」共用一个空态 |
| 加载更多 / 无限滚动 | 未做 | 加载中行用 `.m-skeleton` 行 + `aria-busy`，到底显示「没有更多了」（M5+） |
| 选中 / 半选 / 选区计数 | 未做 | 需 Checkbox 半选态 + 计数条（M5+）；禁止 `indeterminate` 只靠视觉 |
| 稳定身份 | ✅ 数据层规则 | 必须传稳定 id（禁止数组下标作持久身份） |
| 虚拟化焦点保持 | 未做 | 无虚拟列表；做时须保证滚动后焦点不丢 |
| 字段级格式校验 | ❌ 不适用 | 除单元格编辑场景外，校验属于字段 / 表单层 |

### 1.5 文档 / 编辑器

| 状态 / 能力 | 适用 | 落点与说明 |
|---|---|---|
| 脏态（未保存） | ✅ | `.m-save[data-state="dirty"]`（圆点 +「未保存」） |
| 保存中 | ✅ | `.m-save` saving（转圈；保存按钮 `aria-busy="true"` 防重）；saving / dirty 自增 rev |
| 已保存于 HH:mm | ✅ | `.m-save` saved：**常驻时间线**；显式保存的瞬时确认另用 success toast；`data-saved-at` 可预设 |
| 保存失败 | ✅ | `.m-save` error（内置重试 → `m-save-retry`）；可叠 error toast（`action` 重试）；内容不丢 |
| 只读 | ✅ | 输入框 `readonly` + `.m-alert[info]` 说明原因；不是整块 `disabled` |
| 草稿恢复 / 恢复提示 | 未做（M4） | 横幅用 `.m-alert[banner]` + 保留 / 丢弃按钮；持久化与恢复归 M4 壳 |
| 撤销重做 / 冲突解决 / 预览发布 | 未做（M4–M5） | 撤销栈归 M4；冲突对话框、draft→preview→publish 状态机属 M5+ |
| 「无数据」与「空文档」 | ✅ 规则 | 必须区分：无文档列表用 `.m-empty[first]`；空文档是编辑器内容态，不得显示「暂无数据」 |

### 1.6 Canvas / 关系图 / 图表

当前无此类组件；若引入（M5+ 按需）：

| 状态 / 能力 | 适用 | 落点与说明 |
|---|---|---|
| 加载 / 错误 / 降级 | 适用 | 容器仍用 `.m-skeleton` / `.m-error`；图表「部分数据」「异常数据」须有文字说明，不只换颜色 |
| 视口 / 选区 / 工具模式 | 不适用（当前无） | 引入后须自声明状态与工具切换方式 |
| 键盘与读屏等价路径 | 必须 | 提供等价数据表 + 键盘路径；**只靠 DOM focus 即视为完成无障碍不成立** |

---

## 2. 每标准件 API 表

「模式」：**非受控** = 按 DOM 属性 / 原生元素工作；**半受控** = 初始值走 `data-default-value`，之后用 `__kit.setValue()` 驱动；**受控 API** = 状态只由 JS 调用推进；**命令式** = 由 `MonetKit.*` 调用创建或开关。

| 标准件 | 类 / 入口 | 模式 | 关键属性 / 结构 | 事件（detail） | 禁用 / 只读语义 |
|---|---|---|---|---|---|
| 按钮 | `.m-btn` | 非受控（原生 `button`） | `data-variant` ∈ filled/tonal/outlined/text/danger；`data-size` ∈ sm/md/lg；`data-block`；`aria-pressed`；`aria-busy="true"`；`aria-disabled="true"` + `aria-describedby` / `title`；原生 `disabled` | 无（用 click） | 原生 `disabled` = 短暂 / 原因自明；`aria-disabled` = 可聚焦 + 原因可达 |
| 图标按钮 | `.m-icon-btn` | 非受控 | 必须 `aria-label`；`data-variant` ∈ tonal/outlined；`data-size`；同按钮禁用语义 | 无 | 同按钮 |
| 卡面（玻璃） | `.m-card` | 非受控 + 皮肤驱动写入 | `data-skin-name`；`data-opaque`；`data-skin="off"`；由 skin 写 `data-m-solved` ∈ ok/lifted/bare/fail、`data-m-skin-ratio/alpha/tone/lifted/primary/c/b`、`--m-skin-bg/--m-skin-border/--m-skin-fg/--m-hover-tint`、局部 `--md-sys-color-{on-surface,on-surface-variant,primary,outline,outline-variant}` | `m-skin-report`（document） | 不适用 |
| 浮层求解（皮肤驱动） | 6 类浮层 `content` / `.m-toast__inner` | 非受控 + 皮肤驱动（打开即解） | `data-m-skin-kind` ∈ dialog/menu/select/popover/tooltip/toast；α：dialog 0.92、toast 0.93、menu/select/popover 1.0、tooltip 1.0 反相；写同一套 `--m-skin-bg/border/fg` + 局部 role + `data-m-solved/ratio/alpha/tone/lifted/primary/c/b`；CSS 侧消费 `var(--m-skin-*, 静态回退)` | `m-overlay-change`（kit 派发）· `m-skin-report` | 不适用 |
| 徽标 | `.m-badge` | 非受控 | `data-tone` ∈ primary/tertiary/error/outline | 无 | 不承载点击 |
| 输入框 | `.m-field` | 非受控（原生 `input`）+ Kit 水合 | `data-invalid` ↔ `aria-invalid` 自动同步；`.m-field__helper` 自动 `id` + 进 `aria-describedby`；原生 `disabled`（+ helper / describedby 说明原因）；`readonly`（虚线框只读） | 原生 input/change | 只读 = `readonly`（可聚焦可复制）；禁用 = `disabled` + 原因说明 |
| 开关 | `.m-switch` | 非受控（`checkbox role="switch"`） | `checked`、`disabled` | 原生 change | 原生 `disabled` |
| 滑杆 | `.m-slider` + `input[data-m-slider]` | 非受控 | `min/max/step/value`；`data-decimals` / `data-suffix` / `data-sign`；输出框 `[data-m-slider-output]` 自动填 | 原生 input | 原生 `disabled` |
| 选择器 | `[data-m-select]` | 半受控 | `data-default-value`、`data-placeholder`、`data-id`、`data-placement`；`data-part`：label/trigger/value-text/indicator/positioner/content/list/item/item-text/item-indicator；选项 `data-value` 唯一非空；选项 `data-disabled` | `m-change`（`detail.value` 数组） | 选项 `data-disabled`；整控件禁用未封装（M5+） |
| 标签页 | `[data-m-tabs]` | 半受控 | `data-default-value`；trigger 与 content 的 `data-value` 成对；Zag 自动 roving tabindex、←/→/Home/End | `m-change`（`detail.value`） | 触发器 `disabled` 未封装（M5+） |
| 下拉菜单 | `[data-m-menu]` | 非受控 + `MonetKit.menu(scope)` `{ open, close }` | `data-placement`；item 必需 `data-value` 且唯一；`data-disabled`；`data-tone="danger"`；separator | `m-select`（`detail.value`） | 项 `data-disabled` |
| 工具提示 | `[data-m-tooltip]` | 非受控 | `data-placement`；`data-open-delay`（默认 240）；`data-close-delay`（80）；trigger 在 root 内；只放说明文字 | 无 | 不适用 |
| 轻确认气泡 | `[data-m-popover]` | 非受控 + `MonetKit.popover(scope)` `{ open, close, setOpen }` | `data-placement`（缺省 bottom）；`data-part`：trigger/positioner/content/arrow/arrow-tip/title/description/close-trigger；确认 `data-m-popover-confirm`；非模态、Esc / 外部点击关闭、焦点归还 trigger | `m-confirm` | 不适用；有可见文字的关闭按钮可访问名称随文案 |
| 确认对话框 | `[data-m-dialog]` + `data-m-dialog-open="id"` | 命令式：`MonetKit.openDialog(id, opener)` / `MonetKit.dialog(id)` `{ open, close }` | 必需 `data-part`：backdrop/positioner/content/title/description/close-trigger；`data-size` wide/xwide；`data-m-dialog-close` / `data-m-dialog-confirm`；Zag 写 `role="dialog"` `aria-modal` `aria-labelledby/describedby` | `m-confirm` | 焦点陷阱；关闭归还 opener |
| 通知 | `MonetKit.toast(opts)` | 命令式 | `{ title, description, tone ∈ info/success/warning/error, duration（1.2–12s 夹取）, action: { label, onClick } }`；API：`muteToasts(ms)` / `unmuteToasts()` / `toastsMuted()` / `toastHistory()` / `setToastDone(id, done)` / `resolveAllToasts()` / `clearResolvedToasts()` | `m-toast-history`、`m-toast-mute`（document） | 不适用；action 是普通按钮；error 级必须带 action 或指路页面内 `.m-error` / `.m-alert` |
| 行内提示 / 横幅 | `.m-alert` + `data-layout="inline\|banner"` + `data-tone` | 非受控 + Kit 水合 | 缺省 info / inline；warning·error 自动 `role="alert"`，其余 `role="status"`；图标按 tone 自动注入；`__icon` / `__body` / `__title` / `__desc`；可加 `.m-btn`；关闭 `data-m-alert-close` → 隐藏 | `m-dismiss` | 不适用 |
| 空态 | `.m-empty` + `data-kind` | 非受控 + Kit 水合 | kind ∈ first/no-result/cleared/forbidden；`__icon`（inbox / forbidden→lock）、`__title`、`__desc`、`__actions` 至少一个 `.m-btn` | 无（内部为普通按钮） | 不适用 |
| 骨架屏 | `.m-skeleton` + `data-shape`，`.m-skeleton-group` | 非受控 + Kit 水合 | shape ∈ line/title/block/circle；`data-width` ∈ short/medium；Kit 自动 `aria-hidden="true"`；外层 `[aria-busy="true"]` + `.m-sr-only` | 无 | 不适用 |
| 错误块 | `.m-error` | 非受控 + Kit 水合 | `data-error-kind`；`role="alert"` + 自动 `aria-labelledby`；`__icon` / `__body` / `__title` / `__desc` / `__actions`；重试 `data-m-retry` | `m-retry`（`detail.kind`） | 重试为普通按钮；不可重试必须有替代 `.m-btn` |
| 保存四态 | `.m-save` + `data-m-save` + `data-state` | 受控 API | `MonetKit.setSaveState(el, state, { at?, rev? }) → { applied, rev }`；state ∈ dirty/saving/saved/error；`data-saved-at`；`data-label-dirty/saving/saved/error`（saved 支持 `{time}`）；`data-save-rev`；error 内置 `[data-m-save-retry]`；Kit 写 `role="status" aria-live="polite" aria-atomic="true"` | `m-save-retry` | 不适用 |
| 视觉隐藏 | `.m-sr-only` | 工具类 | 读屏可见、视觉隐藏（全 Kit 唯一通用工具类） | — | — |

**事件与 API 约定**

- 所有自定义事件都 `bubbles: true`，可挂在 `document` 上委托；`m-confirm` / `m-retry` / `m-save-retry` / `m-dismiss` / `m-overlay-change` 由 Kit 派发，`m-select` / `m-change` / `m-skin-report` / `m-toast-mute` / `m-toast-history` 分别来自 Zag 回调或皮肤 / 通知模块。
- 状态机实例可用 `MonetKit.dialog(id)` / `menu(scope)` / `select(scope)` / `tabs(scope)` / `popover(scope)` 取到；需要驱动时用它们的 `open/close/setOpen/setValue`，不要直接改 `aria-*` 或 `hidden`。
- 保存四态的竞态约定：`saving` 与 `dirty` 都会让 rev 自增；带旧 rev 的 `saved` / `error` 返回 `{ applied: false }` 且不改状态；不带 rev 的调用无条件应用（只用于静态切换 / 演示）。
- 颜色只来自 `--md-sys-color-*` 与 `--m-*`；`kit.css` 颜色字面量 0、原始 px 字号 0、数字 z-index 0（构建扫描强制）。

---

## 3. 反馈选择表（风险 × 范围 × 阻断性）

**决策顺序**：① 可逆性 → ② 作用范围（字段 / 区块 / 页面 / 全局）→ ③ 是否必须立刻打断 → ④ 生命周期（瞬时 / 保持到处理完 / 常驻）。

| 场景 | 可逆性 | 范围 | 阻断 | 选它 | 生命周期 / 注意 |
|---|---|---|---|---|---|
| 显式保存成功 | — | 区块 | 否 | `.m-save` saved（+ 可选 success toast） | 「已保存于 HH:mm」常驻到下次编辑；toast 2.6s |
| 保存失败 | 可重试 | 区块 | 否 | `.m-save` error（内置重试）+ 可配 error toast（action 重试） | 内容不丢；error 保持到重试成功；旧 rev 结果丢弃 |
| 自动保存成功 | — | 区块 | 否 | 只更新 `.m-save`（静默） | 不弹 toast，避免噪音 |
| 字段格式错 | — | 字段 | 部分 | `.m-field[data-invalid]` + helper | 失焦 / 提交时校验；`aria-invalid` + `aria-describedby` |
| 异步校验中 / 失败 | — | 字段 | 否 | helper「检查中…」+ 转圈 + live；失败后 `data-invalid` | 不把「检查中」标红；只认最后一次结果 |
| 低风险可撤销（删一条、移出列表） | 可撤销 | 区块 | 否 | **直接执行** + info toast `action: 撤销`（6s） | **不弹确认框** |
| 可补偿（停用代替删除） | 可补偿 | 区块 | 否 | `[data-m-popover]` 轻确认，或 toast 说明补偿后果 | 必须说明补偿不能还原什么 |
| 不可逆 / 外部副作用（删本地工作区、发送） | 不可逆 | 页面 | 是 | `[data-m-dialog]` 危险确认（危险按钮不默认聚焦、与安全按钮拉开距离） | 焦点陷阱 + 归还 opener；结果用 success toast / `.m-save` |
| 批量操作部分失败 | 部分 | 区块 / 页面 | 否 | `.m-alert[data-tone="warning"]` 结果条 + 失败清单 + 只重试失败项 + 导出失败清单 | 不默认承诺「撤销已成功项」；除非确有完整撤销 / 补偿 |
| 区块 / 集合加载失败 | — | 区块 | 否 | `.m-error`（原因 + 重试或替代出路） | `role="alert"`；重试 → 切「载」→ 回内容 |
| 首次空 / 无结果 / 清空后 / 无权限 | — | 区块 | 否 | `.m-empty[data-kind]`（说明 + 引导 + CTA） | no-result 的 CTA 固定「清除筛选」；加载失败不得用空态 |
| 首次加载 / 刷新保旧 | — | 区块 | 否 | 首次 `.m-skeleton` + `aria-busy`；刷新保留旧内容 + `aria-busy` | 骨架不承载文案 |
| 局部小部件崩溃 | — | 区块 | 否 | ErrorBoundary → `.m-error` 占位 + 重试重建 | 不整页崩；全局捕获归 M4 壳 |
| 全局离线 / 会话过期 / 恢复草稿 | — | 全局 | 否 | `.m-alert[data-layout="banner"]`（可关 / 带操作） | 数据与持久化归 M4 壳；组件层提供 banner |
| 后台低风险信息 | — | 全局 | 否 | info / success toast | 默认 2.6–3.0s 自动消失；同文案合并 |
| 需要立刻解决 | — | 页面 | 是 | `[data-m-dialog]` | 低位打断只用于必须阻断的分支 |
| 防误触但不该打断 | 可撤销 | 区块 | 否 | `[data-m-popover]` | 非模态；Esc / 外部点击关闭；焦点归还 trigger |
| 历史追溯 / 销项 | — | 全局 | 否 | 顶栏「通知历史」+ 销项 | 被顶掉 / 静音期间 / 错误级默认待销项 |
| 长任务进度 / 取消 / 重试 | — | 页面 | 否 | **未做（无任务中心）** | 当前全同步；任务中心归 M4 / 按需 |

**组件选择速查**：字段 → `.m-field`；区块轻量 → `.m-alert[inline]`；区块失败 → `.m-error`；区块无内容 → `.m-empty`；区块加载 → `.m-skeleton`；区域级持久 → `.m-alert[banner]`；瞬时 → toast；防误触 → popover；必须阻断 → dialog。

---


## 5. M6/M7 组件补充契约（v0.6.0 / v0.7.0）

组件契约以图鉴 rules + snippets 为唯一真源；本节只列「宿主必须知道」的差异点。

| 组件 | 模式 | 事件 | 禁用 / 只读 |
|---|---|---|---|
| `.m-checkbox` / `.m-radio`（M6） | 非受控（原生） | 原生 change | 原生 disabled |
| `.m-segmented`（M6） | 非受控（原生 radio 组） | 原生 change | 原生 disabled |
| `.m-pagination`（M6） | 半受控（Kit 维护 aria-current） | `m-change` { page } | 首末页自动禁用 prev/next |
| `.m-progress`（M6） | 受控（属性 --p / data-indeterminate） | — | 动效三态生效 |
| `.m-steps`（M6） | 只读展示 | — | — |
| `.m-combobox`（M7） | 半受控（Kit 过滤 DOM + updateProps 换 collection） | `m-change` { value }（点击/Enter） | 选项 data-disabled |
| `.m-accordion`（M7） | 半受控（单开默认 / data-multiple 多开） | — | 选项可禁用 |
| `.m-drawer`（M7） | 非受控开关（dialog 状态机侧锚变体） | data-state | — |
| `.m-upload`（M7） | Kit 管清单/事件；上传逻辑宿主接 | `m-upload-files` { files } | — |
| `.m-error-summary`（M7） | 自动桥接 `data-m-error-summary="#formId"` ↔ data-invalid 字段 | 点击聚焦对应 input | 全部修正时自动隐藏 |
| `.m-batch`（M7） | Kit 计数（MutationObserver 监听 data-status） | `m-retry-failed` { failed } | 无失败自动禁用重试 |
## 4. 确认升级路径与 禁用 / 只读 语义

| 场景 | 用什么 | 不用什么 |
|---|---|---|
| 可撤销的低风险操作 | 直接做 + 可撤销 toast | 不弹确认框 |
| 想防误触 / 说明后果，但不必阻断 | `[data-m-popover]` 轻确认 | 不用 Dialog |
| 不可逆 / 高破坏 / 必须先解决 | `[data-m-dialog]`（危险按钮不默认聚焦） | 不用 Popover |
| type-to-confirm（高破坏输入确认） | 未做（M4 / M5 按需） | 不假装已支持 |
| 只读（值要可看、可复制、可聚焦） | 原生 `readonly` + `.m-field__helper` 说明原因 | 不用 `disabled` |
| 禁用且原因自明 / 短暂（提交中、依赖缺失一眼可见） | 原生 `disabled`，或 `aria-busy="true"` 防重 | 不硬藏原因 |
| 禁用且需要解释原因 | `aria-disabled="true"` + `aria-describedby` 指向原因；点击由应用说明原因 | 不用原生 `disabled` + `title` 糊弄（键盘 / 读屏拿不到） |

---

## 5. 维护约定

- 新增 / 修改标准件或状态：先改 `src/snippets.js`（唯一写法）→ `src/gallery.js`（样例 + 状态实验室）→ `src/audit.js`（断言 + 反例）→ 本文对应表 → `README.md` / `CHANGELOG.md`；`npm run check` 全绿才算完成。
- 「未做」必须写清归属批次（M4 壳层 / M5+ 按需），不得省略成「已支持」。
- 状态实验室（图鉴 07）是本文 §1 的活样本：每切页都标了「适用 / 不适用 + 理由」，改动实验室时同步本表。
