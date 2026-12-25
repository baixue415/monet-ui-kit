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
    rules: ['五种变体，禁止新增', '图标统一走 data-m-icon', '加载中写 aria-busy="true"', '开关类按钮用 aria-pressed'],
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
  field: {
    id: 'field',
    title: '输入框',
    tag: '.m-field',
    rules: ['label 包住整块（原生关联）', '错误态 = data-invalid + helper 文案', '禁用交给原生 disabled'],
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
    ],
    preview: `
      <div class="preview-row">
        <button type="button" class="m-btn" data-variant="tonal" data-demo-toast="已复制到剪贴板|标准写法已写入剪贴板。|success">成功通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast="正在同步主题包|3 个角色已更新。|info">信息通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast="对比度偏低|背景太亮，建议提高不透明度。|warning">警告通知</button>
        <button type="button" class="m-btn" data-variant="outlined" data-demo-toast="导入失败|文件不是有效的 .pack。|error">错误通知</button>
        <button type="button" class="m-btn" data-variant="text" data-demo-undo><span class="m-icon" data-m-icon="refresh"></span>可撤销通知</button>
      </div>
      <span class="preview-note">连点会合并同文案；满 3 张后新通知顶掉最早一张、不排队。被顶掉或静音期间的记录进顶栏「通知历史」，处理完可点「销项」。</span>`,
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
};

const SECTIONS = [
  { id: 'actions', num: '01', title: '按钮', desc: '一个区域只配一个 filled 主操作，其余用 tonal / outlined / text 降级；破坏性动作固定用 danger。', demos: ['button', 'iconButton'] },
  { id: 'form', num: '02', title: '表单控件', desc: '输入、开关、滑杆用原生元素，不写 JS；只有选择器这种需要焦点与键盘管理的才交给状态机。', demos: ['field', 'switch', 'slider', 'select'] },
  { id: 'overlay', num: '03', title: '浮层', desc: '焦点陷阱、外部点击、Esc、定位与焦点归还全部由 Zag 状态机负责；你只写标准结构。', demos: ['dialog', 'menu', 'tooltip'] },
  { id: 'nav', num: '04', title: '导航', desc: '标签页用 roving tabindex 与方向键导航；页面级导航也复用同一套 trigger / content 约定。', demos: ['tabs'] },
  { id: 'feedback', num: '05', title: '反馈', desc: '通知由全局 toaster 统一排队与播报；徽标只表达状态，不承载点击。', demos: ['toast', 'badge'] },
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
    { id: 'contract', num: '06', label: '给 AI 的约定' },
  ];
  return items.map(it => `<a class="sidenav__link" href="#sec-${it.id}" data-nav="${it.id}"><span>${esc(it.label)}</span><span class="sidenav__num">${it.num}</span></a>`).join('');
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
    <span class="sec__num">06</span>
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
    const v = String(st[key]);
    if (inp.value !== v) {
      inp.value = v;
      inp.dispatchEvent(new Event('input', { bubbles: false }));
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
