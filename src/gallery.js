/* 图鉴与主题控制台：所有标准样例、标准写法、契约提示都在这里。 */
import { SNIPPETS, AI_CONTRACT } from './snippets.js';
import { SCHEME_OPTIONS, DEFAULT_THEME } from './theme.js';
import MonetKit from './kit.js';
import { runAudit } from './audit.js';
import { extractCandidates, drawWallpaperImage, resetWallpaper, wallpaperLum } from './wallpaper.js';
import { TARGET_CR } from './core.js';


const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const styleLabel = value => (SCHEME_OPTIONS.find(o => o.value === value) || {}).label || value;

/* ------------------------------------------------------------------ 样例 */

const DEMOS = {
  button: {
    id: 'button',
    title: '按钮',
    tag: '.m-btn',
    rules: ['五种变体，禁止新增', '图标统一走 data-m-icon', '加载中写 aria-busy="true"', '开关类按钮用 aria-pressed', '要解释原因的禁用：aria-disabled="true" + aria-describedby（保持可聚焦）'],
    preview: `
      <div class="preview-row">
        <button type="button" class="m-btn" data-variant="filled" data-demo-toast="已保存|演示操作，没有写入任何文件。|success">保存更改</button>
        <button type="button" class="m-btn" data-variant="tonal" data-demo-toast="预览已更新|预览使用当前主题与材质参数。|info">预览</button>
        <button type="button" class="m-btn" data-variant="outlined"><span class="m-icon" data-m-icon="plus"></span>新建</button>
        <button type="button" class="m-btn" data-variant="text">稍后再说</button>
        <button type="button" class="m-btn" data-variant="danger" data-demo-toast="危险动作|请让危险动作先走确认对话框。|error">删除</button>
      </div>
      <div class="preview-row">
        <button type="button" class="m-btn" data-variant="filled" data-size="sm">小号 sm</button>
        <button type="button" class="m-btn" data-variant="filled" data-size="lg"><span class="m-icon" data-m-icon="check"></span>大号 lg</button>
        <button type="button" class="m-btn" data-variant="outlined" disabled>禁用</button>
        <button type="button" class="m-btn" data-variant="filled" aria-busy="true">处理中</button>
      </div>
      <div class="preview-row">
        <button type="button" class="m-btn" data-variant="outlined" aria-disabled="true" aria-describedby="demo-pub-hint" data-demo-disabled-toast="还不能发布|先补全 2 个必填项：工作区名称与端口。|warning">发布（缺 2 项）</button>
        <span class="preview-note" id="demo-pub-hint">先补全 2 个必填项才能发布；点它只会说明原因，不会执行。</span>
      </div>`,
  },
  iconButton: {
    id: 'icon-button',
    title: '图标按钮',
    tag: '.m-icon-btn',
    rules: ['没有可见文字就必须有 aria-label', '图标自动带 aria-hidden', '三档尺寸 sm / md / lg'],
    preview: `
      <div class="preview-row">
        <button type="button" class="m-icon-btn" aria-label="复制标准写法" data-demo-toast="已复制|演示：真实复制请点样例右上角的复制按钮。|success"><span class="m-icon" data-m-icon="copy"></span></button>
        <button type="button" class="m-icon-btn" data-variant="outlined" aria-label="删除"><span class="m-icon" data-m-icon="trash"></span></button>
        <button type="button" class="m-icon-btn" data-variant="tonal" aria-label="刷新"><span class="m-icon" data-m-icon="refresh"></span></button>
        <button type="button" class="m-icon-btn" aria-label="搜索" disabled><span class="m-icon" data-m-icon="search"></span></button>
        <button type="button" class="m-icon-btn" data-size="sm" aria-label="关闭"><span class="m-icon" data-m-icon="x"></span></button>
      </div>`,
  },
  checkbox: {
    id: "checkbox",
    title: "勾选",
    tag: ".m-checkbox",
    rules: ["label 包住原生 input（键盘/禁用免费）", "勾选视觉是 .m-box（aria-hidden）", "禁用交给原生 disabled"],
    preview: `
      <div class="preview-stack">
        <label class="m-checkbox"><input type="checkbox" checked><span class="m-box" aria-hidden="true"></span><span>启动时校验文件完整性</span></label>
        <label class="m-checkbox"><input type="checkbox"><span class="m-box" aria-hidden="true"></span><span>壁纸变化时重新取色</span></label>
        <label class="m-checkbox"><input type="checkbox" disabled><span class="m-box" aria-hidden="true"></span><span>实验功能（禁用）</span></label>
      </div>`,
  },
  radio: {
    id: "radio",
    title: "单选",
    tag: ".m-radio",
    rules: ["同 name 才互斥；方向键原生支持", "视觉是 .m-dot（aria-hidden）", "禁用交给原生 disabled"],
    preview: `
      <div class="preview-stack">
        <label class="m-radio"><input type="radio" name="m6-theme" checked><span class="m-dot" aria-hidden="true"></span><span>跟随系统（默认）</span></label>
        <label class="m-radio"><input type="radio" name="m6-theme"><span class="m-dot" aria-hidden="true"></span><span>固定深色</span></label>
        <label class="m-radio"><input type="radio" name="m6-theme" disabled><span class="m-dot" aria-hidden="true"></span><span>固定浅色（禁用）</span></label>
      </div>`,
  },
  textarea: {
    id: "textarea",
    title: "多行文本",
    tag: ".m-field + textarea",
    rules: ["复用 .m-field（textarea 共享输入样式）", "maxlength + data-m-textarea-count → Kit 自动计数", "计数写进 .m-textarea-count，不手写 JS"],
    preview: `
      <label class="m-field">
        <span class="m-field__label">迁移说明</span>
        <textarea class="m-field__input" rows="3" maxlength="120" data-m-textarea-count="120" placeholder="给未来的自己留一句话…">已按 v0.0.4 对齐表迁移完毕。</textarea>
        <span class="m-field__helper m-textarea-count">0 / 120</span>
      </label>`,
  },
  number: {
    id: "number",
    title: "数字输入",
    tag: ".m-field [type=number]",
    rules: ["仍是 .m-field（type=number）", "min / max / step 交给原生", "范围约束写进 helper 文案"],
    preview: `
      <div class="preview-stack">
        <label class="m-field">
          <span class="m-field__label">重试次数</span>
          <span class="m-field__box"><input class="m-field__input" type="number" value="3" min="0" max="10" step="1"></span>
          <span class="m-field__helper">0–10 次，0 表示不重试。</span>
        </label>
      </div>`,
  },
  field: {
    id: 'field',
    title: '输入框',
    tag: '.m-field',
    rules: ['label 包住整块（原生关联）', '错误态 = data-invalid + helper 文案；Kit 自动写 aria-invalid="true"', 'helper 自动配 id 并进 aria-describedby，不手写', '禁用交给原生 disabled'],
    preview: `
      <div class="preview-stack">
        <label class="m-field">
          <span class="m-field__label">工作区名称</span>
          <span class="m-field__box"><input class="m-field__input" type="text" value="Monet Lab" placeholder="给它起个名字"></span>
          <span class="m-field__helper">用于本地目录名，之后可以再改。</span>
        </label>
        <label class="m-field" data-invalid>
          <span class="m-field__label">端口</span>
          <span class="m-field__box"><input class="m-field__input" type="text" value="70000" inputmode="numeric"></span>
          <span class="m-field__helper">端口必须在 1–65535 之间。</span>
        </label>
        <label class="m-field">
          <span class="m-field__label">只读名称</span>
          <span class="m-field__box"><input class="m-field__input" type="text" value="com.monet.kit" disabled></span>
        </label>
      </div>`,
  },
  upload: {
    id: "upload",
    title: "文件上传",
    tag: ".m-upload",
    rules: ["Kit 只管清单/事件（m-upload-files），上传逻辑宿主接", "拖拽 + 浏览两条入口", "行内状态宿主改 data-status；进度走 .m-progress"],
    preview: `
      <div class="m-upload" data-m-upload>
        <div class="m-upload__dropzone" tabindex="0" role="button" aria-label="上传文件">
          <span class="m-icon" data-m-icon="upload"></span>
          <span>拖拽文件到这里，或</span>
          <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-upload-browse>选择文件</button>
          <input type="file" multiple hidden>
        </div>
        <ul class="m-upload__list"></ul>
      </div>`,
  },
  errorSummary: {
    id: "errorSummary",
    title: "错误汇总",
    tag: ".m-error-summary",
    rules: ["data-m-error-summary=\"#formId\" 自动列出 data-invalid 字段", "点击项聚焦对应输入框", "role=alert；字段修正自动重建"],
    preview: `
      <form id="m6-form" onsubmit="return false">
        <div class="m-error-summary" role="alert" data-m-error-summary="#m6-form">
          <h3 class="m-error-summary__title">提交前需要修正</h3>
          <ul class="m-error-summary__list"></ul>
        </div>
        <label class="m-field" data-invalid>
          <span class="m-field__label">端口</span>
          <span class="m-field__box"><input class="m-field__input" id="m6-sum-port" value="70000"></span>
          <span class="m-field__helper">端口必须在 1–65535 之间。</span>
        </label>
      </form>`,
  },
  segmented: {
    id: "segmented",
    title: "分段选择",
    tag: ".m-segmented",
    rules: ["原生 radio：单选语义与方向键免费", "role=\"radiogroup\" + aria-label 必填", "input 藏在 span 前（:checked + span 上色）", "禁用交给原生 disabled"],
    preview: `
      <div class="preview-stack">
        <div class="m-segmented" role="radiogroup" aria-label="排序方式">
          <label><input type="radio" name="m6-sort" checked><span>最近</span></label>
          <label><input type="radio" name="m6-sort"><span>名称</span></label>
          <label><input type="radio" name="m6-sort" disabled><span>大小</span></label>
        </div>
        <div class="m-segmented" role="radiogroup" aria-label="视图">
          <label><input type="radio" name="m6-view" checked><span>列表</span></label>
          <label><input type="radio" name="m6-view"><span>网格</span></label>
        </div>
      </div>`,
  },
  switch: {
    id: 'switch',
    title: '开关',
    tag: '.m-switch',
    rules: ['原生 checkbox + role="switch"', '不写一行 JS', '禁用交给原生 disabled'],
    preview: `
      <div class="preview-stack">
        <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch" checked><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>启动时恢复上次会话</span></label>
        <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch"><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>壁纸变化时重新取色</span></label>
        <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch" disabled><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>实验功能（禁用）</span></label>
      </div>`,
  },
  slider: {
    id: 'slider',
    title: '滑杆',
    tag: '.m-slider',
    rules: ['原生 range + data-m-slider', '输出框由 Kit 自动填', 'data-decimals / data-suffix 控制格式'],
    preview: `
      <div class="preview-stack">
        <label class="m-slider">
          <span class="m-slider__head"><span>不透明度</span><output class="m-slider__value" data-m-slider-output></output></span>
          <input class="m-slider__input" type="range" data-m-slider min="0" max="1" step="0.05" value="0.72" data-decimals="2">
        </label>
        <label class="m-slider">
          <span class="m-slider__head"><span>卡片圆角</span><output class="m-slider__value" data-m-slider-output></output></span>
          <input class="m-slider__input" type="range" data-m-slider min="0" max="1.6" step="0.05" value="1" data-decimals="2" data-suffix="×">
        </label>
        <label class="m-slider">
          <span class="m-slider__head"><span>模糊半径</span><output class="m-slider__value" data-m-slider-output></output></span>
          <input class="m-slider__input" type="range" data-m-slider min="0" max="40" step="1" value="18" data-suffix=" px">
        </label>
      </div>`,
  },
  combobox: {
    id: "combobox",
    title: "可搜索下拉",
    tag: ".m-combobox",
    rules: ["Zag combobox 状态机（搜索/键盘/高亮）", "选项 .m-combobox__item[data-value]；Kit 自过滤 DOM", "选择（点击/Enter）冒泡 m-change { value }"],
    preview: `
      <div class="m-combobox" data-m-combobox>
        <div class="m-combobox__control">
          <input class="m-combobox__input" data-part="input" placeholder="搜索模块…">
          <button type="button" class="m-combobox__clear" data-part="clear-trigger" aria-label="清空"><span class="m-icon" data-m-icon="x"></span></button>
        </div>
        <div class="m-combobox__positioner" data-part="positioner">
          <div class="m-combobox__content" data-part="content">
            <ul class="m-combobox__list" data-part="list">
              <li class="m-combobox__item" data-part="item" data-value="概览面板"><span class="m-combobox__item-text" data-part="item-text">概览面板</span></li>
              <li class="m-combobox__item" data-part="item" data-value="数据看板"><span class="m-combobox__item-text" data-part="item-text">数据看板</span></li>
              <li class="m-combobox__item" data-part="item" data-value="素材库"><span class="m-combobox__item-text" data-part="item-text">素材库</span></li>
            </ul>
          </div>
        </div>
      </div>`,
  },
  select: {
    id: 'select',
    title: '选择器',
    tag: '.m-select',
    rules: ['结构 = data-m-select + 固定 data-part', '每个选项必须有 data-value', '键盘 / 定位 / 外部点击交给状态机'],
    preview: `
      <div class="preview-stack">
        <div class="m-select" data-m-select data-placeholder="请选择频率" data-default-value="hourly" data-demo="freq">
          <span class="m-select__label" data-part="label">通知频率</span>
          <button type="button" class="m-select__trigger" data-part="trigger">
            <span class="m-select__value" data-part="value-text"></span>
            <span class="m-icon" data-part="indicator" data-m-icon="chevron-down"></span>
          </button>
          <div class="m-select__positioner" data-part="positioner">
            <div class="m-select__content" data-part="content">
              <div class="m-select__list" data-part="list">
                <div class="m-select__option" data-part="item" data-value="realtime"><span data-part="item-text">实时同步</span><span class="m-icon" data-part="item-indicator" data-m-icon="check"></span></div>
                <div class="m-select__option" data-part="item" data-value="hourly"><span data-part="item-text">每小时</span><span class="m-icon" data-part="item-indicator" data-m-icon="check"></span></div>
                <div class="m-select__option" data-part="item" data-value="daily"><span data-part="item-text">每天汇总</span><span class="m-icon" data-part="item-indicator" data-m-icon="check"></span></div>
                <div class="m-select__option" data-part="item" data-value="off"><span data-part="item-text">关闭通知</span><span class="m-icon" data-part="item-indicator" data-m-icon="check"></span></div>
              </div>
            </div>
          </div>
        </div>
      </div>`,
  },
  drawer: {
    id: "drawer",
    title: "侧滑面板",
    tag: ".m-drawer",
    rules: ["dialog 状态机侧锚变体（Esc/遮罩/焦点陷阱全套）", "data-anchor=left|right", "开启按钮 data-m-drawer-open=\"id\""],
    preview: `
      <button type="button" class="m-btn" data-variant="tonal" data-m-drawer-open="dlg-drawer">打开侧栏</button>
      <div class="m-drawer" data-m-drawer="dlg-drawer" data-anchor="right">
        <div data-part="backdrop"></div>
        <div data-part="positioner">
          <div data-part="content">
            <h2 data-part="title">侧滑面板</h2>
            <p data-part="description">Esc / 遮罩 / 关闭按钮都能关。</p>
            <button type="button" class="m-btn" data-variant="text" data-part="close-trigger">关闭</button>
          </div>
        </div>
      </div>`,
  },
  dialog: {
    id: 'dialog',
    title: '确认对话框',
    tag: '.m-dialog',
    rules: ['必须有 title 与 description（自动生成 aria 关联）', '关闭 / 确认用 data-m-dialog-close / confirm', '不要自己写 fixed 遮罩与焦点逻辑'],
    preview: `
      <div class="preview-row">
        <button type="button" class="m-btn" data-variant="danger" data-m-dialog-open="dlg-demo"><span class="m-icon" data-m-icon="trash"></span>删除工作区…</button>
        <span class="preview-note">Esc 关闭 · 焦点锁在框内 · 关闭后回到触发按钮</span>
      </div>`,
  },
  menu: {
    id: 'menu',
    title: '下拉菜单',
    tag: '.m-menu',
    rules: ['每个项必须有 data-value', '危险项加 data-tone="danger"', '分隔线用 data-part="separator"'],
    preview: `
      <div class="preview-row">
        <div class="m-menu" data-m-menu>
          <button type="button" class="m-btn" data-variant="outlined" data-part="trigger">更多操作<span class="m-icon" data-m-icon="chevron-down"></span></button>
          <div class="m-menu__positioner" data-part="positioner">
            <div class="m-menu__content" data-part="content">
              <div class="m-menu__label">工作区</div>
              <div class="m-menu__item" data-part="item" data-value="rename" data-m-command="重命名"><span class="m-icon" data-m-icon="sliders"></span>重命名</div>
              <div class="m-menu__item" data-part="item" data-value="duplicate" data-m-command="复制链接"><span class="m-icon" data-m-icon="copy"></span>复制链接</div>
              <div class="m-menu__separator" data-part="separator"></div>
              <div class="m-menu__item" data-part="item" data-value="archive" data-m-command="归档" data-disabled><span class="m-icon" data-m-icon="info"></span>归档（禁用）</div>
              <div class="m-menu__item" data-part="item" data-value="delete" data-tone="danger" data-m-command="删除"><span class="m-icon" data-m-icon="trash"></span>删除</div>
            </div>
          </div>
        </div>
        <span class="preview-note">↑↓ 移动 · Enter 选择 · Esc 关闭</span>
      </div>`,
  },
  tooltip: {
    id: 'tooltip',
    title: '工具提示',
    tag: '.m-tooltip',
    rules: ['trigger 必须在 root 内', '只做补充说明，不放交互内容', '悬停与键盘聚焦都会出现'],
    preview: `
      <div class="preview-row">
        <div class="m-tooltip" data-m-tooltip data-placement="top">
          <button type="button" class="m-icon-btn" data-variant="outlined" data-part="trigger" aria-label="复制标准写法"><span class="m-icon" data-m-icon="copy"></span></button>
          <div class="m-tooltip__positioner" data-part="positioner">
            <div class="m-tooltip__content" data-part="content">复制当前组件的标准写法</div>
          </div>
        </div>
        <span class="preview-note">悬停或聚焦 240 ms 后出现，Esc 关闭</span>
      </div>`,
  },
  pagination: {
    id: "pagination",
    title: "分页",
    tag: ".m-pagination",
    rules: ["data-m-pagination + data-max-pages（仅用于 info 文案）", "aria-current=\"page\" 由 Kit 维护；变化冒泡 m-change { page }", "首末页自动禁用 prev/next"],
    preview: `
      <nav class="m-pagination" data-m-pagination data-max-pages="12" aria-label="包列表分页">
        <button type="button" class="m-btn" data-variant="outlined" data-page-prev aria-label="上一页"><span class="m-icon" data-m-icon="chevron-left"></span></button>
        <button type="button" class="m-btn" data-variant="outlined" data-page="1" aria-current="page">1</button>
        <button type="button" class="m-btn" data-variant="outlined" data-page="2">2</button>
        <button type="button" class="m-btn" data-variant="outlined" data-page="3">3</button>
        <span class="m-pagination__info">/ 12 页</span>
        <button type="button" class="m-btn" data-variant="outlined" data-page-next aria-label="下一页"><span class="m-icon" data-m-icon="chevron-right"></span></button>
      </nav>`,
  },
  steps: {
    id: "steps",
    title: "步骤条",
    tag: ".m-steps",
    rules: ["data-state = done | current | todo", "当前步 aria-current=\"step\"", "只读展示；交互式向导用 Dialog 分步实现"],
    preview: `
      <ol class="m-steps">
        <li data-state="done"><span class="m-steps__dot">✓</span><span>选择壁纸</span></li>
        <li data-state="current" aria-current="step"><span class="m-steps__dot">2</span><span>调整材质与对比度</span></li>
        <li data-state="todo"><span class="m-steps__dot">3</span><span>导出覆盖包</span></li>
      </ol>`,
  },
  tabs: {
    id: 'tabs',
    title: '标签页',
    tag: '.m-tabs',
    rules: ['trigger 与 content 的 data-value 必须成对', '默认选中写 data-default-value', '方向键 / Home / End 由状态机处理'],
    preview: `
      <div class="m-tabs" data-m-tabs data-default-value="overview">
        <div class="m-tabs__list" data-part="list" aria-label="工作区视图">
          <button type="button" class="m-tabs__trigger" data-part="trigger" data-value="overview">概览</button>
          <button type="button" class="m-tabs__trigger" data-part="trigger" data-value="tokens">令牌</button>
          <button type="button" class="m-tabs__trigger" data-part="trigger" data-value="activity">动态</button>
        </div>
        <div class="m-tabs__panel" data-part="content" data-value="overview"><b>概览</b>：壁纸取色 → 49 个角色 → 组件只读变量，不读壁纸。切换主题时这里不需要任何改动。</div>
        <div class="m-tabs__panel" data-part="content" data-value="tokens"><b>令牌</b>：<code>--md-sys-color-primary</code>、<code>--md-sys-color-surface-container-high</code>… 名字与 M3 一致，颜色由种子计算。</div>
        <div class="m-tabs__panel" data-part="content" data-value="activity"><b>动态</b>：改种子、改风格、拖材质滑杆，整页只会重写 <code>:root</code> 的变量，DOM 不变。</div>
      </div>`,
  },
  toast: {
    id: 'toast',
    title: '通知',
    tag: 'MonetKit.toast',
    rules: [
      '只调用 MonetKit.toast()',
      'tone = info / success / warning / error',
      '默认 2.6–5.2 秒自动消失；duration 上限 12 秒',
      '同文案自动合并；最多同时 3 张（逐行堆叠）',
      '第 4 张起顶掉最早一张（AntD 式，不排队、立刻上屏）',
      '被顶掉 / 静音期间的进「通知历史」，可回看并销项',
      '悬停或聚焦暂停计时；可撤销动作传 action',
      'error 级必须带 action（重试 / 去处理）或指向页面内的 .m-error / .m-alert',
    ],
    preview: `
      <div class="preview-row">
        <button type="button" class="m-btn" data-variant="tonal" data-demo-toast="已复制到剪贴板|标准写法已写入剪贴板。|success">成功通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast="正在同步主题包|3 个角色已更新。|info">信息通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast="对比度偏低|背景太亮，建议提高不透明度。|warning">警告通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast="导入失败|文件不是有效的 .pack。|error">错误通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast-retry><span class="m-icon" data-m-icon="refresh"></span>错误 + 重试</button>
        <button type="button" class="m-btn" data-variant="text" data-demo-undo><span class="m-icon" data-m-icon="refresh"></span>可撤销通知</button>
      </div>
      <span class="preview-note">连点会合并同文案；满 3 张后新通知顶掉最早一张、不排队。被顶掉或静音期间的记录进顶栏「通知历史」，处理完可点「销项」。「错误 + 重试」演示 error 必须带 action：点右侧「重试」后先「正在重试…」再「重试成功」。</span>`,
  },
  progress: {
    id: "progress",
    title: "进度条",
    tag: ".m-progress",
    rules: ["determinate：--p + aria-valuenow", "indeterminate：data-indeterminate（去掉 valuenow）", "reduced-motion / data-motion=reduce 停动画"],
    preview: `
      <div class="preview-stack">
        <div class="m-progress" role="progressbar" aria-label="同步进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72" style="--p: 72%"><div class="m-progress__bar"></div></div>
        <div class="m-progress" role="progressbar" aria-label="扫描进度" data-indeterminate><div class="m-progress__bar"></div></div>
        <div class="preview-note">determinate 用 --p 与 aria-valuenow；indeterminate 加 data-indeterminate（去掉 valuenow）；reduced-motion 下停动画。</div>
      </div>`,
  },
  badge: {
    id: 'badge',
    title: '徽标',
    tag: '.m-badge',
    rules: ['只表达状态，不做按钮', '四种语气 + 默认', '不做任意颜色'],
    preview: `
      <div class="preview-row">
        <span class="m-badge">默认</span>
        <span class="m-badge" data-tone="primary">primary</span>
        <span class="m-badge" data-tone="tertiary">tertiary</span>
        <span class="m-badge" data-tone="error">error</span>
        <span class="m-badge" data-tone="outline">outline</span>
      </div>`,
  },
  batch: {
    id: "batch",
    title: "批量结果面板",
    tag: ".m-batch",
    rules: ["li[data-status=ok|failed] 由宿主写；Kit 自动计数", "无失败时重试按钮禁用", "点击冒泡 m-retry-failed { failed: [名称…] }"],
    preview: `
      <div class="m-batch" data-m-batch>
        <div class="m-batch__head">导入完成 · 成功 <b class="m-batch__ok-count">0</b> · 失败 <b class="m-batch__failed-count">0</b></div>
        <ul class="m-batch__list">
          <li data-status="ok"><span class="m-batch__name">a.pack</span></li>
          <li data-status="ok"><span class="m-batch__name">c.pack</span></li>
          <li data-status="failed"><span class="m-batch__name">b.pack</span><span class="m-batch__reason">E_TIMEOUT</span></li>
        </ul>
        <div class="m-batch__actions">
          <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-retry-failed>只重试失败项</button>
        </div>
      </div>`,
  },
  alert: {
    id: 'alert',
    title: '行内提示 / 横幅',
    tag: '.m-alert',
    rules: [
      'inline 放卡片 / 表单内，banner 通栏常驻、可关',
      'warning / error 自动 role="alert"，info / success 自动 role="status"',
      '图标按 tone 自动注入：info · circle-check · alert · circle-x（形状不同，不只靠颜色）',
      '点 [data-m-alert-close] → 所属提示隐藏并冒泡 m-dismiss',
      '持续可见的问题写这里，不进 toast',
    ],
    preview: `
      <div class="preview-stack preview-stack--wide">
        <div class="m-alert" data-layout="inline" data-tone="warning">
          <span class="m-alert__icon" data-part="icon"></span>
          <div class="m-alert__body">
            <p class="m-alert__title">壁纸偏亮：深色卡面的文字对比度可能不足</p>
            <p class="m-alert__desc">把面纱浓度调到 60% 以上，或换一张更暗的壁纸。</p>
          </div>
          <button type="button" class="m-btn" data-variant="text" data-size="sm" data-demo-toast="调整面纱|演示操作：请用上方「底色浓度 alpha」或面纱相关控制。|info">调整面纱</button>
        </div>
        <div class="m-alert" data-layout="inline" data-tone="success">
          <span class="m-alert__icon" data-part="icon"></span>
          <div class="m-alert__body">
            <p class="m-alert__title">上次未保存的编辑已恢复</p>
            <p class="m-alert__desc">已恢复到 12:03 的草稿；不需要可以丢弃。</p>
          </div>
        </div>
        <div class="m-alert" data-layout="banner" data-tone="info">
          <span class="m-alert__icon" data-part="icon"></span>
          <div class="m-alert__body">
            <p class="m-alert__title">发现 3 个可恢复的草稿</p>
            <p class="m-alert__desc">上次退出时有未保存的编辑，可逐个恢复或丢弃。</p>
          </div>
          <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-demo-toast="已恢复 3 个草稿|演示操作，没有写入任何文件。|success">恢复</button>
          <button type="button" class="m-icon-btn" data-size="sm" data-m-alert-close aria-label="关闭提示"><span class="m-icon" data-m-icon="x"></span></button>
        </div>
        <div class="m-alert" data-layout="banner" data-tone="error">
          <span class="m-alert__icon" data-part="icon"></span>
          <div class="m-alert__body">
            <p class="m-alert__title">工作区目录不可写</p>
            <p class="m-alert__desc">当前账号对 ~/Monet 没有写权限，改动不会保存。</p>
          </div>
          <button type="button" class="m-icon-btn" data-size="sm" data-m-alert-close aria-label="关闭提示"><span class="m-icon" data-m-icon="x"></span></button>
        </div>
      </div>`,
  },
  save: {
    id: 'save',
    title: '保存四态',
    tag: '.m-save',
    rules: [
      '四态：dirty 未保存 · saving 保存中… · saved 已保存于 HH:mm · error 保存失败',
      '只写 data-state，文案 / 图标 / role=status / aria-live 由 Kit 接管',
      '已保存常驻时间线，不自动消失；再次编辑回 dirty',
      'saving 期间防重；saving 或 dirty 会换 rev，旧 rev 的 saved / error 被丢弃',
      'error 内置「重试」按钮：点击冒泡 m-save-retry，不自动跳态',
    ],
    preview: `
      <div class="preview-stack preview-stack--wide">
        <div class="save-demo" data-save-demo>
          <div class="preview-row save-demo__row">
            <label class="m-field save-demo__field">
              <span class="m-field__label">工作区名称</span>
              <span class="m-field__box"><input class="m-field__input" type="text" value="Monet Lab" data-save-input></span>
              <span class="m-field__helper">改动先标「未保存」，点保存后模拟写入。</span>
            </label>
            <span class="m-save" data-m-save data-state="saved" data-saved-at="12:03"></span>
            <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-save-action><span class="m-icon" data-m-icon="check"></span>保存</button>
          </div>
          <div class="preview-row">
            <label class="m-switch save-demo__fail"><input class="m-switch__input" type="checkbox" role="switch" data-save-fail><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>让下一次保存失败一次</span></label>
          </div>
        </div>
        <div class="preview-row">
          <span class="m-save" data-m-save data-state="dirty"></span>
          <span class="m-save" data-m-save data-state="saving"></span>
          <span class="m-save" data-m-save data-state="saved" data-saved-at="12:03"></span>
          <span class="m-save" data-m-save data-state="error"></span>
        </div>
        <span class="preview-note">上面这组能点：改输入 → 未保存；点「保存」→ 保存中… → 已保存于 HH:mm；勾上「失败一次」再保存 → 保存失败，点「重试」恢复。下面一排是四态静态对照。</span>
      </div>`,
  },
  popover: {
    id: 'popover',
    title: '轻确认气泡',
    tag: '[data-m-popover]',
    rules: [
      '结构 = [data-m-popover] + trigger / positioner / content / title / description / close-trigger',
      '非模态：不遮罩不锁滚动；Esc / 外部点击关闭；焦点进层并在关闭后归还 trigger',
      '确认按钮带 data-m-popover-confirm：点击关闭并冒泡 m-confirm',
      '低风险可撤销 → 不确认；要防误触 → Popover；不可逆 / 高破坏 → Dialog',
    ],
    preview: `
      <div class="popover-demo">
        <div class="m-popover" data-m-popover data-placement="bottom-start" data-demo-popover>
          <button type="button" class="m-btn" data-variant="outlined" data-part="trigger"><span class="m-icon" data-m-icon="trash"></span>清空草稿</button>
          <div class="m-popover__positioner" data-part="positioner">
            <div class="m-popover__content" data-part="content">
              <div class="m-popover__arrow" data-part="arrow"><span data-part="arrow-tip"></span></div>
              <h3 class="m-popover__title" data-part="title">清空这份草稿？</h3>
              <p class="m-popover__desc" data-part="description">只移除本机暂存的改动，原始文档不受影响；之后可以重新编辑生成。</p>
              <div class="m-popover__footer">
                <button type="button" class="m-btn" data-variant="text" data-size="sm" data-part="close-trigger">取消</button>
                <button type="button" class="m-btn" data-variant="danger" data-size="sm" data-m-popover-confirm>清空</button>
              </div>
            </div>
          </div>
        </div>
        <span class="preview-note">点「清空草稿」打开：焦点进入气泡，Esc 或点外部关闭并归还焦点；点「清空」冒泡 m-confirm（演示 toast）。</span>
      </div>`,
  },
  accordion: {
    id: "accordion",
    title: "折叠面板",
    tag: ".m-accordion",
    rules: ["Zag accordion 状态机（键盘/单开默认）", "data-multiple 多开", "内容区可放三态标准件"],
    preview: `
      <div class="m-accordion" data-m-accordion>
        <div class="m-acc-item" data-value="material" data-state="open">
          <h3><button type="button" data-part="item-trigger">材质与对比度<span class="m-acc-ind" data-part="indicator"><span class="m-icon" data-m-icon="chevron-down"></span></span></button></h3>
          <div data-part="item-content">不透明度 / 模糊 / 圆角 / 阴影四滑杆即时求解。</div>
        </div>
        <div class="m-acc-item" data-value="export">
          <h3><button type="button" data-part="item-trigger">导出<span class="m-acc-ind" data-part="indicator"><span class="m-icon" data-m-icon="chevron-down"></span></span></button></h3>
          <div data-part="item-content">覆盖包 JSON 下载或复制。</div>
        </div>
      </div>`,
  },
  empty: {
    id: 'empty',
    title: '空态',
    tag: '.m-empty',
    rules: [
      '说明 + 引导 + CTA 三件套必须齐：__title / __desc / __actions 至少一个 .m-btn',
      'data-kind：first 首次 · no-result 筛选无结果 · cleared 清空后 · forbidden 无权限',
      'no-result 的 CTA 固定是「清除筛选」；forbidden 自动配锁图标',
      '加载失败不得用 .m-empty（改用 .m-error）；空态里不得放骨架屏',
    ],
    preview: `
      <div class="preview-grid">
        <div class="preview-panel">
          <div class="m-empty" data-kind="no-result">
            <span class="m-empty__icon" data-part="icon"></span>
            <h3 class="m-empty__title">没有找到匹配的工作区</h3>
            <p class="m-empty__desc">试试更短的关键词，或清除筛选看看全部 12 个工作区。</p>
            <div class="m-empty__actions">
              <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-demo-toast="已清除筛选|演示操作：筛选条件已重置。|success">清除筛选</button>
            </div>
          </div>
        </div>
        <div class="preview-panel">
          <div class="m-empty" data-kind="forbidden">
            <span class="m-empty__icon" data-part="icon"></span>
            <h3 class="m-empty__title">没有权限查看这个工作区</h3>
            <p class="m-empty__desc">需要管理员授予「查看者」角色；当前账号是访客。</p>
            <div class="m-empty__actions">
              <button type="button" class="m-btn" data-variant="outlined" data-size="sm" data-demo-toast="已申请权限|演示操作：管理员会收到通知。|info">申请权限</button>
              <button type="button" class="m-btn" data-variant="text" data-size="sm" data-demo-toast="返回列表|演示操作，没有跳转。|info">返回列表</button>
            </div>
          </div>
        </div>
      </div>`,
  },
  skeleton: {
    id: 'skeleton',
    title: '骨架屏',
    tag: '.m-skeleton',
    rules: [
      '每块由 Kit 自动 aria-hidden="true"；外层容器必须 aria-busy="true" + .m-sr-only「加载中」',
      'data-shape：line / title / block / circle；data-width：short / medium',
      '纯装饰：不写文案、不放按钮；数据到了整块换掉',
      'prefers-reduced-motion 下停止脉冲',
    ],
    preview: `
      <div class="preview-grid">
        <div class="preview-panel" aria-busy="true">
          <span class="m-sr-only">正在加载工作区卡片…</span>
          <div class="m-skeleton-group">
            <span class="m-skeleton" data-shape="block"></span>
            <span class="m-skeleton" data-shape="title"></span>
            <span class="m-skeleton" data-shape="line"></span>
            <span class="m-skeleton" data-shape="line" data-width="short"></span>
          </div>
        </div>
        <div class="preview-panel" aria-busy="true">
          <span class="m-sr-only">正在加载成员列表…</span>
          <div class="skeleton-row">
            <span class="m-skeleton" data-shape="circle"></span>
            <div class="m-skeleton-group">
              <span class="m-skeleton" data-shape="line" data-width="medium"></span>
              <span class="m-skeleton" data-shape="line" data-width="short"></span>
            </div>
          </div>
        </div>
      </div>`,
  },
  error: {
    id: 'error',
    title: '错误块',
    tag: '.m-error',
    rules: [
      '必给「原因 + 下一步」：__title + __desc + __actions',
      '能重试：按钮带 data-m-retry，点击冒泡 m-retry（detail.kind = data-error-kind）',
      '不能重试：不放 data-m-retry，但必须给替代出路（改输入 / 申请权限 / 返回）',
      'role="alert"，Kit 自动把 aria-labelledby 指到 __title',
      '区块级错误用它；toast 只做瞬时告知',
    ],
    preview: `
      <div class="preview-stack preview-stack--wide">
        <div class="m-error" data-error-kind="network">
          <span class="m-error__icon" data-part="icon"></span>
          <div class="m-error__body">
            <h3 class="m-error__title">工作区列表加载失败</h3>
            <p class="m-error__desc">无法连接本地服务（E_TIMEOUT）。已保留当前筛选与草稿，没有内容丢失。</p>
          </div>
          <div class="m-error__actions">
            <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-retry data-demo-retry="正在重试…|重新请求工作区列表（演示，不真的发请求）。|info"><span class="m-icon" data-m-icon="refresh"></span>重试</button>
            <button type="button" class="m-btn" data-variant="text" data-size="sm" data-demo-toast="诊断信息已复制|演示操作：错误码 E_TIMEOUT · 请求 ID 7f3a。|info">查看诊断</button>
          </div>
        </div>
      </div>`,
  },
};

const SECTIONS = [
  { id: 'actions', num: '01', title: '按钮', desc: '一个区域只配一个 filled 主操作，其余用 tonal / outlined / text 降级；破坏性动作固定用 danger。', demos: ['button', 'iconButton'] },
  { id: 'form', num: '02', title: '表单控件', desc: '输入、开关、滑杆用原生元素，不写 JS；勾选/单选/分段全部走原生 radio·checkbox 语义；可搜索下拉与错误汇总交给状态机与 Kit。', demos: ['field', 'checkbox', 'radio', 'textarea', 'number', 'combobox', 'errorSummary', 'upload', 'switch', 'slider', 'select', 'segmented'] },
  { id: 'overlay', num: '03', title: '浮层', desc: '对话框、菜单、提示、气泡、侧滑面板——焦点陷阱、外部点击、Esc、定位与焦点归还全部由 Zag 状态机负责；你只写标准结构。', demos: ['dialog', 'drawer', 'menu', 'tooltip', 'popover'] },
  { id: 'nav', num: '04', title: '导航', desc: '标签页用 roving tabindex 与方向键导航；分页与步骤条是轻交互（aria-current 表达当前项）；页面级导航也复用同一套 trigger / content 约定。', demos: ['tabs', 'pagination', 'steps'] },
  { id: 'feedback', num: '05', title: '反馈', desc: '持续可见的问题写进 .m-alert；瞬时结果用通知（由全局 toaster 统一排队与播报）；保存状态用 .m-save 四态；批量结果用 .m-batch；进行中的任务用 .m-progress；徽标只表达状态，不承载点击。', demos: ['alert', 'toast', 'save', 'batch', 'badge', 'progress'] },
  { id: 'states', num: '06', title: '状态块', desc: '容器与区块的三态：载（.m-skeleton）/ 空（.m-empty）/ 错（.m-error），外加折叠容器（.m-accordion）。加载失败不得用空态；空态必须有说明、引导与 CTA；错误块必须给原因与下一步。', demos: ['empty', 'skeleton', 'error', 'accordion'] },
];

const ALL_DEMO_IDS = SECTIONS.flatMap(s => s.demos);
export const DEMO_COUNT = ALL_DEMO_IDS.length;

/* ------------------------------------------------------------------ 模板 */

function demoCard(key) {
  const d = DEMOS[key];
  const code = SNIPPETS[key] || '';
  return `
  <article class="m-card demo" data-demo-id="${d.id}" data-skin-name="${esc(d.title)}">
    <header class="demo__head">
      <h3 class="demo__title">${esc(d.title)}</h3>
      <code class="demo__tag">${esc(d.tag)}</code>
      <span class="demo__spacer"></span>
      <span class="m-badge" data-tone="outline">standard</span>
    </header>
    <div class="demo__body">
      <div class="demo__preview">${d.preview}</div>
      <div class="demo__code">
        <div class="demo__code-head">
          <span class="demo__code-label">标准写法</span>
          <button type="button" class="m-btn" data-variant="text" data-size="sm" data-copy-snippet="${key}"><span class="m-icon" data-m-icon="copy"></span>复制</button>
        </div>
        <pre><code>${esc(code)}</code></pre>
      </div>
    </div>
    <ul class="demo__rules">${d.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
  </article>`;
}

function renderSidenav() {
  const items = [
    { id: 'theme', num: '00', label: '主题运行时' },
    ...SECTIONS.map(s => ({ id: s.id, num: s.num, label: s.title })),
    { id: 'lab', num: '07', label: '状态实验室' },
    { id: 'contract', num: '08', label: '给 AI 的约定' },
  ];
  return items.map(it => `<a class="sidenav__link" href="#sec-${it.id}" data-nav="${it.id}"><span>${esc(it.label)}</span><span class="sidenav__num">${it.num}</span></a>`).join('');
}

/* ------------------------------------------------------------------ 状态实验室（07） */

const LAB_STATES = [
  ['content', '内容'], ['empty', '空'], ['loading', '载'], ['error', '错'],
  ['readonly', '只读'], ['validating', '异步校验'], ['partial', '部分成功'], ['boundary', '崩溃边界'],
];

function renderLab() {
  const triggers = LAB_STATES.map(([v, label]) => `<button type="button" class="m-tabs__trigger" data-part="trigger" data-value="${v}">${label}</button>`).join('');
  const panel = (value, body) => `<div class="m-tabs__panel lab__panel" data-part="content" data-value="${value}"><div class="lab__state" data-state-panel="${value}">${body}</div></div>`;
  const skeletonRow = `<div class="skeleton-row"><span class="m-skeleton" data-shape="circle"></span><div class="m-skeleton-group"><span class="m-skeleton" data-shape="line" data-width="medium"></span><span class="m-skeleton" data-shape="line" data-width="short"></span></div></div>`;
  return `
  <header class="sec__head">
    <span class="sec__num">07</span>
    <div>
      <h2>状态实验室</h2>
      <p>同一块界面切 8 种状态：内容 / 空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界（标签页可用 ←/→/Home/End 切换）。每个切页写明「适用 / 不适用 + 理由」；下方是保存四态 playground 与 4 个故障注入开关（只影响本页演示，刷新即复位）。</p>
    </div>
  </header>
  <div class="m-card lab" data-lab data-skin-name="状态实验室">
    <div class="m-tabs lab__tabs" data-m-tabs data-default-value="content" data-lab-tabs>
      <div class="m-tabs__list" data-part="list" aria-label="组件状态">${triggers}</div>
      ${panel('content', `
        <div class="lab__mock">
          <div class="lab__mock-head"><b>工作区成员</b><span class="m-badge" data-tone="outline">4 人</span><span class="lab__spacer"></span><button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-lab-action="reload"><span class="m-icon" data-m-icon="refresh"></span>首次加载（切到「载」）</button></div>
          <div class="lab__row"><span class="lab__avatar">安</span><div class="lab__meta"><b>安琪</b><span>admin · 所有者</span></div><span class="m-badge" data-tone="primary">你</span></div>
          <div class="lab__row"><span class="lab__avatar">北</span><div class="lab__meta"><b>北雪</b><span>editor · 可编辑</span></div><span class="m-badge" data-tone="outline">在线</span></div>
          <div class="lab__row"><span class="lab__avatar">陈</span><div class="lab__meta"><b>陈默</b><span>viewer · 只读</span></div></div>
          <div class="lab__row"><span class="lab__avatar">丁</span><div class="lab__meta"><b>丁一</b><span>editor · 可编辑</span></div><span class="m-badge" data-tone="outline">离线</span></div>
        </div>
        <p class="lab__note"><b>适用</b>：内容容器 / 集合容器（默认有内容态）。<b>不适用</b>：—。点「首次加载」切到「载」看骨架；<b>刷新保旧</b>时应保留旧内容 + <code>aria-busy</code>，不要整块换成骨架。</p>`)}
      ${panel('empty', `
        <div class="m-empty" data-kind="first">
          <span class="m-empty__icon" data-part="icon"></span>
          <h3 class="m-empty__title">还没有成员</h3>
          <p class="m-empty__desc">邀请第一个人加入这个工作区，或从成员列表文件导入。</p>
          <div class="m-empty__actions">
            <button type="button" class="m-btn" data-variant="filled" data-size="sm" data-lab-action="invite"><span class="m-icon" data-m-icon="plus"></span>邀请成员</button>
            <button type="button" class="m-btn" data-variant="text" data-size="sm" data-lab-action="import">导入成员</button>
          </div>
        </div>
        <p class="lab__note"><b>适用</b>：内容容器 / 集合容器。<code>data-kind</code> 四种：first 首次使用 · no-result 筛选无结果（CTA 固定为「清除筛选」）· cleared 清空后 · forbidden 无权限。<b>不适用</b>：命令控件（按钮没有空态）；<b>加载失败不得用空态</b>（改用 .m-error），空态里也不放骨架屏。</p>`)}
      ${panel('loading', `
        <div class="lab__mock" data-loading-slot aria-busy="true">
          <span class="m-sr-only">正在加载成员列表…</span>
          ${skeletonRow}${skeletonRow}${skeletonRow}
        </div>
        <p class="lab__note"><b>适用</b>：内容容器 / 集合的<b>首次加载</b>、异步选项容器。<b>不适用</b>：刷新保旧（保留旧内容 + <code>aria-busy</code>，不要整块换骨架）；表单输入框本身。<code>.m-skeleton</code> 自动 <code>aria-hidden</code>，外层容器负责 <code>aria-busy="true"</code> 与 <code>.m-sr-only</code> 文案。</p>`)}
      ${panel('error', `
        <div class="m-error" data-error-kind="network">
          <span class="m-error__icon" data-part="icon"></span>
          <div class="m-error__body">
            <h3 class="m-error__title">成员列表加载失败</h3>
            <p class="m-error__desc">无法连接本地服务（E_TIMEOUT）。当前筛选与未保存的邀请已保留。</p>
          </div>
          <div class="m-error__actions">
            <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-retry><span class="m-icon" data-m-icon="refresh"></span>重试</button>
            <button type="button" class="m-btn" data-variant="text" data-size="sm" data-lab-action="diag">查看诊断</button>
          </div>
        </div>
        <p class="lab__note"><b>适用</b>：区块 / 页面 / 集合加载失败——必须给「原因 + 下一步」。点「重试」→ 切到「载」→ 约 1 秒后回「内容」。<b>不适用</b>：字段级格式校验（用 <code>.m-field[data-invalid]</code> + helper）；只靠颜色不给文字 / 图标的错误。</p>`)}
      ${panel('readonly', `
        <div class="lab__mock">
          <div class="lab__mock-head"><b>工作区设置</b><span class="m-badge" data-tone="outline">只读</span></div>
          <label class="m-field">
            <span class="m-field__label">工作区名称</span>
            <span class="m-field__box"><input class="m-field__input" type="text" value="Monet Lab" readonly></span>
            <span class="m-field__helper">当前角色是访客，只有管理员可以修改名称。</span>
          </label>
          <div class="m-alert" data-layout="inline" data-tone="info">
            <span class="m-alert__icon" data-part="icon"></span>
            <div class="m-alert__body">
              <p class="m-alert__title">你是访客（只读）</p>
              <p class="m-alert__desc">可以查看设置但不能修改；需要编辑请向管理员申请「编辑者」角色。</p>
            </div>
            <button type="button" class="m-btn" data-variant="text" data-size="sm" data-lab-action="request">申请编辑权限</button>
          </div>
        </div>
        <p class="lab__note"><b>适用</b>：详情 / 设置 / 文档（值可见但不可改，并说明原因）。输入框用原生 <code>readonly</code>（可聚焦、可复制），不是 <code>disabled</code>。<b>不适用</b>：短暂不可用（用 <code>aria-disabled="true"</code> + 原因）；危险动作的确认（用 Dialog / Popover，不是禁用）。</p>`)}
      ${panel('validating', `
        <div class="lab__mock">
          <label class="m-field" data-lab-check-field>
            <span class="m-field__label">工作区标识符</span>
            <span class="m-field__box">
              <input class="m-field__input" type="text" value="monet-lab" data-lab-check-input>
              <span class="lab__spinner" data-lab-spinner aria-hidden="true" hidden></span>
            </span>
            <span class="m-field__helper" data-lab-check-helper>正在检查是否已被占用…</span>
          </label>
          <div class="lab__row-actions">
            <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-lab-action="recheck"><span class="m-icon" data-m-icon="refresh"></span>再检查一次</button>
            <span class="lab__hint" role="status" aria-live="polite" data-lab-check-live></span>
          </div>
        </div>
        <p class="lab__note"><b>适用</b>：输入控件（唯一性 / 远程格式检查）：检查中不阻断继续输入，结果只认最后一次请求。<b>不适用</b>：容器级加载（用 .m-skeleton）；把「检查中」当错误态标红。打开故障「字段异步校验失败」再点「再检查一次」会得到失败态。</p>`)}
      ${panel('partial', `
        <div class="lab__mock">
          <div class="m-alert" data-layout="inline" data-tone="warning">
            <span class="m-alert__icon" data-part="icon"></span>
            <div class="m-alert__body">
              <p class="m-alert__title">导入完成：成功 18 项 · 失败 2 项</p>
              <p class="m-alert__desc">20 个成员里有 2 个没导入成功；已成功的 18 项保持不变，只需处理失败项。</p>
            </div>
          </div>
          <ul class="lab__list">
            <li class="lab__list-row">
              <span class="m-badge" data-tone="error">失败</span>
              <span class="lab__list-main"><b>第 3 行 · anqi@example</b><span>邮箱格式不正确，应为 name@domain.tld。</span></span>
              <button type="button" class="m-btn" data-variant="text" data-size="sm" data-lab-action="fix-row">修正</button>
            </li>
            <li class="lab__list-row">
              <span class="m-badge" data-tone="error">失败</span>
              <span class="lab__list-main"><b>第 7 行 · bo@example.com</b><span>已经是这个工作区的成员，已跳过。</span></span>
              <span class="m-badge" data-tone="outline">无需处理</span>
            </li>
          </ul>
          <div class="lab__row-actions">
            <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-lab-action="retry-failed"><span class="m-icon" data-m-icon="refresh"></span>重试失败项（2）</button>
            <button type="button" class="m-btn" data-variant="text" data-size="sm" data-lab-action="export-failed">导出失败清单</button>
          </div>
        </div>
        <p class="lab__note"><b>适用</b>：批量导入 / 批量删除 / 导出——成功 N · 失败 M，逐项原因，只重试失败项；不承诺「撤销已成功项」，除非确实支持完整撤销或补偿。<b>不适用</b>：单条记录的动作（用 .m-error 或错误 toast + 重试）。</p>`)}
      ${panel('boundary', `
        <div class="lab__mock" data-boundary-slot>
          <div class="lab__mock-head"><b>成员小部件</b><span class="m-badge" data-tone="outline">独立渲染</span><span class="lab__spacer"></span><button type="button" class="m-btn" data-variant="outlined" data-size="sm" data-lab-action="crash"><span class="m-icon" data-m-icon="alert"></span>让这个小部件崩溃</button></div>
          <div class="lab__row"><span class="lab__avatar">安</span><div class="lab__meta"><b>安琪</b><span>admin · 所有者</span></div></div>
          <div class="lab__row"><span class="lab__avatar">北</span><div class="lab__meta"><b>北雪</b><span>editor · 可编辑</span></div></div>
          <p class="lab__hint">这块小部件有自己的渲染边界；它崩了，页面其余部分不受影响。</p>
        </div>
        <p class="lab__note"><b>适用</b>：区块级 / 小部件级渲染失败的隔离（ErrorBoundary 组件层）：小部件崩了，把边界内的内容换成 <code>.m-error</code> 占位（原因 + 重试回调），重试时重建小部件，不把整页打崩。<b>不适用</b>：跨页面 / 全局崩溃（<code>window.onerror</code> / <code>unhandledrejection</code> 归 M4 壳层）。</p>`)}
    </div>
    <div class="lab__grid">
      <section class="lab__block">
        <h3 class="lab__title">保存四态 playground</h3>
        <p class="lab__desc">改输入 → 未保存；点保存 → 保存中… → 已保存于 HH:mm。打开右侧「下一次保存失败」后再保存会失败一次，点「重试」恢复；打开「慢网 1.2s」会让「保存中」多停 0.35 秒。</p>
        <div class="save-demo" data-save-demo>
          <div class="preview-row save-demo__row">
            <label class="m-field save-demo__field">
              <span class="m-field__label">工作区名称</span>
              <span class="m-field__box"><input class="m-field__input" type="text" value="Monet Lab" data-save-input></span>
              <span class="m-field__helper">改动先标「未保存」，点保存后模拟写入。</span>
            </label>
            <span class="m-save" data-m-save data-state="saved" data-saved-at="12:00"></span>
            <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-save-action><span class="m-icon" data-m-icon="check"></span>保存</button>
          </div>
        </div>
      </section>
      <section class="lab__block">
        <h3 class="lab__title">故障注入</h3>
        <p class="lab__desc">四个开关只影响本页演示（保存 / 异步校验 / 慢网 / 静音连发），不改真实行为，刷新即复位。</p>
        <div class="lab__faults" data-fault-panel>
          <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch" data-fault="save-fail"><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>下一次保存失败（触发后自动复位）</span></label>
          <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch" data-fault="field-fail"><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>字段异步校验失败（标识符被占用）</span></label>
          <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch" data-fault="slow"><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>慢网 1.2s（保存 / 加载 / 校验都拖到 1.2 秒）</span></label>
          <label class="m-switch"><input class="m-switch__input" type="checkbox" role="switch" data-fault="mute-flood"><span class="m-switch__track"><span class="m-switch__thumb"></span></span><span>静音期间连发 5 条（关掉开关即解除静音）</span></label>
        </div>
        <p class="lab__desc">打开「静音期间连发 5 条」后不会出现卡片：顶栏「静音通知」显示「已静音 · 未显示 5」，5 条记录进入「通知历史」待销项；关掉开关会汇总「静音结束 · 静音期间有 5 条通知未显示」。</p>
      </section>
    </div>
  </div>`;
}

function renderConsole(theme) {
  const st = theme.state;
  const options = SCHEME_OPTIONS.map(o => `<div class="m-select__option" data-part="item" data-value="${o.value}"><span data-part="item-text">${esc(o.label)}</span><span class="m-icon" data-part="item-indicator" data-m-icon="check"></span></div>`).join('');
  return `
  <header class="sec__head">
    <span class="sec__num">00</span>
    <div>
      <h2>主题运行时</h2>
      <p>种子 + 风格 + 明暗 + 对比度 → 49 个 M3 角色，写进 <code>&lt;html&gt;</code> 的 <code>--md-sys-color-*</code>。下面四个材质参数只改 CSS 变量，组件一行不改。</p>
    </div>
  </header>
  <div class="m-card console" data-skin-name="主题控制台">
    <div class="console__grid">
      <div class="console__group console__seed">
        <span class="console__label">候选种子色<b id="seedCount">0 / 4</b></span>
        <div class="seedrow" id="seedRow" role="group" aria-label="从当前壁纸量化出的候选种子色"></div>
        <div class="console__rowbtn">
          <button type="button" class="m-btn" data-variant="tonal" data-size="sm" id="btnSeedWall"><span class="m-icon" data-m-icon="refresh"></span>从壁纸取色</button>
          <button type="button" class="m-btn" data-variant="outlined" data-size="sm" id="btnWallPick"><span class="m-icon" data-m-icon="image"></span>换壁纸</button>
          <button type="button" class="m-btn" data-variant="text" data-size="sm" id="btnWallReset" hidden><span class="m-icon" data-m-icon="refresh"></span>恢复默认壁纸</button>
          <input type="file" id="wallFile" accept="image/*" hidden>
          <button type="button" class="m-btn" data-variant="text" data-size="sm" id="btnRoles" data-m-dialog-open="dlg-roles"><span class="m-icon" data-m-icon="sliders"></span>角色表</button>
        </div>
      </div>
      <div class="console__group console__style">
        <span class="console__label">配色风格</span>
        <div class="m-select" data-m-select data-placeholder="选择风格" data-id="theme-style" data-default-value="${st.style}">
          <button type="button" class="m-select__trigger" data-part="trigger" aria-label="配色风格">
            <span class="m-select__value" data-part="value-text"></span>
            <span class="m-icon" data-part="indicator" data-m-icon="chevron-down"></span>
          </button>
          <div class="m-select__positioner" data-part="positioner">
            <div class="m-select__content" data-part="content"><div class="m-select__list" data-part="list">${options}</div></div>
          </div>
        </div>
      </div>
      <div class="console__group console__mode">
        <span class="console__label">明暗</span>
        <div class="console__modes">
          <button type="button" class="m-btn" data-variant="outlined" data-size="sm" data-theme-mode="light" aria-pressed="${!st.dark}"><span class="m-icon" data-m-icon="sun"></span>浅色</button>
          <button type="button" class="m-btn" data-variant="outlined" data-size="sm" data-theme-mode="dark" aria-pressed="${!!st.dark}"><span class="m-icon" data-m-icon="moon"></span>深色</button>
        </div>
      </div>
      <div class="console__group console__slider">
        <span class="console__label">底色浓度 alpha<b data-theme-val="alpha">${(+st.alpha).toFixed(2)}</b></span>
        <input class="m-slider__input" type="range" data-m-slider data-theme-param="alpha" min="0.55" max="0.96" step="0.01" value="${st.alpha}" aria-label="底色浓度">
      </div>
      <div class="console__group console__slider">
        <span class="console__label">模糊 blur<b data-theme-val="blur">${(+st.blur).toFixed(0)} px</b></span>
        <input class="m-slider__input" type="range" data-m-slider data-theme-param="blur" min="0" max="40" step="1" value="${st.blur}" aria-label="模糊半径">
      </div>
      <div class="console__group console__slider">
        <span class="console__label">圆角系数 radius<b data-theme-val="radius">${(+st.radius).toFixed(2)}×</b></span>
        <input class="m-slider__input" type="range" data-m-slider data-theme-param="radius" min="0" max="1.6" step="0.05" value="${st.radius}" aria-label="圆角系数">
      </div>
      <div class="console__group console__slider">
        <span class="console__label">对比度 contrast<b data-theme-val="contrast">+0.00</b></span>
        <input class="m-slider__input" type="range" data-m-slider data-theme-param="contrast" min="-1" max="1" step="0.25" value="${st.contrast}" aria-label="对比度">
        <input class="m-slider__input" type="range" data-m-slider data-theme-param="scrim" min="0" max="0.8" step="0.05" value="${st.scrim == null ? "" : st.scrim}" aria-label="壁纸面纱">
      </div>
    </div>
    <div class="console__meta">
      <span id="themeMeta"></span>
      <span class="console__wall" id="wallStatus">壁纸：默认渐变</span>
      <span class="console__spacer"></span>
      <button type="button" class="m-btn" data-variant="text" data-size="sm" id="btnThemeReset"><span class="m-icon" data-m-icon="refresh"></span>重置主题</button>
    </div>
    <div class="console__solve">
      <span class="console__skin" id="skinStatus" aria-live="polite">玻璃求解：等待皮肤驱动…</span>
      <span class="console__spacer"></span>
      <label class="m-switch console__auto" title="关掉后不自动抬升 α：对比度不足的卡面会如实标「未达标」">
        <input class="m-switch__input" type="checkbox" role="switch" id="chkSkinAuto" checked>
        <span class="m-switch__track"><span class="m-switch__thumb"></span></span>
        <span>自动抬升</span>
      </label>
      <button type="button" class="m-btn" data-variant="outlined" data-size="sm" id="btnSkinReport" data-m-dialog-open="dlg-skin"><span class="m-icon" data-m-icon="sliders"></span>求解报告</button>
    </div>
  </div>`;
}

function renderGallery() {
  return SECTIONS.map(s => `
    <section class="sec" id="sec-${s.id}" data-sec>
      <header class="sec__head">
        <span class="sec__num">${s.num}</span>
        <div><h2>${esc(s.title)}</h2><p>${esc(s.desc)}</p></div>
      </header>
      ${s.demos.map(demoCard).join('')}
    </section>`).join('');
}

function renderContract() {
  return `
  <header class="sec__head">
    <span class="sec__num">08</span>
    <div><h2>给 AI 的约定</h2><p>每次新会话先把下面这段贴给 AI（或存进项目的 AGENTS.md）。它把「自由发挥」换成「先查图鉴、只用标准件、自检通过」。</p></div>
  </header>
  <div class="contract">
    <div class="m-card contract__prompt">
      <div class="contract__head">
        <span class="contract__label">AGENTS.md 片段</span>
        <button type="button" class="m-btn" data-variant="outlined" data-size="sm" id="btnCopyContract"><span class="m-icon" data-m-icon="copy"></span>复制约定</button>
      </div>
      <pre><code>${esc(AI_CONTRACT)}</code></pre>
    </div>
    <div class="contract__notes">
      <div class="m-card contract__note">
        <h3>为什么不是文档，而是断言</h3>
        <p>文档会被忽略，断言不会。右上角「契约自检」会真的扫描页面：按钮有没有 type、图标按钮有没有 aria-label、弹层结构缺不缺件、组件样式里有没有偷偷写颜色。失败会列出名字与细节。</p>
      </div>
      <div class="m-card contract__note">
        <h3>缺一个控件时怎么办</h3>
        <p>不许在业务里临时造。先在图鉴里加标准样例与标准写法，补上对应断言，让自检重新全绿，再回去用。这样每多一个控件，标准就更厚一层，而不是多一种写法。</p>
      </div>
      <div class="m-card contract__note">
        <h3>颜色与材质从哪来</h3>
        <p><code>styles/tokens.css</code> 是唯一允许出现颜色字面量的样式文件；运行期由主题运行时按种子重写。组件只读 <code>--md-sys-color-*</code> 与 <code>--m-*</code>，所以换主题、调圆角、调毛玻璃都不需要改组件。</p>
      </div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ 交互 */

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* 继续走兜底 */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

function toastFromAttr(el) {
  const [title, description, tone] = (el.dataset.demoToast || '').split('|');
  MonetKit.toast({ title: title || '提示', description: description || '', tone: tone || 'info' });
}

function fillRoles(theme) {
  const grid = document.querySelector('[data-roles-grid]');
  if (!grid) return;
  const names = Object.keys(theme.roles);
  grid.innerHTML = names.map(n => `
    <div class="role">
      <span class="role__chip" style="--role:var(--md-sys-color-${n})"></span>
      <span class="role__text"><b class="role__name">${esc(n)}</b><span class="role__code">${esc(theme.roles[n])}</span></span>
    </div>`).join('');
  const meta = document.querySelector('[data-roles-meta]');
  if (meta) meta.textContent = `${names.length} 个角色 · 种子 ${theme.state.seed.toUpperCase()} · ${styleLabel(theme.state.style)} · ${theme.state.dark ? '深色' : '浅色'}`;
}

function fillAudit(theme) {
  const res = runAudit({ theme, expectedDemos: ALL_DEMO_IDS.length });
  const list = document.querySelector('[data-audit-list]');
  const summary = document.querySelector('[data-audit-summary]');
  if (summary) {
    summary.dataset.state = res.failed.length ? 'fail' : 'pass';
    summary.innerHTML = `<span class="audit__score">${res.passed} / ${res.total}</span><span class="audit__verdict">${res.failed.length ? '有断言未通过' : '全部通过'}</span><span class="audit__hint">把「标准」变成会失败的断言，而不是靠自觉。</span>`;
  }
  if (list) {
    list.innerHTML = res.items.map(it => `
      <div class="audit__item" data-pass="${it.pass}">
        <span class="audit__mark"><span class="m-icon" data-m-icon="${it.pass ? 'check' : 'x'}"></span></span>
        <span class="audit__body"><b class="audit__name">${esc(it.name)}</b><span class="audit__detail">${esc(it.detail)}</span></span>
      </div>`).join('');
    MonetKit.hydrateIcons(list);
  }
  return res;
}

function syncThemeInputs(theme) {  const st = theme.state;
  document.querySelectorAll('[data-theme-param]').forEach(inp => {
    const key = inp.dataset.themeParam;
    if (document.activeElement === inp) return;
    const v = key === 'scrim' && st.scrim == null ? String(theme.scrim()) : String(st[key]);
    if (inp.value !== v) {
      inp.value = v;
      // 不派发 input：同步回显不是用户输入，派发会把自适应面纱变成受控值（面纱回声 bug）
    }
  });
}

function updateThemeUI(theme) {
  const st = theme.state;
  document.querySelectorAll('.seed[data-seed]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.seed.toUpperCase() === st.seed.toUpperCase()));
  });
  document.querySelectorAll('[data-theme-mode]').forEach(b => {
    b.setAttribute('aria-pressed', String((b.dataset.themeMode === 'dark') === !!st.dark));
  });
  document.querySelectorAll('[data-theme-val]').forEach(el => {
    const k = el.dataset.themeVal;
    el.textContent = k === 'alpha' ? (+st.alpha).toFixed(2)
      : k === 'blur' ? (+st.blur).toFixed(0) + ' px'
        : k === 'radius' ? (+st.radius).toFixed(2) + '×'
          : (st.contrast >= 0 ? '+' : '') + (+st.contrast).toFixed(2);
  });
  const meta = document.getElementById('themeMeta');
  if (meta) {
    meta.innerHTML = `种子 <b>${esc(st.seed.toUpperCase())}</b> · ${esc(styleLabel(st.style))} · ${st.dark ? '深色' : '浅色'} · 对比度 <b>${st.contrast >= 0 ? '+' : ''}${(+st.contrast).toFixed(2)}</b> → <b>${theme.roleCount}</b> 个 <code>var(--md-sys-color-*)</code> 已写入 &lt;html&gt;`;
  }
  fillRoles(theme);
}

/* ------------------------------------------------------------------ 通知历史 */

const OUTCOME_LABEL = { shown: '显示中', closed: '已收起', evicted: '被顶掉', muted: '静音期间', action: '已撤销 / 处理' };
const isPendingEntry = h => !h.done && (h.outcome === 'evicted' || h.outcome === 'muted' || h.tone === 'error');
const fmtClock = ts => {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

function renderHistory(detail) {
  const data = detail || MonetKit.toastHistory();
  const badge = document.querySelector('[data-history-count]');
  if (badge) {
    badge.textContent = String(data.pending);
    badge.hidden = data.pending <= 0;
  }
  const summary = document.querySelector('[data-history-summary]');
  const list = document.querySelector('[data-history-list]');
  if (!summary || !list) return;
  if (!data.entries.length) {
    summary.innerHTML = '';
    list.innerHTML = '<p class="hist__empty">还没有通知记录。触发任意通知后回到这里就能看到，包括被顶掉和静音期间的。</p>';
    return;
  }
  summary.innerHTML = `<span class="hist__pending"><b>${data.pending}</b> 条待销项</span>`
    + `<span class="hist__total">共 ${data.entries.length} 条记录 · 只保存在本次会话</span>`
    + `<span class="hist__hint">被顶掉、静音期间、错误级通知默认待销项；处理完点右侧「销项」。</span>`;
  list.innerHTML = data.entries.map(h => {
    const pending = isPendingEntry(h);
    const badgeTone = h.outcome === 'evicted' ? 'tertiary' : h.outcome === 'muted' ? 'outline' : h.tone === 'error' ? 'error' : 'outline';
    return `
    <div class="hist__item" data-hist-id="${esc(h.id)}" data-done="${h.done}" data-pending="${pending}" data-tone="${esc(h.tone)}">
      <span class="hist__dot" data-tone="${esc(h.tone)}" aria-hidden="true"></span>
      <div class="hist__main">
        <div class="hist__title-row">
          <b class="hist__title">${esc(h.title)}</b>
          <span class="m-badge" data-tone="${badgeTone}">${esc(OUTCOME_LABEL[h.outcome] || h.outcome)}</span>
          ${pending ? '<span class="m-badge" data-tone="primary">待销项</span>' : ''}
          <span class="hist__time">${fmtClock(h.ts)}</span>
        </div>
        ${h.description ? `<p class="hist__desc">${esc(h.description)}</p>` : ''}
      </div>
      <button type="button" class="m-btn hist__toggle" data-variant="${h.done ? 'text' : 'outlined'}" data-size="sm" data-hist-toggle="${esc(h.id)}" aria-pressed="${h.done}">
        <span class="m-icon" data-m-icon="check"></span>${h.done ? '已销项' : '销项'}
      </button>
    </div>`;
  }).join('');
  MonetKit.hydrateIcons(list);
}

/* ------------------------------------------------------------------ 玻璃求解报告 */

function renderSkinReport(detail) {
  const d = detail || (window.__skin ? window.__skin.report() : null);
  const statusEl = document.getElementById('skinStatus');
  if (statusEl) {
    if (!d || !d.visible) {
      statusEl.dataset.state = 'idle';
      statusEl.textContent = '玻璃求解：当前视口内没有需要求解的卡面（滚动页面会重新求解）';
    } else {
      statusEl.dataset.state = d.failed ? 'fail' : 'ok';
      const lift = d.lifted ? `已抬升 ${d.lifted}` : '无抬升';
      const tail = d.failed ? `<b class="is-bad">未达标 ${d.failed}</b>` : `全部 ≥ ${TARGET_CR}:1`;
      statusEl.innerHTML = `玻璃求解：<b>${d.visible}</b> 个可见面 · 最低 <b>${Number(d.minRatio).toFixed(2)}:1</b> · ${lift} · ${tail} · 自动抬升${d.auto ? '开' : '关'}`;
    }
  }
  const summary = document.querySelector('[data-skin-summary]');
  const list = document.querySelector('[data-skin-list]');
  if (!summary || !list) return;
  if (!d || !d.items.length) {
    summary.textContent = '当前视口内没有已求解的玻璃卡面；滚动页面后会重新采样求解。';
    list.innerHTML = '';
    return;
  }
  summary.innerHTML = `<span class="skin__big">${d.visible}</span> 个可见面 · 最低 <b>${Number(d.minRatio).toFixed(2)}:1</b> · 已抬升 <b>${d.lifted}</b> · 未达标 <b class="is-bad">${d.failed}</b> · 自动抬升 <b>${d.auto ? '开' : '关'}</b> · 目标 ${TARGET_CR}:1`;
  const LABEL = { ok: '已达标', lifted: '已抬升', bare: '裸文字', fail: '未达标' };
  list.innerHTML = d.items.map(it => {
    const badge = it.status === 'fail' ? 'error' : it.status === 'lifted' ? 'tertiary' : it.status === 'ok' ? 'primary' : 'outline';
    const alpha = it.lifted ? `${it.alphaReq.toFixed(2)} → ${it.alpha.toFixed(2)}` : it.alphaReq.toFixed(2);
    return `
    <div class="skin__item" data-status="${it.status}">
      <div class="skin__item-head">
        <b class="skin__name">${esc(it.name)}</b>
        <span class="m-badge" data-tone="${badge}">${LABEL[it.status] || it.status}</span>
        ${it.primaryFallback ? '<span class="m-badge" data-tone="outline">主色回退正文色</span>' : ''}
        <span class="skin__ratio">对比度 ${it.ratio.toFixed(2)}:1</span>
      </div>
      <div class="skin__nums">
        <span>hover 后 ${it.hoverRatio.toFixed(2)}:1</span>
        <span>α ${alpha}</span>
        <span>tone ${it.tone}</span>
        <span>B ${esc(it.B)}</span>
        <span>次级 ${it.secRatio.toFixed(2)}:1</span>
        <span>主色 ${it.primaryRatio.toFixed(2)}:1</span>
      </div>
      <div class="skin__chips">
        <span class="skin__chip" style="--c:${it.C}">合成 C</span>
        <span class="skin__chip" style="--c:${it.fgHex}">正文 F</span>
        <span class="skin__chip" style="--c:${it.secHex}">次级</span>
        <span class="skin__chip" style="--c:${it.primaryHex}">主色</span>
      </div>
    </div>`;
  }).join('');
}

export function mountGallery(theme, wallpaperCanvas) {
  document.getElementById('sidenav').innerHTML = renderSidenav();
  document.getElementById('consoleHost').innerHTML = renderConsole(theme);
  document.getElementById('gallery').innerHTML = renderGallery();
  const labHost = document.getElementById('sec-lab');
  if (labHost) labHost.innerHTML = renderLab();
  document.getElementById('contractHost').innerHTML = renderContract();

  MonetKit.start(document);

  /* --- 候选种子色：从当前壁纸量化出 4 个（推荐项在 [0]，整图色调优先；壁纸换则重算） --- */
  let seeds = [];
  const refreshSeedRow = () => {
    const host = document.getElementById('seedRow');
    const cnt = document.getElementById('seedCount');
    if (cnt) cnt.textContent = seeds.length + ' / 4';
    if (!host) return;
    host.innerHTML = seeds.map((s, i) => `<button type="button" class="seed" data-seed="${s.hex}" data-seed-index="${i}" aria-label="候选种子色 ${i + 1} · ${esc(s.label)} ${s.hex}" title="${esc(s.label)} · ${s.hex}${i === 0 ? '（推荐）' : ''}" aria-pressed="${s.hex.toUpperCase() === theme.state.seed.toUpperCase()}" style="--seed:${s.hex}"></button>`).join('');
  };
  const loadCandidates = () => {
    seeds = extractCandidates(wallpaperCanvas, 4);
    refreshSeedRow();
    return seeds;
  };
  seeds = loadCandidates();
  if (seeds.length && !seeds.some(s => s.hex.toUpperCase() === theme.state.seed.toUpperCase())) theme.set({ seed: seeds[0].hex });

  /* --- 暂屏蔽通知（顶栏「静音通知」；kit 只发 m-toast-mute 事件，按钮状态由这里同步） --- */
  const syncMuteUI = detail => {
    const btn = document.getElementById('btnToastMute');
    if (!btn) return;
    const muted = detail ? detail.muted : MonetKit.toastsMuted();
    const suppressed = detail ? (detail.suppressed || 0) : +(btn.dataset.suppressed || 0);
    btn.setAttribute('aria-pressed', String(!!muted));
    btn.dataset.suppressed = String(muted ? suppressed : 0);
    const label = btn.querySelector('[data-mute-label]');
    if (label) label.textContent = muted ? (suppressed > 0 ? `已静音 · 未显示 ${suppressed}` : '已静音') : '静音通知';
    const iconEl = btn.querySelector('.m-icon');
    if (iconEl) iconEl.dataset.mIcon = muted ? 'bell-off' : 'bell';
    btn.title = muted ? '通知已暂时屏蔽 60 秒，点按立即恢复' : '暂时屏蔽通知 60 秒（单条通知仍可悬停/聚焦暂停）';
    MonetKit.hydrateIcons(btn);
  };
  syncMuteUI();
  document.addEventListener('m-toast-mute', ev => syncMuteUI(ev.detail));
  document.getElementById('btnToastMute')?.addEventListener('click', () => {
    if (MonetKit.toastsMuted()) MonetKit.unmuteToasts();
    else MonetKit.muteToasts(60000);
    syncMuteUI();
  });

  /* --- 通知历史（顶栏计数、历史面板、销项 / 全部销项 / 清空已销项） --- */
  renderHistory();
  document.addEventListener('m-toast-history', ev => renderHistory(ev.detail));
  document.getElementById('histAllDone')?.addEventListener('click', () => { MonetKit.resolveAllToasts(); });
  document.getElementById('histClear')?.addEventListener('click', () => { MonetKit.clearResolvedToasts(); });
  document.addEventListener('click', ev => {
    const toggle = ev.target.closest('[data-hist-toggle]');
    if (!toggle) return;
    const done = toggle.getAttribute('aria-pressed') === 'true';
    MonetKit.setToastDone(toggle.dataset.histToggle, !done);
  });

  /* --- 玻璃求解报告：皮肤驱动每次求解后派发 m-skin-report --- */
  renderSkinReport();
  document.addEventListener('m-skin-report', ev => renderSkinReport(ev.detail));
  document.getElementById('chkSkinAuto')?.addEventListener('change', ev => {
    if (window.__skin) window.__skin.setAuto(ev.target.checked);
  });

  /* --- 壁纸：换图 / 恢复默认（图片只在本次会话内存里；拖进页面也可以） --- */
  const setWallUI = name => {
    const st = document.getElementById('wallStatus');
    if (st) st.textContent = '壁纸：' + (name || '默认渐变') + (name ? '（本次会话）' : '');
    const reset = document.getElementById('btnWallReset');
    if (reset) reset.hidden = !name;
    const pick = document.getElementById('btnWallPick');
    if (pick) pick.title = name ? `当前壁纸：${name}；点按更换（也可把图片拖进页面）` : '导入本地图片作为壁纸（也可直接把图片拖进页面）';
  };
  setWallUI('');

  const applyWallpaperFile = async file => {
    if (!file || !/^image\//.test(file.type || '')) {
      MonetKit.toast({ title: '不是图片文件', description: '请选择 png / jpg / webp / gif 等图片，或直接把它拖进页面。', tone: 'error' });
      return;
    }
    if (file.size > 24 * 1024 * 1024) {
      MonetKit.toast({ title: '图片太大', description: '请选 24 MB 以内的图片（只在内存里解码）。', tone: 'error' });
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch (e) {
      URL.revokeObjectURL(url);
      MonetKit.toast({ title: '图片解码失败', description: '文件可能已损坏或格式不受支持。', tone: 'error' });
      return;
    }
    const title = (file.name || '自定义壁纸').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 20) || '自定义壁纸';
    drawWallpaperImage(wallpaperCanvas, img, title);
    URL.revokeObjectURL(url);
    const lum = wallpaperLum(wallpaperCanvas);
    const fresh = loadCandidates();
    const seed = fresh[0].hex;
    theme.setWall(lum);
    theme.set({ seed });
    const rep = window.__skin ? window.__skin.solve() : null;
    setWallUI(title);
    MonetKit.toast({
      title: '壁纸已更换',
      description: `「${title}」· 候选种子色已更新为 ${fresh.length} 个（推荐 ${seed.toUpperCase()}）· ${rep ? rep.visible : 0} 个可见玻璃面重新求解 · 面纱 ${Math.round(theme.scrim() * 100)}%`,
      tone: 'success',
    });
  };

  const wallFileEl = document.getElementById('wallFile');
  wallFileEl?.addEventListener('change', async () => {
    const f = wallFileEl.files && wallFileEl.files[0];
    if (f) await applyWallpaperFile(f);
    wallFileEl.value = '';
  });
  const carriesFiles = ev => !!(ev.dataTransfer && Array.from(ev.dataTransfer.types || []).includes('Files'));
  window.addEventListener('dragover', ev => { if (carriesFiles(ev)) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; } });
  window.addEventListener('drop', ev => { if (!carriesFiles(ev)) return; ev.preventDefault(); const f = ev.dataTransfer.files && ev.dataTransfer.files[0]; if (f) applyWallpaperFile(f); });

  /* --- 主题控制台 --- */
  document.getElementById('consoleHost').addEventListener('click', ev => {
    const seedBtn = ev.target.closest('.seed[data-seed]');
    if (seedBtn) {
      theme.set({ seed: seedBtn.dataset.seed });
      return;
    }
    const modeBtn = ev.target.closest('[data-theme-mode]');
    if (modeBtn) {
      theme.set({ dark: modeBtn.dataset.themeMode === 'dark' });
      return;
    }
    if (ev.target.closest('#btnWallPick')) {
      wallFileEl?.click();
      return;
    }
    if (ev.target.closest('#btnWallReset')) {
      resetWallpaper(wallpaperCanvas);
      const lum = wallpaperLum(wallpaperCanvas);
      const fresh = loadCandidates();
      theme.setWall(lum);
      theme.set({ seed: fresh[0].hex });
      if (window.__skin) window.__skin.solve();
      setWallUI('');
      MonetKit.toast({ title: '已恢复默认壁纸', description: `候选种子色已重新取为 ${fresh.length} 个（推荐 ${fresh[0].hex}），求解器已按默认壁纸重算。`, tone: 'info' });
      return;
    }
    if (ev.target.closest('#btnSeedWall')) {
      const fresh = loadCandidates();
      const seed = fresh[0].hex;
      theme.set({ seed });
      const wpName = wallpaperCanvas.dataset.wallName || '默认渐变';
      MonetKit.toast({ title: '已从壁纸取色', description: `壁纸「${wpName}」→ 候选种子色 ${fresh.length} 个已更新，当前 ${seed.toUpperCase()}；49 个角色与可见玻璃面已重算。`, tone: 'info' });
      return;
    }
    if (ev.target.closest('#btnRoles')) {
      fillRoles(theme);
      return;
    }
    if (ev.target.closest('#btnThemeReset')) {
      theme.set({ ...DEFAULT_THEME, seed: seeds[0]?.hex || DEFAULT_THEME.seed });
      const sel = document.querySelector('.m-select[data-id="theme-style"]');
      if (sel?.__kit?.setValue) sel.__kit.setValue(DEFAULT_THEME.style);
      syncThemeInputs(theme);
      MonetKit.toast({ title: '主题已重置', description: '种子、风格、明暗与材质参数回到默认值。', tone: 'info' });
    }
  });
  document.getElementById('consoleHost').addEventListener('input', ev => {
    const inp = ev.target.closest('[data-theme-param]');
    if (!inp) return;
    const key = inp.dataset.themeParam;
    theme.set({ [key]: +inp.value });
  });
  document.getElementById('consoleHost').addEventListener('m-change', ev => {
    const sel = ev.target.closest('.m-select[data-id="theme-style"]');
    if (!sel) return;
    const value = ev.detail?.value?.[0];
    if (value) theme.set({ style: value });
  });

  /* --- 通用：复制、演示 toast、标签页/菜单/选择器反馈 --- */
  document.addEventListener('click', ev => {
    const copyBtn = ev.target.closest('[data-copy-snippet]');
    if (copyBtn) {
      const key = copyBtn.dataset.copySnippet;
      copyText(SNIPPETS[key] || '').then(ok => {
        MonetKit.toast(ok
          ? { title: '已复制标准写法', description: `SNIPPETS.${key}`, tone: 'success' }
          : { title: '复制失败', description: '请手动选中代码块复制。', tone: 'warning' });
      });
      return;
    }
    if (ev.target.closest('#btnCopyContract, #btnCopyContractTop')) {
      copyText(AI_CONTRACT).then(ok => {
        MonetKit.toast(ok
          ? { title: '已复制 AI 约定', description: '贴进新会话，或保存为 AGENTS.md。', tone: 'success' }
          : { title: '复制失败', description: '请手动选中约定文本复制。', tone: 'warning' });
      });
      return;
    }
    const undoBtn = ev.target.closest('[data-demo-undo]');
    if (undoBtn) {
      MonetKit.toast({
        title: '已删除 1 个工作区',
        description: '演示撤销：点右侧「撤销」恢复。',
        tone: 'info',
        action: {
          label: '撤销',
          onClick: () => MonetKit.toast({ title: '已撤销', description: '工作区已恢复到列表。', tone: 'success' }),
        },
      });
      return;
    }
    const demoToast = ev.target.closest('[data-demo-toast]');
    if (demoToast) toastFromAttr(demoToast);
  });

  document.addEventListener('m-select', ev => {
    const menu = ev.target.closest('[data-m-menu]');
    if (menu) {
      const value = ev.detail?.value;
      const item = menu.querySelector(`[data-part="item"][data-value="${value}"]`);
      const label = item?.dataset.mCommand || item?.textContent?.trim() || value;
      MonetKit.toast({ title: `已选择：${label}`, description: `菜单项 data-value="${value}"，选择事件 m-select 已冒泡。`, tone: 'info' });
      return;
    }
  });

  document.addEventListener('m-change', ev => {
    const sel = ev.target.closest('.m-select[data-demo="freq"]');
    if (sel) {
      const value = ev.detail?.value?.[0] || '';
      const text = sel.querySelector(`[data-part="item"][data-value="${value}"] [data-part="item-text"]`)?.textContent || value;
      MonetKit.toast({ title: '选择已更新', description: `通知频率：${text}`, tone: 'info' });
    }
  });

  const dlgDemo = document.getElementById('dlg-demo');
  dlgDemo?.addEventListener('m-confirm', () => {
    MonetKit.toast({ title: '已删除「旧工作区」', description: '演示操作，没有删除任何文件。', tone: 'success' });
  });

  /* --- M3 缺件演示：错误重试 toast、aria-disabled 说明、错误块重试、轻确认、保存四态 --- */
  document.addEventListener('click', ev => {
    const retryToast = ev.target.closest('[data-demo-toast-retry]');
    if (retryToast) {
      MonetKit.toast({
        title: '保存失败',
        description: '网络中断，内容仍在本机。',
        tone: 'error',
        action: {
          label: '重试',
          onClick: () => {
            MonetKit.toast({ title: '正在重试…', description: '重新提交到本地服务。', tone: 'info', duration: 1200 });
            setTimeout(() => MonetKit.toast({ title: '重试成功', description: '内容已保存。', tone: 'success' }), 450);
          },
        },
      });
      return;
    }
    const disabledBtn = ev.target.closest('[aria-disabled="true"][data-demo-disabled-toast]');
    if (disabledBtn) {
      const [title, description, tone] = disabledBtn.dataset.demoDisabledToast.split('|');
      MonetKit.toast({ title: title || '暂时不可用', description: description || '', tone: tone || 'warning' });
    }
  });

  document.addEventListener('m-retry', ev => {
    const block = ev.target.closest('.m-error');
    if (!block) return;
    if (block.closest('[data-boundary-slot]')) { restoreBoundary(); return; }
    if (block.closest('[data-lab]')) { labReload(); return; }
    const btn = block.querySelector('[data-m-retry]');
    const [title, description, tone] = (btn?.dataset.demoRetry || '').split('|');
    if (title) MonetKit.toast({ title, description: description || '', tone: tone || 'info' });
  });

  document.addEventListener('m-confirm', ev => {
    const pop = ev.target.closest('[data-m-popover]');
    if (pop) MonetKit.toast({ title: '草稿已清空', description: '演示操作：气泡关闭并冒泡了 m-confirm，没有删除任何内容。', tone: 'success' });
  });

  const beginSave = demo => {
    const saveEl = demo.querySelector('[data-m-save]');
    const actionBtn = demo.querySelector('[data-save-action]');
    const failChk = demo.querySelector('[data-save-fail]');
    if (!saveEl) return;
    const ownFail = !!(failChk && failChk.checked);
    if (ownFail) failChk.checked = false;
    const willFail = ownFail || consumeFault('save-fail');
    const { rev } = MonetKit.setSaveState(saveEl, 'saving');
    if (actionBtn) actionBtn.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      if (actionBtn) actionBtn.removeAttribute('aria-busy');
      if (!saveEl.isConnected) return;
      if (willFail) MonetKit.setSaveState(saveEl, 'error', { rev });
      else MonetKit.setSaveState(saveEl, 'saved', { rev });
    }, faultDelay(850));
  };

  document.addEventListener('input', ev => {
    const input = ev.target.closest('[data-save-demo] [data-save-input]');
    if (!input) return;
    const saveEl = input.closest('[data-save-demo]').querySelector('[data-m-save]');
    if (saveEl && saveEl.dataset.state !== 'dirty') MonetKit.setSaveState(saveEl, 'dirty');
  });
  document.addEventListener('click', ev => {
    if (ev.target.closest('[data-save-action]')) {
      const demo = ev.target.closest('[data-save-demo]');
      if (demo) beginSave(demo);
    }
  });
  document.addEventListener('m-save-retry', ev => {
    const demo = ev.target.closest('[data-save-demo]');
    if (demo) beginSave(demo);
  });

  /* --- M3 第二批：状态实验室 + 故障注入（只影响本页演示） --- */
  const lab = document.querySelector('[data-lab]');
  const labTabs = lab?.querySelector('[data-lab-tabs]');
  const faults = { 'save-fail': false, 'field-fail': false, slow: false, 'mute-flood': false };
  const faultEl = key => lab?.querySelector(`[data-fault="${key}"]`);
  const faultDelay = base => (faults.slow ? 1200 : base);
  const consumeFault = key => {
    if (!faults[key]) return false;
    faults[key] = false;
    const el = faultEl(key);
    if (el) el.checked = false;
    return true;
  };
  const setLab = value => { if (labTabs?.__kit) labTabs.__kit.setValue(value); };

  let labTimer = null;
  const labReload = () => {
    if (!lab) return;
    if (labTimer) clearTimeout(labTimer);
    setLab('loading');
    labTimer = setTimeout(() => {
      labTimer = null;
      setLab('content');
      MonetKit.toast({ title: '重新加载完成', description: '成员列表已恢复（演示，没有发请求）。', tone: 'success', duration: 2200 });
    }, faultDelay(900));
  };

  let checkSeq = 0;
  const runAsyncCheck = () => {
    if (!lab) return;
    const field = lab.querySelector('[data-lab-check-field]');
    const input = lab.querySelector('[data-lab-check-input]');
    const helper = lab.querySelector('[data-lab-check-helper]');
    const spinner = lab.querySelector('[data-lab-spinner]');
    const live = lab.querySelector('[data-lab-check-live]');
    if (!field || !input || !helper) return;
    const seq = ++checkSeq;
    field.removeAttribute('data-invalid');
    if (spinner) spinner.hidden = false;
    helper.textContent = '正在检查是否已被占用…';
    if (live) live.textContent = '正在检查…';
    setTimeout(() => {
      if (seq !== checkSeq || !field.isConnected) return;
      if (spinner) spinner.hidden = true;
      const value = input.value.trim() || '未命名';
      if (faults['field-fail']) {
        field.setAttribute('data-invalid', '');
        helper.textContent = '「' + value + '」已被占用，换一个试试。';
        if (live) live.textContent = '检查完成：已被占用';
      } else {
        helper.textContent = '「' + value + '」可用。';
        if (live) live.textContent = '检查完成：可用';
      }
    }, faultDelay(900));
  };

  const boundarySlot = lab?.querySelector('[data-boundary-slot]');
  const boundaryHtml = boundarySlot ? boundarySlot.innerHTML : '';
  const crashBoundary = () => {
    if (!boundarySlot) return;
    boundarySlot.innerHTML = `
      <div class="lab__mock-head"><b>成员小部件</b><span class="m-badge" data-tone="error">已隔离</span></div>
      <div class="m-error" data-error-kind="boundary">
        <span class="m-error__icon" data-part="icon"></span>
        <div class="m-error__body">
          <h3 class="m-error__title">这个小部件崩溃了</h3>
          <p class="m-error__desc">渲染成员列表时出错（演示：E_RENDER）。其余区域不受影响，可重试重建。</p>
        </div>
        <div class="m-error__actions">
          <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-retry><span class="m-icon" data-m-icon="refresh"></span>重试</button>
        </div>
      </div>`;
    MonetKit.start(boundarySlot);
  };
  const restoreBoundary = () => {
    if (!boundarySlot) return;
    boundarySlot.innerHTML = boundaryHtml;
    MonetKit.start(boundarySlot);
    MonetKit.toast({ title: '小部件已恢复', description: '边界内重新渲染成功。', tone: 'success', duration: 2400 });
  };

  labTabs?.addEventListener('m-change', ev => {
    if (ev.detail?.value === 'validating') runAsyncCheck();
  });

  const floodMuted = () => {
    MonetKit.muteToasts(60000);
    for (let i = 1; i <= 5; i++) {
      MonetKit.toast({ title: '静音期间的第 ' + i + ' 条通知', description: '不弹卡片；解除静音时汇总条数，并记入通知历史。', tone: 'info' });
    }
  };
  document.addEventListener('change', ev => {
    const input = ev.target.closest('[data-fault]');
    if (!input) return;
    const key = input.dataset.fault;
    faults[key] = input.checked;
    if (key === 'mute-flood') {
      if (input.checked) floodMuted();
      else if (MonetKit.toastsMuted()) MonetKit.unmuteToasts();
    }
  });
  document.addEventListener('m-toast-mute', ev => {
    const chk = faultEl('mute-flood');
    if (chk && chk.checked && ev.detail && ev.detail.muted === false) {
      chk.checked = false;
      faults['mute-flood'] = false;
    }
  });
  document.addEventListener('click', ev => {
    const act = ev.target.closest('[data-lab-action]');
    if (!act) return;
    const kind = act.dataset.labAction;
    if (kind === 'reload') { labReload(); return; }
    if (kind === 'recheck') { runAsyncCheck(); return; }
    if (kind === 'crash') { crashBoundary(); return; }
    if (kind === 'invite') { MonetKit.toast({ title: '邀请成员', description: '演示：真实场景打开邀请弹窗或复制邀请链接。', tone: 'info' }); return; }
    if (kind === 'import') { MonetKit.toast({ title: '导入成员', description: '演示：真实场景打开导入向导弹窗。', tone: 'info' }); return; }
    if (kind === 'diag') { MonetKit.toast({ title: '诊断信息已复制', description: '演示：错误码 E_TIMEOUT · 请求 ID 7f3a。', tone: 'info' }); return; }
    if (kind === 'request') { MonetKit.toast({ title: '已申请编辑权限', description: '演示：管理员会收到申请。', tone: 'info' }); return; }
    if (kind === 'fix-row') { MonetKit.toast({ title: '修正第 3 行', description: '演示：真实场景定位到导入预览表格并高亮该行。', tone: 'info' }); return; }
    if (kind === 'export-failed') { MonetKit.toast({ title: '已导出失败清单', description: '演示：failed-2.csv 生成在本地（没有真的写文件）。', tone: 'success' }); return; }
    if (kind === 'retry-failed') {
      MonetKit.toast({ title: '正在重试 2 个失败项…', description: '只重试失败项，已成功的 18 项不动。', tone: 'info', duration: 1400 });
      setTimeout(() => MonetKit.toast({ title: '重试完成：成功 1 · 仍失败 1', description: '第 7 行已是成员，无需处理；第 3 行请先修正邮箱。', tone: 'warning', duration: 3600 }), 700);
    }
  });

  /* --- 契约自检 --- */
  document.getElementById('btnAudit')?.addEventListener('click', () => {
    fillAudit(theme);
  });

  theme.on(updateThemeUI);
  updateThemeUI(theme);

  return {
    audit: () => fillAudit(theme),
    fillRoles: () => fillRoles(theme),
    candidates: () => seeds.map(s => ({ ...s })),
    refreshSeeds: () => loadCandidates(),
  };
}
