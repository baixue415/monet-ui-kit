# 第三方组件与许可 · Third-party notices

本仓库的**自有代码**（`src/`、`styles/`、`index.html`、`build.mjs`、`scripts/`、`test/`、`docs/`）未附带单独许可证；仓库中分发或引用了以下第三方作品，各自版权与许可归原作者所有：

| 组件 | 用途 / 位置 | 许可 | 说明 |
|---|---|---|---|
| **material-color-utilities**（Google） | `vendor/mcu.iife.js`（0.4.0 的 IIFE 打包产物，来源为 `monet-glass-shell` 同一份） | Apache-2.0 | 用于 HCT 色彩空间、Scheme*、MaterialDynamicColors、QuantizerCelebi、Score 等；再分发时请保留上游许可与声明（见上游仓库 `material-foundation/material-color-utilities`）。 |
| **Zag.js**（`@zag-js/vanilla`、`dialog`、`menu`、`select`、`tabs`、`tooltip`、`toast`、`popover`、`collection` 等，1.49.x） | 打包进 `kit.bundle.js` 与 `monet-kit.js` | MIT | dialog / menu / select / tabs / tooltip / toast / popover 的键盘、焦点、定位与可访问性状态机；`node_modules/@zag-js/*` 内附许可文本。 |
| **Lucide icons** | `src/kit.js` 的 `ICONS`（部分路径数据改写自 Lucide） | ISC | 图标以 24×24、stroke=currentColor 的内联 SVG 形式打包。 |
| **esbuild** | 仅构建期（`build.mjs`） | MIT | 不随产物分发。 |

本仓库不内置字体文件：UI 字体使用系统字体栈，图标为内联 SVG。「Material」「Material Design」「Material You」为 Google LLC 的商标；本项目仅描述与 Material 3 设计规范兼容的颜色角色命名，与 Google 无隶属关系。
