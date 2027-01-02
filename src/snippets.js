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

// 错误级：必须给出路 —— 带「重试 / 去处理」action，或在 description 里指向页面内的 .m-error / .m-alert
MonetKit.toast({
  title: '保存失败',
  description: '网络中断，内容仍在本机。',
  tone: 'error',
  action: { label: '重试', onClick: () => retrySave() },
});

// 溢出策略（AntD 式）：最多同时 3 张，第 4 张顶掉最早一张、不排队；
// 被顶掉 / 静音期间的通知会进「通知历史」，可在顶栏「通知历史」里回看并销项。
// 暂时屏蔽（默认 60 秒；期间新通知不弹但记入历史，恢复时汇总条数）：
MonetKit.muteToasts(60000);
MonetKit.unmuteToasts();
MonetKit.toastHistory(); // { entries, pending }
MonetKit.setToastDone(id, true);`,
  checkbox: `<!-- 勾选：label 包住原生 input（键盘/禁用免费）；不要手写 JS 切换 -->
<label class="m-checkbox">
  <input type="checkbox" checked>
  <span class="m-box" aria-hidden="true"></span>
  <span>启动时校验文件完整性</span>
</label>
<label class="m-checkbox">
  <input type="checkbox" disabled>
  <span class="m-box" aria-hidden="true"></span>
  <span>实验功能（禁用）</span>
</label>`,

  radio: `<!-- 单选：同 name 的多个 .m-radio；组容器 role="radiogroup" + aria-label -->
<div class="m-segmented" role="radiogroup" aria-label="导出格式" style="margin-bottom: 8px;">
  <label><input type="radio" name="fmt" checked><span>.pack</span></label>
  <label><input type="radio" name="fmt"><span>.json</span></label>
</div>
<label class="m-radio">
  <input type="radio" name="theme" checked>
  <span class="m-dot" aria-hidden="true"></span>
  <span>跟随系统（默认）</span>
</label>
<label class="m-radio">
  <input type="radio" name="theme">
  <span class="m-dot" aria-hidden="true"></span>
  <span>固定深色</span>
</label>`,

  textarea: `<!-- 多行文本：复用 .m-field；data-m-textarea-count 自动驱动计数器 -->
<label class="m-field">
  <span class="m-field__label">迁移说明</span>
  <textarea class="m-field__input" rows="3" maxlength="120" data-m-textarea-count="120"
    placeholder="给未来的自己留一句话…"></textarea>
  <span class="m-field__helper m-textarea-count">0 / 120</span>
</label>`,

  number: `<!-- 数字输入：仍是 .m-field，type=number + min/max/step 全部交给原生 -->
<label class="m-field">
  <span class="m-field__label">重试次数</span>
  <span class="m-field__box"><input class="m-field__input" type="number" value="3" min="0" max="10" step="1"></span>
  <span class="m-field__helper">0–10 次，0 表示不重试。</span>
</label>`,

  segmented: `<!-- 分段选择：原生 radio（单选语义/方向键免费）；input 藏在 span 前 -->
<div class="m-segmented" role="radiogroup" aria-label="排序">
  <label><input type="radio" name="sort" checked><span>最近</span></label>
  <label><input type="radio" name="sort"><span>名称</span></label>
  <label><input type="radio" name="sort" disabled><span>大小</span></label>
</div>
<!-- 选择变化监听：容器上 addEventListener('change', …)（原生 change 事件冒泡） -->`,

  pagination: `<!-- 分页：容器 data-m-pagination + data-max-pages；prev/next/页码都由 Kit 维护 aria-current 与禁用；变化冒泡 m-change { page } -->
<nav class="m-pagination" data-m-pagination data-max-pages="12" aria-label="包列表分页">
  <button type="button" class="m-btn" data-variant="outlined" data-page-prev aria-label="上一页">
    <span class="m-icon" data-m-icon="chevron-left"></span>
  </button>
  <button type="button" class="m-btn" data-variant="outlined" data-page="1" aria-current="page">1</button>
  <button type="button" class="m-btn" data-variant="outlined" data-page="2">2</button>
  <button type="button" class="m-btn" data-variant="outlined" data-page="3">3</button>
  <span class="m-pagination__info">/ 12 页</span>
  <button type="button" class="m-btn" data-variant="outlined" data-page-next aria-label="下一页">
    <span class="m-icon" data-m-icon="chevron-right"></span>
  </button>
</nav>`,

  progress: `<!-- 进度条：determinate 用 style="--p: 72%" + aria-valuenow；indeterminate 加 data-indeterminate（去掉 aria-valuenow） -->
<div class="m-progress" role="progressbar" aria-label="同步进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72" style="--p: 72%">
  <div class="m-progress__bar"></div>
</div>
<div class="m-progress" role="progressbar" aria-label="扫描进度" data-indeterminate>
  <div class="m-progress__bar"></div>
</div>`,

  steps: `<!-- 步骤条：data-state = done | current | todo；当前步 aria-current="step" -->
<ol class="m-steps">
  <li data-state="done"><span class="m-steps__dot">✓</span><span>选择壁纸</span></li>
  <li data-state="current"><span class="m-steps__dot">2</span><span>调整材质与对比度</span></li>
  <li data-state="todo"><span class="m-steps__dot">3</span><span>导出覆盖包</span></li>
</ol>`,
  combobox: `<!-- 可搜索下拉：Zag combobox 状态机；选项 .m-combobox__item[data-value]（label 取 item-text） -->
<div class="m-combobox" data-m-combobox>
  <div class="m-combobox__control">
    <input class="m-combobox__input" data-part="input" placeholder="搜索模块…">
    <button type="button" class="m-combobox__clear" data-part="clear-trigger" aria-label="清空">
      <span class="m-icon" data-m-icon="x"></span>
    </button>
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
</div>
<!-- 选择变化监听：点击选项或 Enter 都冒泡 m-change { value } -->`,

  accordion: `<!-- 折叠面板：Zag accordion 状态机；data-multiple 多开；当前项由 Kit 维护 data-state -->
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

  drawer: `<!-- 侧滑面板：dialog 状态机侧锚变体；anchor=left|right；开启按钮 data-m-drawer-open='drawerId' -->
<button type="button" class="m-btn" data-variant="tonal" data-m-drawer-open="dlg-help">打开帮助侧栏</button>
<div class="m-drawer" data-m-drawer="dlg-help" data-anchor="right">
  <div data-part="backdrop"></div>
  <div data-part="positioner">
    <div data-part="content">
      <h2 data-part="title">帮助</h2>
      <p data-part="description">侧滑面板：Esc / 遮罩 / 关闭按钮都能关。</p>
      <button type="button" class="m-btn" data-variant="text" data-part="close-trigger">关闭</button>
    </div>
  </div>
</div>`,

  upload: `<!-- 文件上传标准件：Kit 只管清单/事件，上传逻辑宿主接（进度走 .m-progress，错误走 .m-error） -->
<div class="m-upload" data-m-upload>
  <div class="m-upload__dropzone" tabindex="0" role="button" aria-label="上传文件">
    <span class="m-icon" data-m-icon="upload"></span>
    <span>拖拽文件到这里，或</span>
    <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-upload-browse>选择文件</button>
    <input type="file" multiple hidden>
  </div>
  <ul class="m-upload__list"></ul>
</div>
<!-- 文件变化监听：m-upload-files { files: [名称…] }；行内状态由宿主改 data-status -->`,

  errorSummary: `<!-- 提交错误汇总：data-m-error-summary="#formId" → Kit 自动列出表单内全部 data-invalid 字段；点击项聚焦对应输入框 -->
<form id="demo-form">
  <div class="m-error-summary" role="alert" data-m-error-summary="#demo-form">
    <h3 class="m-error-summary__title">2 项需要修正</h3>
    <ul class="m-error-summary__list"></ul>
  </div>
  <label class="m-field" data-invalid>
    <span class="m-field__label">端口</span>
    <span class="m-field__box"><input class="m-field__input" id="sum-port" value="70000"></span>
    <span class="m-field__helper">端口必须在 1–65535 之间。</span>
  </label>
</form>`,

  batch: `<!-- 批量结果面板：li[data-status=ok|failed] 由宿主写；Kit 自动计数进 ok/failed-count 并维护重试按钮禁用；点击冒泡 m-retry-failed { failed: [名称…] } -->
<div class="m-batch" data-m-batch>
  <div class="m-batch__head">导入完成 · 成功 <b class="m-batch__ok-count">0</b> · 失败 <b class="m-batch__failed-count">0</b></div>
  <ul class="m-batch__list">
    <li data-status="ok"><span class="m-batch__name">a.pack</span></li>
    <li data-status="failed"><span class="m-batch__name">b.pack</span><span class="m-batch__reason">E_TIMEOUT</span></li>
  </ul>
  <div class="m-batch__actions">
    <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-retry-failed>只重试失败项</button>
  </div>
</div>`,
  badge: `<span class="m-badge">默认</span>
<span class="m-badge" data-tone="primary">primary</span>
<span class="m-badge" data-tone="tertiary">tertiary</span>
<span class="m-badge" data-tone="error">error</span>
<span class="m-badge" data-tone="outline">outline</span>`,
  alert: `<!-- 行内提示：放在卡片 / 表单内，跟随内容流；图标由 Kit 按 tone 自动注入 -->
<div class="m-alert" data-layout="inline" data-tone="warning">
  <span class="m-alert__icon" data-part="icon"></span>
  <div class="m-alert__body">
    <p class="m-alert__title">壁纸偏亮：深色卡面的文字对比度可能不足</p>
    <p class="m-alert__desc">把面纱浓度调到 60% 以上，或换一张更暗的壁纸。</p>
  </div>
  <button type="button" class="m-btn" data-variant="text" data-size="sm">调整面纱</button>
</div>

<!-- 横幅：区域级、通栏、可关闭；点关闭隐藏并冒泡 m-dismiss -->
<div class="m-alert" data-layout="banner" data-tone="info">
  <span class="m-alert__icon" data-part="icon"></span>
  <div class="m-alert__body">
    <p class="m-alert__title">发现 3 个可恢复的草稿</p>
    <p class="m-alert__desc">上次退出时有未保存的编辑，可逐个恢复或丢弃。</p>
  </div>
  <button type="button" class="m-btn" data-variant="tonal" data-size="sm">恢复</button>
  <button type="button" class="m-icon-btn" data-size="sm" data-m-alert-close aria-label="关闭提示">
    <span class="m-icon" data-m-icon="x"></span>
  </button>
</div>`,
  empty: `<div class="m-empty" data-kind="no-result">
  <span class="m-empty__icon" data-part="icon"></span>
  <h3 class="m-empty__title">没有找到匹配的工作区</h3>
  <p class="m-empty__desc">试试更短的关键词，或清除筛选看看全部 12 个工作区。</p>
  <div class="m-empty__actions">
    <button type="button" class="m-btn" data-variant="tonal" data-size="sm">清除筛选</button>
  </div>
</div>

<!-- data-kind: first 首次使用 | no-result 筛选无结果 | cleared 清空后 | forbidden 无权限（自动配锁图标）
     说明 + 引导 + CTA 三件套必须齐；加载失败不得用 .m-empty，改用 .m-error -->`,
  skeleton: `<div class="m-skeleton-group" aria-busy="true">
  <span class="m-sr-only">正在加载工作区卡片…</span>
  <span class="m-skeleton" data-shape="block"></span>
  <span class="m-skeleton" data-shape="title"></span>
  <span class="m-skeleton" data-shape="line"></span>
  <span class="m-skeleton" data-shape="line" data-width="short"></span>
</div>

<!-- data-shape: line | title | block | circle；data-width: short | medium（缺省 100%）
     Kit 自动给每块加 aria-hidden="true"；外层容器负责 aria-busy="true" + .m-sr-only 文案 -->`,
  error: `<div class="m-error" data-error-kind="network">
  <span class="m-error__icon" data-part="icon" data-m-icon="alert"></span>
  <div class="m-error__body">
    <h3 class="m-error__title">工作区列表加载失败</h3>
    <p class="m-error__desc">无法连接本地服务（E_TIMEOUT）。已保留当前筛选与草稿，没有内容丢失。</p>
  </div>
  <div class="m-error__actions">
    <button type="button" class="m-btn" data-variant="tonal" data-size="sm" data-m-retry>
      <span class="m-icon" data-m-icon="refresh"></span>重试
    </button>
    <button type="button" class="m-btn" data-variant="text" data-size="sm">查看诊断</button>
  </div>
</div>

<!-- 能重试：data-m-retry（点击冒泡 m-retry，detail.kind = data-error-kind）
     不能重试：不放 data-m-retry，但必须给替代出路（改输入 / 申请权限 / 返回） -->`,
  popover: `<div class="m-popover" data-m-popover data-placement="bottom-start">
  <button type="button" class="m-btn" data-variant="outlined" data-part="trigger">清空草稿</button>
  <div class="m-popover__positioner" data-part="positioner">
    <div class="m-popover__content" data-part="content">
      <div class="m-popover__arrow" data-part="arrow"><span data-part="arrow-tip"></span></div>
      <h3 class="m-popover__title" data-part="title">清空这份草稿？</h3>
      <p class="m-popover__desc" data-part="description">只移除本机暂存的改动，原始文档不受影响。</p>
      <div class="m-popover__footer">
        <button type="button" class="m-btn" data-variant="text" data-size="sm" data-part="close-trigger">取消</button>
        <button type="button" class="m-btn" data-variant="danger" data-size="sm" data-m-popover-confirm>清空</button>
      </div>
    </div>
  </div>
</div>

<!-- 非模态轻确认：Esc / 外部点击关闭，焦点进层并归还 trigger；确认后关闭并冒泡 m-confirm
     低风险可撤销 → 不确认；要防误触 → Popover；不可逆 / 高破坏 → Dialog -->`,
  save: `<!-- 保存四态：dirty 未保存 | saving 保存中… | saved 已保存于 HH:mm | error 保存失败（内置重试） -->
<span class="m-save" data-m-save data-state="saved" data-saved-at="12:03"></span>

<script>
  // 开始保存：拿到本次 rev；成功 / 失败都带回同一个 rev，过期结果会被丢弃
  const { rev } = MonetKit.setSaveState(el, 'saving');
  save().then(
    () => MonetKit.setSaveState(el, 'saved', { rev }),
    () => MonetKit.setSaveState(el, 'error', { rev }),
  );
  // 用户又改了内容 → 回到「未保存」，并作废在途的 rev
  MonetKit.setSaveState(el, 'dirty');
  // error 态内置「重试」按钮，点击冒泡 m-save-retry（不自动跳态，由应用再调 saving）
  el.addEventListener('m-save-retry', () => MonetKit.setSaveState(el, 'saving'));
</script>`,
};

export const AI_CONTRACT = `你在本项目里做界面时，只允许使用 Monet UI Kit（monet-ui-kit）。动手前先读 README.md，并在浏览器打开 index.html 看组件图鉴。

硬性规则
1. 只用图鉴里出现过的标准件与类名：m-btn / m-icon-btn / m-card / m-badge / m-field / m-switch / m-slider / m-select / m-menu / m-tooltip / m-tabs / m-dialog / m-toast / m-alert / m-empty / m-skeleton / m-error / m-save / [data-m-popover]。不要发明新组件、新前缀、新变体。
2. 不写颜色字面量，不写圆角、阴影、字号；只用 var(--md-sys-color-*) 与 var(--m-*)。需要新的颜色语义时，先用已有角色或先改 Kit 再使用。
3. 按钮必须有显式 type；只含图标的按钮必须有 aria-label；图标只写 <span class="m-icon" data-m-icon="名称"></span>，名称必须在 Kit 图标表里。
4. 浮层（对话框 / 菜单 / 选择器 / 轻确认气泡 / 提示 / 通知）只用 Kit 的结构（data-m-dialog / data-m-menu / data-m-select / data-m-popover / data-m-tooltip / MonetKit.toast），不要手写定位、焦点陷阱、外部点击关闭。
5. 图鉴里没有的控件或状态：停下来先说明需求，先在图鉴补标准样例并通过契约自检，再在业务里使用。状态的适用 / 不适用与理由查 docs/COMPONENT-CONTRACT.md；空 / 载 / 错 / 只读 / 异步校验 / 部分成功 / 崩溃边界先在「状态实验室」里切一遍，确认适用再用。
7. 反馈：成功/失败/可撤销结果只用 MonetKit.toast()（自带生命周期：默认 2.6–5.2 秒、上限 12 秒、同文案合并、最多同时 3 张，第 4 张起顶掉最早一张不排队、悬停/聚焦暂停）。被顶掉或静音期间的通知会进通知历史（MonetKit.toastHistory / 顶栏「通知历史」）可回看并销项；不要把 toast 当常驻日志堆屏——需要持续可见的问题写进页面内：行内提示 / 横幅用 .m-alert（inline 或 banner），区块错误用 .m-error，空态用 .m-empty，加载用 .m-skeleton；error 级 toast 必须带 action（重试 / 去处理）或在 description 里指向页面内的 .m-error / .m-alert；可撤销动作必须提供 action「撤销」；暂时免打扰用 MonetKit.muteToasts()，不要自己写第二套 toast。
8. 玻璃表面一律用 .m-card（或带 data-skin-name 的玻璃容器）：皮肤驱动（MonetKitLib.createSkin）会写 data-m-solved、--m-skin-bg、--m-skin-border、--m-hover-tint 与局部 --md-sys-color-* 覆盖；禁止在已求解卡片上手写颜色/背景，也不要覆盖这些变量；hover/active 染色只用 var(--m-hover-tint, …)。
9. 完成后在浏览器打开 index.html，点右上角「契约自检」必须全部通过；说明里列出用到的标准件。
10. 确认与状态：低风险且可撤销的操作不弹确认；只想防误触用 [data-m-popover] 轻确认；不可逆 / 高破坏才用 [data-m-dialog]。保存状态一律用 .m-save + MonetKit.setSaveState（四态：dirty / saving / saved / error，saved 常驻「已保存于 HH:mm」，error 的「重试」冒泡 m-save-retry）；不要自己写已保存文本或第二套保存指示器。空态 .m-empty 必须齐「说明 + 引导 + CTA」，加载失败不得用空态（用 .m-error）；骨架屏 .m-skeleton 只做装饰并放在 aria-busy="true" 的容器里；需要解释原因的禁用用 aria-disabled="true" + aria-describedby，不用原生 disabled 硬藏原因。`;
