# 进度对照：Monet UI Kit ×《前端交互动作 · 数据类型 · 组件映射 v0.0.4》

> 基线文档：`C:/Users/x2891/WorkBuddy/2026-12-19-12-56-53/前端交互动作-数据类型-组件映射-v0.0.4.md`（515 行；下称 v0.0.4）
> 相关：`monet-glass-shell/docs/REQ-ALIGNMENT-v0.0.4.md`（壳项目对同一文档的 R1–R16 取舍）
> 当前版本：Monet UI Kit **v0.4.0**（2026-12-26；M3 三批全部完成——卡面 + 浮层求解 + 像素对账；下一步 M4 并入壳层）
> 原则（沿用 v0.0.4 自己写的）：**完整性 ≠ 每项都实现；每项必须「已实现 + 证据」或「N/A + 理由」**。不做假状态、不凑清单。

图例：✅ 已做到（带证据） · ◐ 部分 · ○ 未开始 · — N/A（写理由）

---

## 1. 我们现在在哪

v0.0.4 的四层动作（直接操纵 / 视图导航 / 命令调用 / 事务状态）里，**这个仓库目前只负责「组件层」**：给壳项目提供一套有标准、有行为、有主题令牌的原生 HTML 标准件。壳层的路由、持久化、撤销栈、命令面板属于里程碑 M4（并入 `monet-glass-shell` 时做），不在本仓库假装已完成。

| 层 | 现状 |
|---|---|
| 标准件（18 张样例 + 卡面样式） | ✅ 按钮 / 图标按钮 / 卡面 `.m-card` / 徽标 / 输入框 / 开关 / 滑杆 / 选择器 / 标签页 / 下拉菜单 / 工具提示 / 确认对话框 / 通知 `MonetKit.toast` / 行内提示与横幅 `.m-alert` / 空态 `.m-empty` / 骨架屏 `.m-skeleton` / 错误块 `.m-error` / 保存四态 `.m-save` / 轻确认气泡 `[data-m-popover]` |
| 主题运行时 | ✅ 种子 + 风格 + 明暗 + 对比度 → 49 个 `--md-sys-color-*`；alpha / blur / radius 材质变量；壁纸取色；风格/明暗可切 |
| 行为与无障碍内核 | ✅ 7 类交给 Zag（dialog / menu / select / tabs / tooltip / toast / popover）；原生控件零 JS 或极少增强；统一 focus-visible；reduced-motion；alert / 状态块 / 字段 aria / 保存四态由 Kit 水合（role、图标、aria-describedby / aria-invalid、role=status live region） |
| 标准强制手段 | ✅ 图鉴 18 张样例 + `snippets.js` 唯一真源 + 26 条契约自检（含 10 种注入反例）+ `AGENTS.md` + 98 项无头回归 + 514,262 条 core 不变量 |
| 反馈生命周期（v0.1.2 定稿） | ✅ 通知默认 2.6–5.2 秒自动消失、上限 12 秒、同文案合并、最多 3 行逐行堆叠；第 4 张起顶掉最早一张（AntD 式，不排队）；悬停/聚焦暂停、action 撤销、静音 60 秒并汇总；被顶掉 / 静音期间 / 错误级进「通知历史」待销项（可单条 / 全部销项、清空已销项） |
| 反馈与状态件（M3 第一批，v0.3.0） | ✅ `.m-alert`（inline / banner，4 tone，自动 role + 图标，可关 `m-dismiss`）· `.m-empty`（4 kind，三件套）· `.m-skeleton`（4 shape，自动 aria-hidden，外层 aria-busy + `.m-sr-only`）· `.m-error`（原因 + 出路，`data-m-retry` → `m-retry`）· `.m-save` 四态（`setSaveState` + rev 竞态 + `m-save-retry`）· 轻确认气泡 `[data-m-popover]`（Zag popover 1.49.4）· 错误 toast 重试标准写法 · 字段 aria 自动关联 · `aria-disabled` 禁用原因规范 |
| 状态实验室与契约表（M3 第二批，v0.3.1） | ✅ 图鉴 07 状态实验室：8 个状态切页（内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界）+ 每页适用说明 + 保存四态 playground + 4 个故障注入开关；`docs/COMPONENT-CONTRACT.md`（六族矩阵 + API 表 + 反馈选择表）；自检 `state-lab` |
| 逐控件对比度求解（M2 / C1） | ✅ **v0.4.0 全量接入**：可见 `.m-card` 与 6 类浮层（对话框 α .92、通知 α .93、菜单 / 选择器 / 气泡 α 1、工具提示 α 1 反相）均由皮肤驱动采样→合成→求解→写回（`--m-skin-bg / border / fg` + 局部 role 覆盖 + `data-m-skin-kind/c/b`）；浮层背板 = 壁纸采样 →（覆盖卡面 C）→（对话框叠 44% scrim），`core.overlayBackdrop` 合成 |
| 皮肤驱动（v0.2.0） | ✅ `core.js` 零 DOM 求解（472,593 断言）+ `skin.js` 采样/写回 + 自动抬升开关 + 求解报告弹窗；hover 染色改「远离文字」方向（对比度只升不降）；卡面消费 `--m-skin-bg/--m-skin-border` |
| 壁纸与可读性收尾（v0.2.1） | ✅ 换壁纸 / 恢复默认（导入自动取色 + 按平均亮度自适应面纱 `--m-scrim-pct` ≤86% + 求解重算；拖入页面亦可）；滚动条改 `--m-scrollbar-thumb` 跟随日 / 夜；README 补充 alpha / blur 说明 |
| 候选种子与滚动条加固（v0.2.2） | ✅ 种子色块改为当前壁纸量化出的 4 个候选（推荐项在前，换壁纸 / 恢复默认 / 从壁纸取色 / 重置主题都重算并高亮）；滚动条改 3 个实色根级内联令牌（thumb / track / hover），不再用 color-mix / 半透明；build 自动给 index.html 资源加 `?v=version` 破缓存 |
| 壳层能力（路由/持久化/撤销栈/命令面板/任务中心） | ○ 未开始（M4）；任务中心/协作/账号在单用户本地模板里 — N/A |

## 2. v0.0.4 §10 施工清单 × 本仓库

| 条目 | 判定 | 证据 / 缺口 / 理由 |
|---|---|---|
| S1-2 动作可逆性登记 | ◐ | 承接件已有：可撤销 Toast（`action: { label, onClick }`，6 秒窗口）+ 确认对话框（`data-m-dialog-confirm`）；缺「每个业务动作标注可撤销/可补偿/不可逆」的登记表（属壳层数据/动作设计） |
| S1-3 状态适用性矩阵 | ✅ | v0.3.1：`docs/COMPONENT-CONTRACT.md` §1 按 v0.0.4 §3.4 六族逐项写「适用 / 不适用 + 理由 + Kit 落点 / 未做归属」；图鉴 07 状态实验室是活样本（每切页标适用 / 不适用） |
| S1-4 权限与禁用可达性 | ◐ / — | 禁用有样式 + `disabled` + `aria-busy`；禁用「原因」未强制（title/邻近说明）→ 加断言；权限/只读分级在单用户本地 — N/A |
| S1-5 反馈与任务边界 | ✅ / ◐ | 通知已按「不阻断、有生命周期、可暂屏蔽」实现；页面内落点补齐（`.m-alert` / `.m-error` / `.m-empty` / `.m-save`）；v0.3.1：`docs/COMPONENT-CONTRACT.md` §3 反馈选择表（风险 × 范围 × 阻断性 → Toast / Popover / Alert / Banner / Error / Empty / Dialog）+ §4 确认升级路径；任务中心 — N/A（当前全同步、无长任务） |
| S1-6 URL 状态白名单 | ○ | 壳层（M4，对应壳项目 R9/Q40） |
| S2-1 状态来源登记表 | ○ | 壳层（theme 状态现在纯内存，不落盘）；M4 随持久化一起做 owner/生命周期/清理 |
| S2-2 空值与引用规范 | — | 组件层不持有业务数据；表单控件只透传原生 `value/disabled`；业务侧在壳层定 |
| S2-3 稳定身份与选择不变量 | ◐ | select / menu / tabs 的 `value` 非空且唯一由契约自检断言；业务列表稳定 ID — 壳层 |
| S2-4 Schema / 配置体系 | ○ | 壳层（theme state 的版本/迁移/导入导出）；M4 |
| S2-5 组件 API 契约 | ✅ | v0.3.1：`docs/COMPONENT-CONTRACT.md` §2 每标准件 API 表（模式受控 / 非受控 / 命令式、关键属性、事件 detail、禁用 / 只读语义）+ README 标准件表 + snippets 唯一写法 + 断言 |
| S2-6 数据访问与错误契约 | — | 本仓库无数据访问；壳层网络/存储错误模型另立 |
| S2-7 设计令牌与组合 | ✅ | 颜色 49 角色、材质、字号阶、间距阶、z-index、speed/ease、**密度阶（v0.5.0：--m-density 三档 × --m-space/--m-h calc 化，44px 热区不缩）**、**动效三态（data-motion=system/reduce/full + prefers-contrast 消费）**全部令牌化：`kit.css` 原始字号 0、数字 z-index 0（构建扫描 + 自检第 18 条强制） |
| S2-8 流式事件协议 | — | 非流式模板 |
| S3-1 App Shell | ○ | 图鉴有侧栏/顶栏演示，但真实壳（路由、面包屑、PageHeader、深链接）在 M4 |
| S3-2 身份与工作区 | — | 单用户本地模板；宿主接账号时走扩展位 |
| S3-3 本地持久化基座 | ○ | 壳层（M4）；通知静音/暂停等临时态按 §3.5 不落盘（临时 UI 状态，退出清理） |
| S3-4 数据安全清单 | ◐ | 代码块/示例文本统一 `esc()` 转义（XSS）；无富文本/CSV/上传，其余 — N/A |
| S3-5 统一任务中心 | — | 当前无长任务；`aria-live` 区域与 toast 生命周期为将来预留 |
| S3-6 复杂组件等价路径 | — | 无 Canvas/图表类组件 |
| S3-7 状态实验室 | ✅ | v0.3.1：图鉴 07 状态实验室（`.m-tabs` 8 切页：内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界）+ 保存四态 playground；smoke 覆盖切态与交互，自检 `state-lab` |
| S3-8 故障注入面板 | ◐ | v0.3.1 最小版：4 个开关（下一次保存失败 / 字段异步校验失败 / 慢网 1.2s / 静音期间连发 5 条），只影响图鉴演示；smoke 每开关 1 条。完整版（403 / 409 / 429 / 离线 / 配额等）→ M5 按需 |
| S3-9 自动化与性能证据 | ✅ / ◐ | build 颜色扫描（0/0）+ 令牌扫描（字号 0 / z-index 0 / coarse 1）+ 18 条自检（含注入坏按钮、注入未达标卡面的必失败反例）+ 53 项无头回归 + 472,593 条 core 不变量 + `file://` 实测 + 巡检截图（含 `s19-skin-report.png`、`s20-custom-wall.png`）；缺视觉回归对比与性能预算 |
| S3-10 可观测与诊断 | ○ | 未开始（诊断 ID、复制脱敏状态）；M4 之后可选 |
| R4 反馈套件 | ✅ / ◐ | ✅ Toast（生命周期 / 合并 / AntD 式顶替 / 暂停 / 静音 / 撤销 / error 重试方式）+ 通知历史与销项 + Confirm Dialog + v0.3.0：`.m-alert`（inline + banner）/ `.m-empty` / `.m-skeleton` / `.m-error`（带重试）/ `.m-save` 保存四态 / `[data-m-popover]` 轻确认；批量部分成功在状态实验室「部分成功」演示（v0.3.1）；仍缺：批量结果面板 / 离线同步状态条 / 全局结果页（归 M4–M5 壳层） |
| R5 状态块 | ✅ / ◐ | v0.3.0：Empty（`.m-empty`）/ Loading（`.m-skeleton`）/ Error（`.m-error` 带重试或替代出路）/ 禁用 + 原因（`aria-disabled="true"` + `aria-describedby`，`disabled-reason` 断言）；ErrorBoundary：组件层已在状态实验室「崩溃边界」演示（`.m-error` 占位 + 重试重建小部件，v0.3.1），运行时全局捕获（`window.onerror` / `unhandledrejection`）归 M4 壳层 |
| R6 焦点 / 键盘 / 读屏 | ◐ | Zag 组件键盘完整且断言覆盖（对话框 Esc + 焦点归还、选择器方向键、菜单方向键、工具提示键盘聚焦、Popover Esc / 外部点击 / 焦点归还、**tabs ←/→/Home/End + roving tabindex（v0.3.1）**）；`aria-live` 区域；field 的 `aria-invalid` / `aria-describedby` 自动关联（v0.3.0）；仍缺：全页键盘走查（M5）、读屏人工实测 |
| R7 触控热区 ≥44px | ✅ / ◐ | `@media (pointer: coarse)` 下 `--m-touch-min: 44px`：按钮 / 图标按钮 / 标签 / 选项最小高、滑杆命中高与滑块、开关尺寸都放大；桌面精细指针仍 28–40px；真机触屏未实测 |
| R8 设计令牌补齐 | ✅ | 同 S2-7——密度 / 动效阶已补（v0.5.0） |
| R9 URL 路由 / R10 跨标签 / R11 导入导出 / R12 i18n / R13 命令面板 / R15 撤销栈 | ○ / — | 壳层能力（M4 选做）；i18n 在自用中文模板里 — N/A；导入导出/跨标签为 B 层候选（对应壳项目 R9–R15） |
| R14 状态实验室 + 故障注入 | ○ | M3 做组件状态切态；故障注入最小版同 M3 |
| R16 测试分层 | ◐ | 53 项 smoke 不依赖演示文案的只有部分（如角色数 49、样例数 12 仍与图鉴绑定）；自检与构建扫描已数据无关 |
| 逐控件求解接入（不在 v0.0.4，但为「莫奈主题」承诺） | ✅ | v0.2.0 卡面首版 → v0.4.0 浮层全量接入（见上行）；真实像素对账完成：`docs/PIXEL-AUDIT.md`（4 场景 32 样本 · 26 一致 · 6 超差只记录 · 模型最低 9.48:1 · 实测最低 7.86:1） |

## 3. v0.0.4 §4 反馈闭环 × 通知（v0.1.2 已落地）

| v0.0.4 要求 | v0.1.2 做法 | 证据 |
|---|---|---|
| §4.2 非关键结果用 Toast，不阻断 | 右下角 `role=region` + `aria-live=polite`，单条 `role=status` | smoke「toast：点击演示按钮…」 |
| §4.2 可撤销优先 Undo Toast | `action: { label, onClick }`，点击回调后自动收起；带 action 的通知 6 秒窗口、不与其它通知合并 | smoke「可撤销通知…」 |
| §4.6 防重 / 不堆屏 | 同文案 600ms 内连点 + 存活期间自动合并；最多同时 3 行逐行堆叠，第 4 张起顶掉最早一张（AntD 式，不排队、新通知立刻上屏）；被顶掉的记入历史待销项 | smoke「通知去重…」「通知溢出…」「通知生命周期…」 |
| §4.8 可访问 | 图标 + 文案 + `aria-live`；关闭按钮 `aria-label`；动作按钮是原生 `button`；`prefers-reduced-motion` 关闭动画 | 自检 `toast-lifecycle`；kit.css 动效段 |
| 生命周期 | 默认：success 2.6s / info 3.0s / warning 4.2s / error 5.2s；带 action 6s；`duration` 强制夹在 1.2–12s；悬停/聚焦暂停（Zag 区指针 + 焦点暂停），移开继续计时 | smoke「通知悬停暂停…」 |
| 暂时屏蔽 | 顶栏「静音通知」→ `MonetKit.muteToasts(60000)`；期间新通知不弹并计数，按钮显示「已静音 · 未显示 N」，恢复时汇总一张「静音结束」 | smoke「暂时屏蔽…」「解除静音…」 |
| 多卡片排布 | 三行逐行堆叠：新卡片贴右下角、旧卡片上移（Zag 变量 translate/scale/z-index/height/opacity + 300ms 过渡）；队列顺序或高度变化后每张卡片重算偏移 | smoke「通知逐行堆叠…」 |
| 溢出与历史（v0.1.2） | AntD 式顶掉最早一张（不排队）；被顶掉 / 静音期间 / 错误级通知默认「待销项」；顶栏「通知历史」徽标 + 历史弹窗：单条销项（可反悔）、全部销项、清空已销项；`MonetKit.toastHistory() / setToastDone() / resolveAllToasts() / clearResolvedToasts()`；仅本次会话内存（≤60 条，不落盘） | smoke「通知历史…」「销项…」「全部销项…」「清空已销项…」「暂时屏蔽…」 |
| 语义边界 | toast 不当常驻日志：持续可见错误应进页面内（行内/Banner/状态块）；已写入 `AGENTS.md` 与 AI 约定第 7 条 | `src/snippets.js` |

## 4. 下一里程碑（建议顺序）

| 里程碑 | 内容（对应 v0.0.4 条目） | 完成判据（DoD） |
|---|---|---|
| **M2 · 让莫奈主题闭环**（v0.2.0 首版完成） | 皮肤驱动接口：标准件卡面写 `--m-skin-bg` + 局部 `--md-sys-color-*`；`core.js` 零 DOM；采样→合成→抬升；hover 状态层改「远离文字」染色；图鉴主题控制台切到求解器；S2-7/R7/R8 字号/间距/触控/层级令牌化 | 已达成：可见 `.m-card` 全部 ≥4.5:1（模型值）+ 报告/状态行；core 472,593 断言；浮动层求解、真实像素实测留 M3（见 §6） |
| **M3 · 反馈与状态件补齐**（R4/R5/R6/S1-3/S1-5/S3-7，**三批全部完成 ✅**） | 第一批（✅ v0.3.0）：`.m-alert` / `.m-empty` / `.m-skeleton` / `.m-error` / `.m-save` 四态 / `[data-m-popover]` / error toast 重试 / 字段 aria / 禁用原因；第二批（✅ v0.3.1）：状态实验室（8 切页 + 保存 playground）、故障注入 4 开关、`COMPONENT-CONTRACT.md`、tabs 方向键断言、ErrorBoundary 组件层演示；第三批（✅ v0.4.0）：浮层求解（6 类，α / 反相见 README §6.1）+ `overlayBackdrop` + `overlay-contrast` 断言 + `npm run pixel-audit` 真实像素对账 | 全部达成：18 样例 · 26 自检（10 种注入反例）· 98 项 smoke · core 514,262 · 像素对账 32 样本（26 一致 / 6 超差，实测最低 7.86:1） |
| **M4 · 并入壳并做壳层**（S1-6/S2-1/S2-4/S3-1/S3-3/R9/R10/R15） | 并入 `monet-glass-shell` 替换手写控件与演示数据；URL 路由白名单、本地持久化 schema/迁移、外观调参撤销栈（Ctrl+Z）、命令面板。**进行中（shell 仓 docs/M4-PLAN.md，2026-12-26 启动）**：M4a ✅ 引擎统一——shell 求解数学单源到 `vendor/core.js`（本仓 core v0.4.0 副本），verify 直接加载同一实现（verify 5,279 ✓ · smoke 88 ✓，DECISIONS D12 / Q17 落地）；M4d ✅ 持久化 schema v2 + v1 迁移器 + URL/hash/pack 三入口共用净化（shell Q26–Q28 answered，smoke 108 ✓）M4b ✅ 标准件反馈替换·第一批（49 角色 + alert→Kit toast/确认对话框，shell alert 归零，smoke 119 ✓）M4c ✅ URL 路由白名单（?view= 直达/非法回退 + pushState/popstate + 复制视图链接，shell Q40 answered，smoke 126 ✓）M4e ✅ 外观撤销栈（快照双栈 50 + 拖动合并 + Ctrl+Z/Shift+Z + clearUser 入栈，shell Q36 撤销部分落地，smoke 138 ✓）M4f ✅ 命令面板升级（可执行命令 + ↑↓/Enter/Esc + toast 反馈，smoke 146 ✓）——**M4 六切片全部完成，shell 版本 0.1.0**；后续 R10/R11/R16 → M5 按需 | 原壳 87 smoke + 5279 verify 迁移全绿（M4a 已达成，smoke 88）；键盘完整走通主路径；撤销/恢复可测 |
| **M5 · 可选增强**（R10/R11/R16 + R12/R14 处置） | **进行中（2026-12-26，shell docs/M5-PLAN.md）**：M5a ✅ 测试分层（R16）——shell `test/expect.js` 期望值推导层（Node 侧加载 demo-data.js 推导全部演示期望，含目标数公式「框架 5 + 当前视图卡片数」），smoke 35 处期望改推导 + [8c] 换数据用例（146 → 150 ✓），**换数据实验**（宿主改 demo-data.js + 重建）一行测试不改全绿，Q31 answered；M5b ✅ 跨标签同步（R10）——存档 rev/savedAt + BroadcastChannel/storage 双通道 + focus rev 对账兜底 + Kit `[data-layout=banner]` 恢复横幅「采用最新 / 保持当前」（采用不回写防乒乓、不做字段级合并），smoke 150 → 160 ✓，Q41 answered；R13 命令面板已由 M4f 完成；M5c ✅ 导入预检差异表（净化后对比 + 遮蔽标注 + 忽略计数）/ 导出 a[download] 下载（剪贴板降级为命令）/ `?` 快捷键帮助（撤销快照扩展到层清单——导入可整包撤销），smoke 160 → 174 ✓，Q26/Q36 残留关闭——**M5 三片全部完成，shell 0.1.0 → 0.2.0**；R12 ✅ 全部完成（2026-12-27：i18n shell 0.3.0；密度/动效偏好 R12-PREFS——kit 0.5.0 密度令牌正规化 + shell 0.4.0 偏好面板，Q42 全部关闭）；R14 完整故障注入暂缓（无对应业务场景，kit 图鉴已有最小版） | 换数据实验「一行不改全绿」是本片验收；D1–D7 决策见 shell docs/M5-PLAN.md |
| **M6 · 组件补全（原生优先 8 件）**（v0.6.0） | checkbox / radio / textarea（Kit 计数）/ number / segmented（原生 radio）/ pagination（m-change + aria-current）/ progress（indeterminate + 动效三态）/ steps（aria-current=step）；audit +27 条 native-controls；gallery 18 → 26 样例；smoke 106 → 116 | `npm run check` 全绿（smoke 116 ✓）；重件（Drawer/Combobox/DataGrid/Upload/批量面板）→ M7 按需。**shell 侧消费（0.6.0）**：离线状态条 + 全局结果页（offline/403/500）+ R14 精简演示命令 |
| **M7 · 组件重件 + 契约补账**（v0.7.0） | combobox（Zag 状态机）/ accordion / drawer（dialog 侧锚变体）/ upload（纯前端标准件）/ errorSummary（自动桥接 data-invalid）/ 批量结果面板（m-retry-failed）；audit +m7-structures；gallery 26 → 32 样例；CONTRACT 补 M6/M7 段；smoke 116 → 129 | `npm run check` 全绿（smoke 129 ✓）；DatePicker/Tree/DataGrid → M8 |

## 5. 改动清单（v0.1.1 → v0.1.2）

- `src/kit.js`：toast 重写（`max 3`、时长表 + 1.2–12s 夹取、同文案合并、action 按钮、静音/恢复/抑制计数、`data-paused` 属性随 group 上下文更新——修了「悬停暂停不生效」）；新增 `muteToasts / unmuteToasts / toastsMuted`；图标表 +bell / bell-off。
- `src/gallery.js`：通知样例加「可撤销通知」与生命周期说明；顶栏静音按钮事件同步（`aria-pressed`、图标、`已静音 · 未显示 N`）。
- `src/audit.js`：第 15 条断言 `toast-lifecycle`。
- `src/snippets.js`：通知标准写法（action / duration / mute）+ AI 约定第 7 条反馈规则。
- `styles/kit.css`：通知动作按钮尺寸、通知入场动画。
- `test/smoke.js`：+7 条（去重、上限、自动消失、悬停暂停、撤销、静音、解除静音），共 34 项。

### v0.1.2 补记（AntD 式溢出 + 通知历史）

- `src/kit.js`：溢出改 AntD 式（`order` 记创建顺序，满 3 张先 `store.remove` 最早一张再创建，不排队）；通知历史（`outcome`: shown / closed / evicted / muted / action，`done`，≤60 条）；`toastHistory() / setToastDone() / resolveAllToasts() / clearResolvedToasts()`；被顶掉 / 静音 / 错误级默认待销项；`action` 点击记 `action` 且自动销项；图标 +history。
- `src/gallery.js` + `index.html` + `styles/page.css`：顶栏「通知历史」徽标（待销项数）；`#dlg-history` 弹窗（摘要、记录列表、单条销项 / 全部销项 / 清空已销项、空态）；通知样例规则与说明更新。
- `src/audit.js`：第 16 条断言 `toast-history`；`src/snippets.js`：通知标准写法与 AI 约定第 7 条同步；`test/smoke.js`：+5 条（AntD 顶替、历史上报与徽标、历史面板、单条销项、全部销项/清空），共 40 项。

### v0.2.1 补记（壁纸导入 + 滚动条跟随主题）

- `src/wallpaper.js`：从「只画默认渐变」改为来源状态机（default / image）；`drawWallpaper()` 按当前来源重画（resize 不丢自定义图）；`drawWallpaperImage(canvas, img, name)`、`resetWallpaper(canvas)`、`wallpaperLum(canvas)`；`dataset.wall / wallName / wallRev`。
- `src/theme.js`：`state.wallLum` + `setWall(lum)`；`scrim()` 在深色且亮壁纸时按 `(lum−0.10)/lum` 加厚（上限 0.86），浅色固定 0.68；`apply()` 写 `--m-scrim-pct`。`skin.js` 采样签名加入 `theme.scrim()` 与 `dataset.wallRev`（换图即重算）。
- `src/gallery.js` + `index.html`：控制台加「换壁纸」「恢复默认壁纸」+ 隐藏 file input + 拖拽进页面；导入后自动取色、重算角色、重解可见卡面、toast 汇报（种子 / 可见面 / 面纱 %）；meta 显示 `壁纸：名称（本次会话）`。
- `styles/kit.css` / `page.css`：`.m-scrim` 读 `--m-scrim-pct`（去掉 `[data-m-mode=light]` 特例）；滚动条用 `--m-scrollbar-thumb`（根级 `color-mix(outline 62%, transparent)`）+ `scrollbar-color` + `::-webkit-scrollbar-*`，不再出现日间黑色滚动条；`.console__wall` 样式。
- `test/smoke.js`：+4 条（导入壁纸→自定义画布/名称/自动取色；亮壁纸→面纱加厚 + 求解仍 ≥4.5；恢复默认→渐变/默认种子/32% 面纱；滚动条深/浅 scrollbar-color 不同且日间非黑），共 52 项。
- 说明：自定义壁纸只存本次会话内存（刷新回默认）；≤24 MB、`image/*` 校验 + 解码失败 toast；不做持久化（M4 本地存储）。

### v0.2.2 补记（候选种子随壁纸更新 + 滚动条实色加固 + 缓存破版本）

- `src/wallpaper.js`：新增 `extractCandidates(canvas, n=4)`（160×90 采样 → QuantizerCelebi 128 色 → 整图色调 / 主色簇 / 差异色相簇 / ±24°·±48° 变体，推荐项在 [0]）；`extractSeed` 改为候选[0]。
- `src/gallery.js`：删除固定 6 预设色块；`#seedRow` 改由 `loadCandidates()` 动态渲染 4 个候选（`data-seed`、`aria-pressed`、`title` 带标签），启动即用默认壁纸候选[0] 作种子；换壁纸 / 恢复默认 / 从壁纸取色 / 重置主题都重算候选并选推荐项；`seedCount` 标签「4 / 4」。
- 滚动条：`theme.apply()` 把 `--m-scrollbar-thumb`（outline）、`--m-scrollbar-thumb-hover`（on-surface-variant）、`--m-scrollbar-track`（surface-container）以 hex 内联写到 `<html>`；`kit.css` 的 `* { scrollbar-color }` 与 `::-webkit-scrollbar-*` 消费这三个实色令牌（实测深 `rgb(145,143,154)/rgb(31,31,37)`、浅 `rgb(119,118,128)/rgb(240,236,244)`），避免半透明 / color-mix 在个别 WebView 的 `scrollbar-color` 里解析失败回退系统黑，也不受卡片局部 `--md-sys-color-*` 覆盖影响。
- `build.mjs`：自动把 `index.html` 的 `styles/tokens.css / kit.css / page.css / kit.bundle.js` 引用改为 `?v=<package.version>`。
- `src/main.js`：去掉 `SEEDS`，`window.__seeds = () => gallery.candidates()`。
- `test/smoke.js`：更新候选种子 / 重置 / 取色 / 导入壁纸 / 恢复默认断言，并新增启动候选校验，共 53 项；core 472,593 不变；自检 18/18。
- 本文件 + README / AGENTS 同步。

## 6. M2 落地记录（v0.2.0 · 2026-12-25）

**改了什么**

- `src/core.js`（新）：零 DOM 求解核心。`TARGET_CR 4.5`、`TONES / LIGHT_TONES`、`slotAlpha`、`solveBare`、`solveGlass`、`sampleFromData`、`coverRect`、`pickReadable`、`pickPrimary`、`hoverComposite`、`SCRIM_ALPHA`；语义与壳项目 `solveGlass/solveBare` 逐行一致（同 want 公式、同 0.05 步进、同「auto 关不抬升」）。
- `src/skin.js`（新）：采样画布 200×125（壁纸 blur + cover + 背景色面纱 暗 0.32 / 浅 0.68）→ 视口 ±96px 内的 `.m-card` 逐个 `sampleFromData` → `solveGlass` → 写回 `--m-skin-bg / --m-skin-border / --m-hover-tint` + 局部 `--md-sys-color-{on-surface,on-surface-variant,primary,outline,outline-variant}` + `data-m-solved / data-m-skin-*`；`setAuto()`、`report()`、`m-skin-report`；scroll / resize / 主题变化 rAF 重算。
- `src/theme.js`：`palette()`（中性板钳制 chroma≤4、中性变体≤12、主色沿用方案 primary 的 hue 且 chroma≥8）、`scrim()`、`hoverTintCss()`。
- `src/kit.css`：`.m-card` 消费 `--m-skin-bg / --m-skin-border`；hover 染色改 `var(--m-hover-tint, …)`；字号阶（11–19px）、间距阶（2–32px）、z-index 阶、`--m-touch-min: 44px`；`kit.css` 原始 px 字号 0 / 数字 z-index 0；`@media (pointer: coarse)` 热区 ≥44px。`styles/page.css` 同步字号/z-index/间距令牌与报告样式。
- `src/gallery.js` + `index.html`：控制台状态行（可见面 / 最低比 / 抬升 / 未达标 / 自动抬升）+「自动抬升」开关 +「求解报告」入口（`#dlg-skin`：每面状态、ratio、hover 后、α 请求→实际、tone、B、次级/主色比、4 色块）；`data-skin-name` 命名。
- `src/audit.js`：第 17 条 `skin-contrast`（已求解 ≥1、全部 ratio ≥4.5、无 fail、求解令牌齐全）、第 18 条 `tokens-scale`（kit.css 原始字号 0、数字 z-index 0、coarse 块 ≥1、令牌存在）；共 18 条。`build.mjs` 同口径扫描注入 `__KIT_AUDIT__`。
- `src/snippets.js`：AI 约定第 8 条（玻璃面一律 `.m-card`，禁止覆盖求解令牌与手写颜色）。

**证据**

- `node test/core.test.mjs`：**472,593 通过 / 0 失败**。4 个种子 × 浅深 × 62 个 B 样本 × 9 个 α × auto 开关 × 4 个 toneOff：`glass` 35,712 例（其中抬升 3,448、失败分支 3,448、主色回退 24 / 32,264）；`slotAlpha` 端点与界；全部 `ok ⇒ CR ≥ 4.5`、`C = mix(G,B,α)`、`ratio = contrast(F,C)`、抬升 0.05 步进、auto=false 不改 α；`hoverComposite` 下正文/主色/次级对比度只升不降；`sampleFromData` / `coverRect`。
- `node test/smoke.js`：**48/48 通过**（新增 8 条：首屏求解与状态行、ratio/hover/次级/主色断言、求解令牌写回、报告字段、自动抬升开关同步、求解报告弹窗、滚动后下方卡面重新求解、皮肤自检反例）。
- 契约自检 **18/18**；颜色字面量扫描 0/0；令牌扫描（kit.css）原始字号 0 / 数字 z-index 0 / coarse 1；`file://` 直开通过。
- 截图：`shots/s19-skin-report.png`（求解报告弹窗）。

**已知边界（M3 接）**

- 只解页面上的 `.m-card`；**浮层未求解**：dialog / menu / select / tooltip / toast 仍读静态令牌（弹窗背板是 44% 遮罩后的画面、浮层往往压在卡片上，采样模型要另立）。
- 均值模型：未建模 `backdrop-filter: saturate()`、真实色域、子像素与文本抗锯齿；ratio 是模型值，真实像素测量（截图取色）放进 M3 的验收证据。
- 图鉴默认壁纸 + α≥0.55 下不触发抬升（默认 12:1 左右）；抬升 / 未达标分支由 core 的 3,448 例覆盖，报告徽标在真实低 α / 亮背景场景才会亮。
- 求解异步（rAF 一帧）；滑杆下限 0.55 未开放裸文字分支；主题切换瞬间有一帧旧解。
- 状态层只复算了 outlined/text 按钮与图标按钮的 hover / active（改用远离文字方向的染色）；其他组件的状态层（select 触发器 focus 环、tabs hover 仅变色等）未逐个复算 —— 待 M3 状态实验室统一收口。

**下一步（M3，建议顺序）**

1. 浮层求解 + 真实像素对比度验收（Playwright/Chrome 截图取色，与模型值对账）。
2. 反馈/状态件：Banner/InlineAlert、Empty、Skeleton、ErrorBlock（带重试）、保存四态、Toast error 重试 action、Popover 轻确认；字段 `aria-invalid/aria-describedby`；tabs 方向键断言。
3. 组件状态实验室（切空/载/错/只读/异步校验）+ `COMPONENT-CONTRACT.md`（状态适用性 + API 表）。


## 7. v0.3.0 补记（M3 第一批：反馈与状态件 A1–A9）

> 规格与批次见 `docs/M3-GAPS.md`；确认的四项默认：D1 Alert 合并为一个类、D2 已保存常驻时间线、D3 Popover 用 `@zag-js/popover@1.49.4`、D4 禁用原因用 `aria-disabled` + `aria-describedby`。

- `src/kit.js`：图标 +4（inbox / lock / circle-check / circle-x，共 21）；新水合 `hydrateAlerts`（tone / layout 缺省、role 自动、图标自动）、`hydrateStateBlocks`（empty kind / icon、skeleton aria-hidden、error role + aria-labelledby + 图标）、`bindFieldA11y`（helper id + aria-describedby、MutationObserver 同步 aria-invalid）、`hydrateSaves` / `renderSave` / `setSaveState`（四态、rev 竞态、`data-label-*`、`data-saved-at`）、`bindPopovers`（Zag popover：trigger / positioner / content / arrow / title / description / close-trigger；关闭按钮可访问名称随可见文案）；委托：alert 关闭 → `m-dismiss`、`data-m-retry` → `m-retry`（detail.kind）、`data-m-save-retry` → `m-save-retry`；hover / active 规则排除 `[aria-disabled="true"]`。
- `styles/kit.css`：`.m-sr-only`（唯一通用工具类）、`.m-alert`（inline / banner）、`.m-empty`、`.m-skeleton`（脉冲 + reduced-motion）、`.m-error`、`.m-save`（dot / spinner / icon / retry）、`.m-popover`；全部只用令牌，颜色字面量仍 0、原始 px 字号 0、数字 z-index 0；coarse 块补 `.m-save__retry` 44px 热区。`styles/page.css`：`.preview-grid / .preview-panel / .skeleton-row / .save-demo* / .preview-stack--wide`。
- `src/snippets.js`：+6 条标准写法（alert / empty / skeleton / error / popover / save），toast 写法补 error + 重试；AI 约定第 1 / 4 / 7 条更新 + 新增第 10 条（确认升级路径与状态件）。
- `src/audit.js`：18 → **24 条**：`alert-a11y`、`state-blocks`、`save-states`、`field-aria`、`popover-structure`、`disabled-reason`。
- `src/gallery.js`：+6 张样例卡（alert / save / popover / empty / skeleton / error），toast 样例加「错误 + 重试」，button 样例加 `aria-disabled` 带原因示例；新增「06 状态块」节，AI 约定 → 07；演示交互：saving → saved / 失败一次 → error → 重试恢复（rev + 850ms 模拟）、popover m-confirm toast、m-retry toast、错误 toast 重试先 info 再 success。
- `src/lib.js`：暴露 `popover`、`setSaveState`；`src/kit.js` 版本记 0.3.0；`package.json` / `index.html`（统计 18 样例 · 24 断言 · 7 类 Zag）→ 0.3.0。
- `test/smoke.js`：53 → **73 项**（+20：alert role/图标/关闭 m-dismiss、状态块结构、error m-retry、字段 aria 三态同步、aria-disabled 可聚焦 + 原因 + toast、保存四态静态 / 输入 / 保存中→已保存 / 失败→重试 / API rev 竞态与覆写、popover 打开（非模态 + 焦点 + 定位 + 箭头）/ Esc 归还焦点 / 外部点击 / 确认 m-confirm / 取消、错误 toast 重试、6 条新断言注入反例）；`test/shots.js` 增 5 张（s23–s27）。
- 证据：`npm run check` 全绿（颜色 0/0；令牌扫描 0/0/coarse 1；core 472,593；smoke 73/73）；`file://` 直开 24/24、无 console 错误；截图 `shots/s23-alerts-dark.png`、`s24-save-error.png`、`s25-state-blocks.png`、`s26-popover-dark.png`、`s27-popover-light.png`。


## 8. v0.3.1 补记（M3 第二批：状态实验室 + 契约表）

- `src/gallery.js`：新增 `renderLab()` 渲染图鉴 07「状态实验室」（`.m-card.lab` + `.m-tabs` 8 切页：content / empty / loading / error / readonly / validating / partial / boundary；每页带 `.lab__note` 适用 / 不适用说明）；保存四态 playground（`data-save-demo`）；故障注入面板（`data-fault="save-fail|field-fail|slow|mute-flood"`）；交互：`labReload`（错 / 首次加载 → 载 → 内容）、`runAsyncCheck`（检查中 → 可用 / 已占用，seq 只认最后一次）、`crashBoundary` / `restoreBoundary`（边界内换 `.m-error` 再 `MonetKit.start(slot)` 水合）、`floodMuted`（静音 + 5 条，关开关解除并汇总）；`beginSave` 接入故障（下一次保存失败自动复位；慢网 1.2s → 保存 / 加载 / 校验延时 850/900 → 1200）。导航新增 07，AI 约定顺延 08。
- `styles/page.css`：`.lab__*` 布局与列表 / 故障 / 说明样式（只用令牌；颜色字面量仍 0）；`styles/kit.css`：`.m-field` 只读态（`readonly` 虚线框 + 浅底、`cursor: default`，`:not(:disabled)` 限定）。
- `src/audit.js`：24 → **25 条**：+`state-lab`（`[data-lab]` 存在；`[data-lab-tabs]` trigger / content ≥6 且成对、每页含「适用」的 `.lab__note`；`[data-fault]` ≥4 且各自在 label 内；保存 playground 有 `[data-save-demo] [data-m-save]`）。
- `src/snippets.js`：AI 约定第 5 条补「状态的适用 / 不适用查 COMPONENT-CONTRACT.md；先到状态实验室切一遍」。
- `index.html`：新增 `<section class="sec" id="sec-lab">`（图鉴 06 与 AI 约定 08 之间）；顶栏统计「18 个标准样例 · 25 项契约检查 · 8 个状态切页」；版本 0.3.1。
- `docs/COMPONENT-CONTRACT.md`（新）：§1 六族状态适用性矩阵（命令 / 输入 / 内容容器 / 集合容器 / 文档编辑器 / Canvas，逐项适用 / 不适用 + 理由 + Kit 落点与未做归属）；§2 标准件 API 表（模式 / 关键属性 / 事件 detail / 禁用只读语义 + 事件与 API 约定）；§3 反馈选择表（场景 × 可逆性 × 范围 × 阻断 → 选它 / 生命周期）；§4 确认升级路径与只读 / 禁用语义；§5 维护约定。
- `test/smoke.js`：73 → **90 项**（+17：实验室启动结构；空 / 载 / 错 / 错→重试→载→内容 / 只读 / 异步校验进行中与可用 / 部分成功 + 重试失败项 / 崩溃边界崩溃与恢复；4 个故障开关各 1；tabs ← → Home End + roving tabindex；`state-lab` 反例；空态 kind 断言纳入 first）。`test/shots.js` 增 `s28-lab-content` / `s29-lab-partial` / `s30-lab-faults`。
- 证据：`npm run check` 全绿（颜色 0/0；令牌扫描 0/0/coarse 1；core 472,593；smoke 90/90）；自检 25/25；`kit.bundle.js` 约 431 KB、`monet-kit.js` 约 303 KB。


## 9. v0.4.0 补记（M3 第三批：浮层求解 + 像素对账 C1/C2）

- `src/core.js`：+`overlayBackdrop(B0, layers)`（自下而上叠层：卡面合成色 C → 对话框 44% scrim）与 `DIALOG_SCRIM_ALPHA = 0.44`；`test/core.test.mjs` +浮层不变量 5,952 例（4 种子 × 深浅 × 62 B × 6 类浮层 × page/card 背板：solveGlass 全部 ok、CR ≥ 4.5、C = mix(G,B,α)、极性成立、主色 / 次级按有效极性可读）与背板合成 5 例；总量 472,593 → **514,262**。
- `src/kit.js`：`notifyOverlay()`（`m-overlay-change`，document 级）；dialog / menu / select / tooltip / popover 的 render 里以 content 显隐变化触发；toast `sync()` 以 live id 集变化触发（不用全页 MutationObserver，避免报告弹窗重绘自激）。
- `src/skin.js`：`OVERLAYS` 配置（6 类：sel / alpha / scrim / invert）；`solve()` 先解卡面（缓存 `el.__mSkin = { C, mode }`）再解浮层——背板 = 壁纸采样 B0 → `coveringCard`（中心点落在卡面 rect 内的最上层非 bare 卡）→ `overlayBackdrop` → 同一 `solveGlass`（工具提示 `invert: true`）；`applySolved` 写 `--m-skin-fg`、`data-m-skin-c / b`，浮层另写 `data-m-skin-kind`；报告 items 带 `kind / under / scrim / inverted`；`start()` 监听 `m-overlay-change`。
- `styles/kit.css`：对话框 / 菜单 / 选择器 / 工具提示 / 通知 / 气泡的背景 / 边框 / 文字改 `var(--m-skin-bg|border|fg, 静态回退)`；气泡箭头 `--arrow-background` 跟随 `--m-skin-bg`。
- `src/audit.js`：25 → **26 条**：`skin-contrast` 扩为「卡面 + 浮层」并校验 `data-m-skin-c`；+`overlay-contrast`（可见浮层必须已求解、kind 合法、ratio ≥ 4.5、令牌齐）。
- `test/smoke.js`：90 → **98 项**（+8：气泡 / 选择器 / 菜单 / 工具提示（真实鼠标悬停）/ 通知 / 对话框打开即解，ratio ≥ 4.5 且令牌写回；开对话框跑自检 26/26 并注入 ratio 4.10 反例；对话框开着切浅色重解、切回深色还原）。
- `test/pixel-audit.js`（新，`npm run pixel-audit`）：C2 真实像素对账——4 场景（深 / 浅 × 默认 / 程序化亮色壁纸，壁纸经 `#wallFile` + DataTransfer 导入）×（2 卡面 + 6 浮层）= 32 样本；隐藏子节点与文字 → 整屏截图 → 页面内 canvas 解码 → 3×3 网格取背景、计算样式取前景 → 实测最坏点对比度 vs `data-m-skin-ratio`；阈值 ΔRGB ≤ 12 且 |Δratio| ≤ 0.30；结果 **26 一致 / 6 超差**（卡面 ×2：最坏点吃进壁纸渐变方差，ΔRGB 均值 0.8；通知 ×4：blur(20px) saturate(1.2) 未建模）；模型最低 9.48:1 · 实测最低 7.86:1；写 `docs/PIXEL-AUDIT.md` + `docs/pixel-audit.json`；超差只记录并归因，不自动调模型。
- 文档：README（§6.1 浮层管线 / §7 边界 / 命令）、AGENTS、CHANGELOG、M3-GAPS（三批完成）、COMPONENT-CONTRACT（浮层求解行 + 新令牌 / 属性）、`index.html`（26 项契约检查、v0.4.0）；`shots/s19-skin-report.png` 已含「浮层 · 对话框」行（报告弹窗自身被求解的证据）。
- 证据：`npm run check` 全绿（颜色 0/0；令牌扫描 0/0/coarse 1；core **514,262**；smoke **98/98**）；`file://` 直开 26/26；`kit.bundle.js` 约 435 KB、`monet-kit.js` 约 306 KB。
