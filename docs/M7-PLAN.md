# M7 计划：组件重件补全 + 契约补账 + 壳层扩展（待确认）

> 状态：**✅ 已完成（kit 0.7.0+0.7.1 · shell 0.6.0 已提交推送）**——A1–A6 六件 + A7 面纱滑杆追加 + B1 契约补账 + C1–C3 部分待 M7-shell 批（C1 409/429、C2 高级页转正、C3 托盘、C4 键盘走查→ M7-shell 批/M8）。
> 追加记录（2026-12-28）：A7 壁纸面纱滑杆已实现（theme.scrim 用户值 + 控制台滑杆 + sync 回声修复，smoke 133 ✓，kit c6df888）。
> 基线（2026-12-28）：kit **v0.6.0**（core 514,262 ✓ · smoke 116 ✓ · 26 样例 · audit 27）· shell **v0.6.0**（verify 5,279 ✓ · smoke 200 ✓ · Electron 实测 16 ✓）。
> 依据：`docs/M3-GAPS.md` M7 行（Drawer/批量结果面板/FormErrorSummary/Accordion/DatePicker/Combobox/Upload/Tree/DataGrid）· PROGRESS M6 行残留 · R14 ◐（409/429 未做）· R6 ◐（全页键盘走查未做）· M6 报告遗留（CONTRACT 新组件段、Electron 托盘）。

## 0. 待办全清单（M7 口径 = 22 项，按此表施工）

### A · kit 组件（0.6.0 → 0.7.0，本轮 6 件 + 3 件推迟 M8）

| # | 组件 | 实现 | 来源 | 规模 |
|---|---|---|---|---|
| A1 | **Combobox**（可搜索下拉） | `@zag-js/combobox@1.49.5` 状态机：输入过滤 + ↑↓/Enter/Esc + 清空 + aria-expanded/activedescendant；选项结构复用 select 的 item 模式 | v0.0.4 Combobox | 大 |
| A2 | **Accordion**（折叠面板） | `@zag-js/accordion@1.49.5`：单开 / 多开两种模式 + 键盘导航；内容区消费 `.m-skeleton`/`.m-empty` 三态 | v0.0.4 Accordion | 中 |
| A3 | **Drawer**（侧滑面板） | 复用 dialog 状态机（侧锚 slide-in 变体 + 遮罩/Esc/焦点陷阱/归还）；锚点 `data-anchor=left\|right` | v0.0.4 Drawer（容器类） | 中 |
| A4 | **Upload**（文件上传标准件） | 触发按钮 + 拖拽区 + 文件清单行（名称/大小/状态/移除）；**纯前端标准件**——上传逻辑宿主接，进度消费 `.m-progress`，错误消费 `.m-error` 行 | v0.0.4 Upload / 文件管理器 | 中 |
| A5 | **FormErrorSummary**（提交错误汇总） | 汇总表单内全部 `[data-invalid]` 字段 → 列表 + `role="alert"`；点击项聚焦对应 input（Kit 自动桥接 `.m-field`） | v0.0.4 FormErrorSummary | 小 |
| A6 | **批量结果面板** | 批量操作结果：成功 N / 失败 M 概要 + 失败清单 + 「只重试失败项」（消费 `.m-progress` / `.m-badge` / `.m-btn`；事件 `m-retry-failed`） | v0.0.4 批量结果面板（R4 残留） | 中 |

**推迟 M8**（决策 D2）：DatePicker（Zag 状态机最大、模板暂无强场景）、Tree、DataGrid（需真实数据场景驱动）、**长按交互**（2026-12-28 用户提出：pointer 长按手势标准件——长按触发上下文动作/重复触发，coarse 场景；放 M8 交互扩展批）。

### B · kit 契约补账

| # | 项 | 说明 | 规模 |
|---|---|---|---|
| B1 | `COMPONENT-CONTRACT.md` 新组件段 | M6 八件 + M7 六件的契约行（状态适用性 / API / 事件 / 禁用只读语义）——M6 时未加，本轮补齐 | 小 |

### C · shell 0.6.0 → 0.7.0（消费 + 壳层扩展）

| # | 项 | 说明 | 来源 | 规模 |
|---|---|---|---|---|
| C1 | **R14 收尾：故障注入补 409 / 429** | 结果页 + 命令面板补「演示结果页 · 409 冲突 / 429 限流」两态（offline/403/500 已有） | R14 ◐ | 小 |
| C2 | **「高级与导入导出」页转正** | 从 stub 变真页：消费 Upload（导入演练）+ FormErrorSummary（表单校验示例）+ 批量结果面板（导出演练）+ Pagination——M7 组件在壳里有用武之地 | M4-PLAN C2 遗留 | 中 |
| C3 | **Electron 托盘最小版** | Tray 图标 + click 显隐主窗 + 右键菜单（打开 / 退出）；`--no-tray` 关闭 | 壳层扩展位 | 小 |
| C4 | **全页键盘走查 smoke** | Tab 序遍历主路径断言（无焦点陷阱、可达性）：命令框 → 卡片 → 导航 → 设置 | R6 ◐ 收尾 | 中 |

### D · 版本与文档

| # | 项 | 说明 |
|---|---|---|
| D1 | 版本 | kit 0.6.0 → **0.7.0**；shell 0.6.0 → **0.7.0** |
| D2 | 文档 | 两仓 CHANGELOG / README（件数与断言数）/ PROGRESS（M7 行 + M3-GAPS 划账）/ CONTRACT（B1）/ AGENTS（如组件规则变化） |

## 2. 分批与顺序

| 批 | 内容 | 提交 |
|---|---|---|
| 第一批 | A5 → A1 → A2（kit 组件三件 + audit/smoke）→ kit check → kit 0.7.0 文档 | kit 仓 |
| 第二批 | A3 → A4 → A6 → B1 → kit check | （与第一批合并提交亦可） |
| 第三批 | C1 → C2 → C3 → C4 → shell check + Electron 实测回归 → shell 0.7.0 文档 | shell 仓 |

预计：kit smoke 116 → **约 135**（每组件 2-4 条 + 反例）；shell smoke 200 → **约 212**；Electron 16 不变。两仓 `npm run check` 全绿是每批门禁。

## 3. 决策（默认已填，改哪条直接圈）

| # | 决定 | 默认 | 备选 / 影响 |
|---|---|---|---|
| D1 | Combobox 实现 | `@zag-js/combobox@1.49.5` 状态机（与现有 1.49.x overrides 锁兼容） | 手写过滤下拉——焦点/aria 要自己维护，反对 |
| D2 | DatePicker / Tree / DataGrid | **推迟 M8**（DatePicker 状态机最大且无强场景；Tree/DataGrid 需真实数据驱动） | 本轮做 DatePicker——多花一天且无消费方 |
| D3 | Drawer 实现 | dialog 状态机侧锚变体（复用焦点陷阱/遮罩/Esc 全套），不引入新状态机 | 独立实现——重复焦点管理逻辑 |
| D4 | Upload 深度 | 纯前端标准件（清单/状态/移除/拖拽），上传逻辑宿主接；不做假上传模拟 | 内置假上传演示——教学价值低、污染标准件 |
| D5 | C2 高级页 | **转正**（M7 组件的消费示范：Upload + FormErrorSummary + 批量面板 + Pagination） | 保持 stub——组件无真实消费方，违背「谁用谁先补」 |
| D6 | C3 托盘 | 本轮做**最小版**（图标 + click 显隐 + 退出菜单） | 本轮不做——壳层扩展位继续挂账 |
| D7 | 批量结果面板重试语义 | `m-retry-failed` 事件 + 宿主接线（与 `.m-error` 的 `m-retry` 同模式） | 内置假重试——同 D4 反对理由 |

## 4. 风险

- Combobox/accordion 新状态机的 vendor 体积：`kit.bundle.js` 再增 ~15-20KB（Electron 本地无碍）。
- Drawer 与 dialog 共用 machine：`data-anchor` 定位样式要与现有 dialog 变体隔离（避免影响居中对话框）。
- Upload 的 CDP 自动化：拖拽事件在无头下用 DataTransfer 构造（kit 状态实验室先例可复用）。
- 全页键盘走查对 DOM 顺序敏感：设置面板重排会破坏断言——断言写「可达性」而非「精确顺序」。

## 5. 不在本轮

DatePicker / Tree / DataGrid（M8，D2）、Electron 自动更新（需要发布基础设施，按需）、多显示器定位策略、kit 图鉴英文化（N/A 维持）、批量操作的任务队列/取消（无真实场景）。

## 6. M7 完成后的状态

v0.0.4 对齐清单**全部收口**（组件层除 N/A 外无欠账）；剩余扩展位只有 Electron 自动更新与 M8 重件（都按需触发）。
