/* 标准写法（唯一真源）：图鉴右侧代码块、复制按钮、给 AI 的约定都引用这里。 */

export const SNIPPETS = {
  button: `<button type="button" class="m-btn" data-variant="filled">保存更改</button>
<button type="button" class="m-btn" data-variant="tonal">预览</button>
<button type="button" class="m-btn" data-variant="outlined">
  <span class="m-icon" data-m-icon="plus"></span>新建
</button>
<button type="button" class="m-btn" data-variant="text">稍后再说</button>
<button type="button" class="m-btn" data-variant="danger" disabled>删除</button>`,
  iconButton: `<button type="button" class="m-icon-btn" aria-label="复制标准写法">
  <span class="m-icon" data-m-icon="copy"></span>
</button>
<button type="button" class="m-icon-btn" data-variant="outlined" aria-label="删除">
  <span class="m-icon" data-m-icon="trash"></span>
</button>`,
  field: `<label class="m-field">
  <span class="m-field__label">工作区名称</span>
  <span class="m-field__box">
    <input class="m-field__input" type="text" value="Monet Lab" placeholder="给它起个名字">
  </span>
  <span class="m-field__helper">用于本地目录名，之后可以再改。</span>
</label>

<label class="m-field" data-invalid>
  <span class="m-field__label">端口</span>
  <span class="m-field__box">
    <input class="m-field__input" type="text" value="70000" inputmode="numeric">
  </span>
  <span class="m-field__helper">端口必须在 1–65535 之间。</span>
</label>`,
  switch: `<label class="m-switch">
  <input class="m-switch__input" type="checkbox" role="switch" checked>
  <span class="m-switch__track"><span class="m-switch__thumb"></span></span>
  <span>启动时恢复上次会话</span>
</label>`,
  slider: `<label class="m-slider">
  <span class="m-slider__head">
    <span>不透明度</span>
    <output class="m-slider__value" data-m-slider-output></output>
  </span>
  <input class="m-slider__input" type="range" data-m-slider
         min="0" max="1" step="0.05" value="0.72" data-decimals="2">
</label>`,
  select: `<div class="m-select" data-m-select data-placeholder="请选择频率">
  <span class="m-select__label" data-part="label">通知频率</span>
  <button type="button" class="m-select__trigger" data-part="trigger">
    <span class="m-select__value" data-part="value-text"></span>
    <span class="m-icon" data-part="indicator" data-m-icon="chevron-down"></span>
  </button>
  <div class="m-select__positioner" data-part="positioner">
    <div class="m-select__content" data-part="content">
      <div class="m-select__list" data-part="list">
        <div class="m-select__option" data-part="item" data-value="realtime">
          <span data-part="item-text">实时同步</span>
          <span class="m-icon" data-part="item-indicator" data-m-icon="check"></span>
        </div>
        <div class="m-select__option" data-part="item" data-value="hourly">
          <span data-part="item-text">每小时</span>
          <span class="m-icon" data-part="item-indicator" data-m-icon="check"></span>
        </div>
        <div class="m-select__option" data-part="item" data-value="off">
          <span data-part="item-text">关闭</span>
          <span class="m-icon" data-part="item-indicator" data-m-icon="check"></span>
        </div>
      </div>
    </div>
  </div>
</div>`,
  dialog: `<button type="button" class="m-btn" data-variant="tonal" data-m-dialog-open="dlg-demo">打开对话框</button>

<div class="m-dialog" id="dlg-demo" data-m-dialog>
  <div class="m-dialog__backdrop" data-part="backdrop"></div>
  <div class="m-dialog__positioner" data-part="positioner">
    <div class="m-dialog__content" data-part="content">
      <header class="m-dialog__header">
        <div class="m-dialog__heading">
          <h2 class="m-dialog__title" data-part="title">删除这个工作区？</h2>
          <p class="m-dialog__desc" data-part="description">本地文件与主题包会一起移除，且不可恢复。</p>
        </div>
        <button type="button" class="m-icon-btn" data-part="close-trigger" aria-label="关闭">
          <span class="m-icon" data-m-icon="x"></span>
        </button>
      </header>
      <div class="m-dialog__body">…正文…</div>
      <footer class="m-dialog__footer">
        <button type="button" class="m-btn" data-variant="text" data-m-dialog-close>取消</button>
        <button type="button" class="m-btn" data-variant="danger" data-m-dialog-confirm>删除</button>
      </footer>
    </div>
  </div>
</div>`,
  menu: `<div class="m-menu" data-m-menu>
  <button type="button" class="m-btn" data-variant="outlined" data-part="trigger">
    更多操作<span class="m-icon" data-m-icon="chevron-down"></span>
  </button>
  <div class="m-menu__positioner" data-part="positioner">
    <div class="m-menu__content" data-part="content">
      <div class="m-menu__label">工作区</div>
      <div class="m-menu__item" data-part="item" data-value="rename">
        <span class="m-icon" data-m-icon="sliders"></span>重命名
      </div>
      <div class="m-menu__item" data-part="item" data-value="duplicate">
        <span class="m-icon" data-m-icon="copy"></span>复制链接
      </div>
      <div class="m-menu__separator" data-part="separator"></div>
      <div class="m-menu__item" data-part="item" data-value="delete" data-tone="danger">
        <span class="m-icon" data-m-icon="trash"></span>删除
      </div>
    </div>
  </div>
</div>`,
  tooltip: `<div class="m-tooltip" data-m-tooltip data-placement="top">
  <button type="button" class="m-icon-btn" data-part="trigger" aria-label="复制标准写法">
    <span class="m-icon" data-m-icon="copy"></span>
  </button>
  <div class="m-tooltip__positioner" data-part="positioner">
    <div class="m-tooltip__content" data-part="content">复制当前组件的标准写法</div>
  </div>
</div>`,
  tabs: `<div class="m-tabs" data-m-tabs data-default-value="overview">
  <div class="m-tabs__list" data-part="list" aria-label="工作区视图">
    <button type="button" class="m-tabs__trigger" data-part="trigger" data-value="overview">概览</button>
    <button type="button" class="m-tabs__trigger" data-part="trigger" data-value="tokens">令牌</button>
    <button type="button" class="m-tabs__trigger" data-part="trigger" data-value="activity">动态</button>
  </div>
  <div class="m-tabs__panel" data-part="content" data-value="overview">…概览…</div>
  <div class="m-tabs__panel" data-part="content" data-value="tokens">…令牌…</div>
  <div class="m-tabs__panel" data-part="content" data-value="activity">…动态…</div>
</div>`,
  toast: `// 任何按钮的点击回调里调用（MonetKit 已全局注入）：
MonetKit.toast({
  title: '已删除「旧工作区」',
  description: '本地文件已移除，可在 6 秒内撤销。',
  tone: 'success', // info | success | warning | error
  duration: 4200,  // 可省：默认 2.6–5.2 秒，上限 12 秒
  action: { label: '撤销', onClick: () => undoDelete() },
});

// 溢出策略（AntD 式）：最多同时 3 张，第 4 张顶掉最早一张、不排队；
// 被顶掉 / 静音期间的通知会进「通知历史」，可在顶栏「通知历史」里回看并销项。
// 暂时屏蔽（默认 60 秒；期间新通知不弹但记入历史，恢复时汇总条数）：
MonetKit.muteToasts(60000);
MonetKit.unmuteToasts();
MonetKit.toastHistory(); // { entries, pending }
MonetKit.setToastDone(id, true);`,
  badge: `<span class="m-badge">默认</span>
<span class="m-badge" data-tone="primary">primary</span>
<span class="m-badge" data-tone="tertiary">tertiary</span>
<span class="m-badge" data-tone="error">error</span>
<span class="m-badge" data-tone="outline">outline</span>`,
};

export const AI_CONTRACT = `你在本项目里做界面时，只允许使用 Monet UI Kit（monet-ui-kit）。动手前先读 README.md，并在浏览器打开 index.html 看组件图鉴。

硬性规则
1. 只用图鉴里出现过的标准件与类名：m-btn / m-icon-btn / m-card / m-badge / m-field / m-switch / m-slider / m-select / m-menu / m-tooltip / m-tabs / m-dialog / m-toast。不要发明新组件、新前缀、新变体。
2. 不写颜色字面量，不写圆角、阴影、字号；只用 var(--md-sys-color-*) 与 var(--m-*)。需要新的颜色语义时，先用已有角色或先改 Kit 再使用。
3. 按钮必须有显式 type；只含图标的按钮必须有 aria-label；图标只写 <span class="m-icon" data-m-icon="名称"></span>，名称必须在 Kit 图标表里。
4. 浮层（对话框 / 菜单 / 选择器 / 提示 / 通知）只用 Kit 的结构（data-m-dialog / data-m-menu / data-m-select / data-m-tooltip / MonetKit.toast），不要手写定位、焦点陷阱、外部点击关闭。
5. 图鉴里没有的控件或状态：停下来先说明需求，先在图鉴补标准样例并通过契约自检，再在业务里使用。
7. 反馈：成功/失败/可撤销结果只用 MonetKit.toast()（自带生命周期：默认 2.6–5.2 秒、上限 12 秒、同文案合并、最多同时 3 张，第 4 张起顶掉最早一张不排队、悬停/聚焦暂停）。被顶掉或静音期间的通知会进通知历史（MonetKit.toastHistory / 顶栏「通知历史」）可回看并销项；不要把 toast 当常驻日志堆屏——需要持续可见的错误写进页面内（行内错误 / Banner / 状态块）；可撤销动作必须提供 action「撤销」；暂时免打扰用 MonetKit.muteToasts()，不要自己写第二套 toast。
8. 玻璃表面一律用 .m-card（或带 data-skin-name 的玻璃容器）：皮肤驱动（MonetKitLib.createSkin）会写 data-m-solved、--m-skin-bg、--m-skin-border、--m-hover-tint 与局部 --md-sys-color-* 覆盖；禁止在已求解卡片上手写颜色/背景，也不要覆盖这些变量；hover/active 染色只用 var(--m-hover-tint, …)。
9. 完成后在浏览器打开 index.html，点右上角「契约自检」必须全部通过；说明里列出用到的标准件。`;
