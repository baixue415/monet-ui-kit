/* 契约自检：把「标准」变成能失败的断言，而不是靠自觉。 */
import { VARIANTS, SIZES } from './kit.js';

const BADGE_TONES = ['primary', 'tertiary', 'error', 'outline'];
const ALERT_TONES = ['info', 'success', 'warning', 'error'];
const EMPTY_KINDS = ['first', 'no-result', 'cleared', 'forbidden'];
const SAVE_STATES = ['dirty', 'saving', 'saved', 'error'];
const COLOR_DECL = /(?:^|;)\s*(color|background|background-color|border-color|border-top-color|border-right-color|border-bottom-color|border-left-color|outline-color)\s*:/i;

function check(id, name, detail, ok) {
  return { id, name, detail, pass: !!ok };
}

function uniqueNonEmpty(values) {
  if (!values.length) return false;
  if (values.some(v => !v)) return false;
  return new Set(values).size === values.length;
}

export function runAudit({ theme, expectedDemos = 0 }) {
  const items = [];
  const root = document.documentElement;
  const all = sel => [...document.querySelectorAll(sel)];

  /* 1. 令牌 */
  {
    const n = Object.keys(theme.roles || {}).length;
    const key = ['primary', 'on-surface', 'surface-container-high', 'outline-variant', 'error'];
    const resolved = key.filter(k => getComputedStyle(root).getPropertyValue('--md-sys-color-' + k).trim() !== '');
    items.push(check('tokens', '主题令牌完整写入', `${n} 个角色，${resolved.length}/${key.length} 个关键角色可解析`, n === 49 && resolved.length === key.length));
  }

  /* 2. 颜色字面量只在 tokens.css */
  {
    const a = (typeof __KIT_AUDIT__ !== 'undefined') ? __KIT_AUDIT__ : { kitColorLiterals: -1, pageColorLiterals: -1 };
    items.push(check('css-colors', '组件样式不含颜色字面量', `kit.css ${a.kitColorLiterals} 处 · page.css ${a.pageColorLiterals} 处（只允许 tokens.css 与壁纸脚本）`, a.kitColorLiterals === 0 && a.pageColorLiterals === 0));
  }

  /* 3. 所有 button 显式 type */
  {
    const btns = all('button');
    const bad = btns.filter(b => !['button', 'submit', 'reset'].includes((b.getAttribute('type') || '').toLowerCase()));
    items.push(check('button-type', '所有 button 显式声明 type', `${btns.length} 个按钮，缺失 ${bad.length} 个`, bad.length === 0));
  }

  /* 4. 图标按钮有 aria-label */
  {
    const btns = all('.m-icon-btn');
    const bad = btns.filter(b => !(b.getAttribute('aria-label') || '').trim());
    items.push(check('icon-btn-label', '图标按钮都有 aria-label', `${btns.length} 个图标按钮，缺失 ${bad.length} 个`, btns.length > 0 && bad.length === 0));
  }

  /* 5. 图标已水合且对读屏隐藏 */
  {
    const icons = all('[data-m-icon]');
    const bad = icons.filter(el => !el.querySelector('svg') || el.getAttribute('aria-hidden') !== 'true');
    items.push(check('icons', '图标由 Kit 统一注入并对读屏隐藏', `${icons.length} 个图标，未水合 ${bad.length} 个`, icons.length > 0 && bad.length === 0));
  }

  /* 6. 变体 / 尺寸合法 */
  {
    const btns = all('.m-btn');
    const badVariant = btns.filter(b => !VARIANTS.includes(b.dataset.variant || 'filled'));
    const badSize = all('.m-btn[data-size], .m-icon-btn[data-size]').filter(b => !SIZES.includes(b.dataset.size));
    const badBadge = all('.m-badge[data-tone]').filter(b => !BADGE_TONES.includes(b.dataset.tone));
    items.push(check('variants', '变体与尺寸都在白名单内', `${btns.length} 个按钮，越界 ${badVariant.length + badSize.length + badBadge.length} 个`, badVariant.length + badSize.length + badBadge.length === 0));
  }

  /* 7. 标准件不写内联颜色 */
  {
    const hosts = all('[class*="m-"]');
    const bad = hosts.filter(el => COLOR_DECL.test(el.getAttribute('style') || ''));
    const badMix = hosts.filter(el => COLOR_DECL.test(el.querySelector('[style*="color"]')?.getAttribute('style') || ''));
    items.push(check('inline-colors', '标准件不写内联颜色', `扫描 ${hosts.length} 个节点，内联颜色 ${bad.length + badMix.length} 处`, bad.length + badMix.length === 0));
  }

  /* 8. 对话框结构 */
  {
    const dialogs = all('[data-m-dialog]');
    const need = ['backdrop', 'positioner', 'content', 'title', 'description', 'close-trigger'];
    const bad = dialogs.filter(d => need.some(p => !d.querySelector(`[data-part="${p}"]`)) || !d.id);
    items.push(check('dialog-structure', '对话框结构完整', `${dialogs.length} 个对话框，缺件 ${bad.length} 个`, dialogs.length > 0 && bad.length === 0));
  }

  /* 9. 选择器结构 */
  {
    const selects = all('[data-m-select]');
    const bad = selects.filter(s => {
      const need = ['trigger', 'value-text', 'content', 'list'];
      if (need.some(p => !s.querySelector(`[data-part="${p}"]`))) return true;
      const values = [...s.querySelectorAll('[data-part="item"]')].map(i => i.dataset.value);
      return !uniqueNonEmpty(values);
    });
    items.push(check('select-structure', '选择器结构完整、选项值唯一', `${selects.length} 个选择器，不合格 ${bad.length} 个`, selects.length > 0 && bad.length === 0));
  }

  /* 10. 菜单结构 */
  {
    const menus = all('[data-m-menu]');
    const bad = menus.filter(m => {
      if (!m.querySelector('[data-part="trigger"]') || !m.querySelector('[data-part="content"]')) return true;
      const values = [...m.querySelectorAll('[data-part="item"]')].map(i => i.dataset.value);
      return !uniqueNonEmpty(values);
    });
    items.push(check('menu-structure', '菜单结构完整、项值唯一', `${menus.length} 个菜单，不合格 ${bad.length} 个`, menus.length > 0 && bad.length === 0));
  }

  /* 11. 标签页值成对 */
  {
    const tabs = all('[data-m-tabs]');
    const bad = tabs.filter(t => {
      const tv = [...t.querySelectorAll('[data-part="trigger"]')].map(x => x.dataset.value);
      const cv = [...t.querySelectorAll('[data-part="content"]')].map(x => x.dataset.value);
      if (!uniqueNonEmpty(tv) || tv.length !== cv.length) return true;
      const set = new Set(tv);
      return cv.some(v => !set.has(v));
    });
    items.push(check('tabs-pairs', '标签页 trigger 与 content 成对', `${tabs.length} 组标签页，不合格 ${bad.length} 组`, tabs.length > 0 && bad.length === 0));
  }

  /* 12. 表单控件有关联名称 */
  {
    const fields = all('.m-field__input');
    const badFields = fields.filter(el => !el.closest('label') && !(el.getAttribute('aria-label') || '').trim());
    const sliders = all('.m-slider__input');
    const badSliders = sliders.filter(el => !el.closest('label') && !(el.getAttribute('aria-label') || '').trim());
    const sw = all('.m-switch__input');
    const badSw = sw.filter(el => !el.closest('label') && !(el.getAttribute('aria-label') || '').trim());
    const n = fields.length + sliders.length + sw.length;
    const bad = badFields.length + badSliders.length + badSw.length;
    items.push(check('form-labels', '表单控件都有可访问名称', `${n} 个控件，缺失名称 ${bad} 个`, n > 0 && bad === 0));
  }

  /* 13. 对话框触发器引用有效 */
  {
    const openers = all('[data-m-dialog-open]');
    const bad = openers.filter(o => {
      const t = document.getElementById(o.dataset.mDialogOpen);
      return !t || !t.hasAttribute('data-m-dialog');
    });
    items.push(check('dialog-refs', '对话框触发器指向存在的对话框', `${openers.length} 个触发器，悬空 ${bad.length} 个`, openers.length > 0 && bad.length === 0));
  }

  /* 14. 标准样例齐全 */
  {
    const cards = all('[data-demo-id]');
    const bad = cards.filter(c => !(c.querySelector('pre code')?.textContent || '').trim());
    items.push(check('demos', '每个标准样例都带标准写法', `${cards.length} 张样例卡，缺代码 ${bad.length} 张`, cards.length > 0 && cards.length === expectedDemos && bad.length === 0));
  }

  /* 15. 通知生命周期与静音入口 */
  {
    const toasts = all('.m-toast');
    const bad = toasts.filter(t => t.getAttribute('role') !== 'status' || !t.querySelector('[data-part="close-trigger"]'));
    const region = document.querySelector('.m-toaster');
    const okRegion = !!region && region.getAttribute('role') === 'region' && region.getAttribute('aria-live') === 'polite';
    const muteBtn = document.querySelector('[data-m-toast-mute]');
    items.push(check('toast-lifecycle', '通知有生命周期、上限与静音入口', `当前 ${toasts.length} 张（上限 3）· 缺关闭按钮 ${bad.length} 张 · 静音入口 ${muteBtn ? '有' : '无'}`, toasts.length <= 3 && bad.length === 0 && okRegion && !!muteBtn));
  }

  /* 16. 通知历史与销项入口 */
  {
    const histBtn = document.querySelector('[data-m-toast-history-btn]');
    const histDlg = document.getElementById('dlg-history');
    const okBtn = !!histBtn && !!histBtn.querySelector('[data-history-count]');
    const okDlg = !!histDlg && !!histDlg.querySelector('[data-history-list]') && !!histDlg.querySelector('[data-history-summary]');
    items.push(check('toast-history', '通知历史可回看并销项', `入口 ${okBtn ? '有' : '无'} · 历史面板 ${okDlg ? '有' : '无'}`, okBtn && okDlg));
  }

  /* 17. 皮肤求解：可见玻璃面（卡面 + 浮层）全部有解、实测对比度 ≥ 4.5、无未达标 */
  {
    const solved = all('[data-m-solved]');
    const bad = solved.filter(el => {
      const ratio = parseFloat(el.dataset.mSkinRatio || '0');
      const primaryOk = el.dataset.mSkinPrimary !== 'fallback' || parseFloat(el.dataset.mSkinRatio || '0') >= 4.5;
      return el.dataset.mSolved === 'fail' || !(ratio >= 4.5) || !primaryOk;
    });
    const ratios = solved.map(el => parseFloat(el.dataset.mSkinRatio || '0'));
    const min = ratios.length ? Math.min(...ratios) : null;
    const lifted = solved.filter(el => el.dataset.mSkinLifted === '1').length;
    const need = ['--m-skin-bg', '--m-skin-fg', '--md-sys-color-on-surface', '--md-sys-color-on-surface-variant', '--md-sys-color-primary'];
    const missing = solved.filter(el => need.some(p => !el.style.getPropertyValue(p).trim()));
    const badC = solved.filter(el => !/^#[0-9a-f]{6}$/i.test(el.dataset.mSkinC || '')).length;
    items.push(check('skin-contrast', '玻璃面（卡面 + 浮层）已由皮肤驱动求解且对比度 ≥ 4.5', `${solved.length} 个已求解 · 最低 ${min == null ? '-' : min.toFixed(2)}:1 · 已抬升 ${lifted} · 未达标 ${bad.length} · 缺令牌 ${missing.length} · 缺模型色 ${badC}`, solved.length > 0 && bad.length === 0 && missing.length === 0 && badC === 0));
  }

  /* 18. 令牌纪律：字号 / z-index 全走令牌、coarse 热区块存在 */
  {
    const a = (typeof __KIT_AUDIT__ !== 'undefined') ? __KIT_AUDIT__ : {};
    const cs = getComputedStyle(root);
    const need = ['--m-fs-md', '--m-fs-2xl', '--m-space-4', '--m-z-dialog', '--m-touch-min', '--m-density', '--m-h-md'];
    const missing = need.filter(k => !cs.getPropertyValue(k).trim());
    // R12：密度三档实测（compact 0.85 / spacious 1.15）；44px 热区不随密度缩（无障碍不变量）
    const prevD = root.dataset.density;
    root.dataset.density = 'compact';
    const dCompact = cs.getPropertyValue('--m-density').trim();
    root.dataset.density = 'spacious';
    const dSpacious = cs.getPropertyValue('--m-density').trim();
    if (prevD === undefined) delete root.dataset.density; else root.dataset.density = prevD;
    const touch = cs.getPropertyValue('--m-touch-min').trim();
    const densityOk = dCompact === '0.85' && dSpacious === '1.15' && touch === '44px';
    const ok = a.kitRawFontSizes === 0 && a.kitRawZIndex === 0 && a.coarseRules >= 1 && missing.length === 0 && densityOk;
    items.push(check('tokens-scale', '字号 / 间距 / 层级 / 密度令牌化且 coarse 热区就绪', `kit.css 原始字号 ${a.kitRawFontSizes} · 数字 z-index ${a.kitRawZIndex} · coarse 块 ${a.coarseRules} · 密度 ${dCompact}/${dSpacious} · 热区 ${touch} · 缺令牌 ${missing.length}`, ok));
  }

  /* 19. 提示 / 横幅：tone、role、图标、关闭按钮名称 */
  {
    const alerts = all('.m-alert');
    const bad = alerts.filter(el => {
      const tone = el.dataset.tone;
      if (!ALERT_TONES.includes(tone)) return true;
      if (el.dataset.layout !== 'inline' && el.dataset.layout !== 'banner') return true;
      const wantRole = tone === 'warning' || tone === 'error' ? 'alert' : 'status';
      if (el.getAttribute('role') !== wantRole) return true;
      const icon = el.querySelector('.m-alert__icon');
      if (!icon || !icon.querySelector('svg') || icon.getAttribute('aria-hidden') !== 'true') return true;
      const hasText = !!((el.querySelector('.m-alert__title')?.textContent || '').trim() || (el.querySelector('.m-alert__desc')?.textContent || '').trim());
      return !hasText;
    });
    const closers = all('.m-alert [data-m-alert-close]');
    const badClose = closers.filter(b => !(b.getAttribute('aria-label') || '').trim());
    items.push(check('alert-a11y', '提示 / 横幅：tone 合法、role 对应、图标已注入、关闭按钮有名称', `${alerts.length} 条提示，不合格 ${bad.length} 条 · 关闭按钮缺名称 ${badClose.length} 个`, alerts.length > 0 && bad.length === 0 && badClose.length === 0));
  }

  /* 20. 状态块：空态三件套 / 错误块原因+出路 / 骨架屏装饰语义 */
  {
    const empties = all('.m-empty');
    const badEmpty = empties.filter(el => {
      if (!EMPTY_KINDS.includes(el.dataset.kind)) return true;
      const title = (el.querySelector('.m-empty__title')?.textContent || '').trim();
      const desc = (el.querySelector('.m-empty__desc')?.textContent || '').trim();
      const cta = el.querySelector('.m-empty__actions .m-btn');
      return !title || !desc || !cta || !!el.querySelector('.m-skeleton');
    });
    const errors = all('.m-error');
    const badError = errors.filter(el => {
      if (el.getAttribute('role') !== 'alert') return true;
      const title = el.querySelector('.m-error__title');
      const desc = (el.querySelector('.m-error__desc')?.textContent || '').trim();
      if (!title || !(title.textContent || '').trim() || !desc) return true;
      if (!title.id || el.getAttribute('aria-labelledby') !== title.id) return true;
      const hasRetry = !!el.querySelector('[data-m-retry]');
      const hasAlt = [...el.querySelectorAll('.m-error__actions .m-btn')].some(b => !b.hasAttribute('data-m-retry'));
      return hasRetry ? false : !hasAlt;
    });
    const skels = all('.m-skeleton');
    const badSkel = skels.filter(el => el.getAttribute('aria-hidden') !== 'true' || !el.closest('[aria-busy="true"]'));
    items.push(check('state-blocks', '状态块：空态三件套 · 错误块原因+出路 · 骨架屏装饰语义', `${empties.length} 个空态（不合格 ${badEmpty.length}）· ${errors.length} 个错误块（不合格 ${badError.length}）· ${skels.length} 块骨架（不合格 ${badSkel.length}）`, empties.length > 0 && errors.length > 0 && skels.length > 0 && badEmpty.length + badError.length + badSkel.length === 0));
  }

  /* 21. 保存四态 */
  {
    const saves = all('[data-m-save]');
    const bad = saves.filter(el => {
      const state = el.dataset.state;
      if (!SAVE_STATES.includes(state)) return true;
      if (el.getAttribute('role') !== 'status' || el.getAttribute('aria-live') !== 'polite') return true;
      const text = (el.querySelector('.m-save__text')?.textContent || '').trim();
      if (!text) return true;
      if (state === 'saved' && !/\d{1,2}:\d{2}/.test(text)) return true;
      const retry = el.querySelector('[data-m-save-retry]');
      if (state === 'error') return !retry || retry.tagName !== 'BUTTON';
      return !!retry;
    });
    const withRetry = saves.filter(el => el.dataset.state === 'error' && el.querySelector('[data-m-save-retry]')).length;
    items.push(check('save-states', '保存四态：状态白名单 · live region · 时间线 · 失败带重试', `${saves.length} 个保存指示器（不合格 ${bad.length}）· error 态带重试 ${withRetry} 个`, saves.length > 0 && bad.length === 0 && withRetry > 0));
  }

  /* 22. 字段 aria 自动关联 */
  {
    const fields = all('.m-field');
    const withHelper = fields.filter(f => f.querySelector('.m-field__helper') && f.querySelector('.m-field__input'));
    const bad = [];
    fields.forEach(f => {
      const input = f.querySelector('.m-field__input');
      if (!input) return;
      const helper = f.querySelector('.m-field__helper');
      const ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      if (helper && (!helper.id || !ids.includes(helper.id))) bad.push(f);
      if (f.hasAttribute('data-invalid') && input.getAttribute('aria-invalid') !== 'true') bad.push(f);
      ids.forEach(id => { if (!document.getElementById(id)) bad.push(f); });
    });
    const invalidCount = fields.filter(f => f.hasAttribute('data-invalid')).length;
    items.push(check('field-aria', '字段 aria 自动关联：helper 进 aria-describedby · 失效写 aria-invalid', `${withHelper.length} 个带 helper 的字段 · 失效字段 ${invalidCount} 个 · 不合格 ${bad.length}`, withHelper.length > 0 && invalidCount > 0 && bad.length === 0));
  }

  /* 23. 轻确认气泡结构 */
  {
    const pops = all('[data-m-popover]');
    const bad = pops.filter(el => {
      const need = ['trigger', 'positioner', 'content', 'title', 'description'];
      if (need.some(p => !el.querySelector(`[data-part="${p}"]`))) return true;
      const title = (el.querySelector('[data-part="title"]')?.textContent || '').trim();
      const desc = (el.querySelector('[data-part="description"]')?.textContent || '').trim();
      if (!title || !desc) return true;
      const trigger = el.querySelector('[data-part="trigger"]');
      if (!trigger || !['button', 'submit', 'reset'].includes((trigger.getAttribute('type') || '').toLowerCase())) return true;
      return !(el.querySelector('[data-part="close-trigger"]') || el.querySelector('[data-m-popover-confirm]'));
    });
    items.push(check('popover-structure', '轻确认气泡结构完整：trigger / content / 标题 / 描述 / 关闭或确认', `${pops.length} 个气泡，不合格 ${bad.length} 个`, pops.length > 0 && bad.length === 0));
  }

  /* 24. 需要解释的禁用都有可达原因 */
  {
    const dis = all('.m-btn[aria-disabled="true"], .m-icon-btn[aria-disabled="true"]');
    const bad = dis.filter(el => {
      const title = (el.getAttribute('title') || '').trim();
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      const fromDesc = ids.some(id => (document.getElementById(id)?.textContent || '').trim());
      return !(title || fromDesc);
    });
    items.push(check('disabled-reason', '需要解释的禁用（aria-disabled）都有可达原因', `${dis.length} 个 aria-disabled 控件，缺原因 ${bad.length} 个`, dis.length > 0 && bad.length === 0));

  /* 27. M6 原生控件：可访问名称 / 计数器 / segmented / steps / pagination */
  {
    const labeled = all('.m-checkbox input, .m-radio input');
    const badLabel = labeled.filter(i => { const l = i.closest('label'); return !l || !(l.textContent || '').trim(); });
    const counters = all('textarea[data-m-textarea-count]');
    const badCount = counters.filter(ta => {
      const f = ta.closest('.m-field');
      const c = f && f.querySelector('.m-textarea-count');
      return !c || !/\d+\s*\/\s*\d+/.test(c.textContent || '');
    });
    const segs = all('.m-segmented');
    const badSeg = segs.filter(sg => {
      const inputs = Array.from(sg.querySelectorAll('input[type="radio"]'));
      return inputs.length < 2 || inputs.filter(i => i.checked).length !== 1 || sg.getAttribute('role') !== 'radiogroup' || !(sg.getAttribute('aria-label') || '').trim();
    });
    const curSteps = all('.m-steps li[data-state="current"]');
    const badStep = curSteps.filter(li => li.getAttribute('aria-current') !== 'step' || !li.querySelector('.m-steps__dot'));
    const pagers = all('[data-m-pagination]');
    const badPage = pagers.filter(p => {
      const cur = p.querySelector('[aria-current="page"][data-page]');
      const prev = p.querySelector('[data-page-prev]');
      return !cur || (prev && prev.type !== 'button');
    });
    const badTotal = badLabel.length + badCount.length + badSeg.length + badStep.length + badPage.length;
    items.push(check('native-controls', '原生控件（checkbox / radio / 计数 / segmented / steps / pagination）结构与可访问性', `${labeled.length} 个勾选 · ${counters.length} 个计数 · ${segs.length} 个分段 · ${curSteps.length} 个当前步骤 · ${pagers.length} 个分页，不合格 ${badTotal}`, labeled.length > 0 && badTotal === 0));

  /* 29. M7 结构：combobox / accordion / upload / error-summary / batch / drawer */
  {
    const combos = all('[data-m-combobox]');
    const badCombo = combos.filter(cb => {
      const input = cb.querySelector('[data-part="input"]');
      const items = cb.querySelectorAll('.m-combobox__item');
      return !input || !cb.querySelector('[data-part="content"]') || items.length < 2;
    });
    const accordions = all('[data-m-accordion]');
    const badAcc = accordions.filter(ac => {
      const items = Array.from(ac.querySelectorAll('.m-acc-item'));
      return items.length < 2 || items.some(it => !it.querySelector('[data-part="item-trigger"]') || !it.querySelector('[data-part="item-content"]'));
    });
    const uploads = all('[data-m-upload]');
    const badUp = uploads.filter(up => !up.querySelector('.m-upload__dropzone') || !up.querySelector('input[type="file"]') || !up.querySelector('.m-upload__list'));
    const sums = all('[data-m-error-summary]');
    const badSum = sums.filter(sm => !sm.getAttribute('data-m-error-summary') || !sm.querySelector('.m-error-summary__list'));
    const batches = all('[data-m-batch]');
    const badBatch = batches.filter(b => !b.querySelector('.m-batch__list') || !b.querySelector('.m-batch__ok-count') || !b.querySelector('.m-batch__failed-count') || !b.querySelector('[data-m-retry-failed]'));
    const drawers = all('[data-m-drawer]');
    const badDrawer = drawers.filter(dr => !dr.querySelector('[data-part="backdrop"]') || !dr.querySelector('[data-part="content"]') || !dr.dataset.anchor);
    const badTotal = badCombo.length + badAcc.length + badUp.length + badSum.length + badBatch.length + badDrawer.length;
    items.push(check('m7-structures', 'M7 组件结构（combobox / accordion / upload / 错误汇总 / 批量面板 / drawer）', `${combos.length} 个下拉 · ${accordions.length} 个折叠 · ${uploads.length} 个上传 · ${sums.length} 个汇总 · ${batches.length} 个批量 · ${drawers.length} 个侧栏，不合格 ${badTotal}`, badTotal === 0));
  }
  }
  }

  /* 25. 状态实验室 + 故障注入 */
  {
    const lab = document.querySelector('[data-lab]');
    const triggers = lab ? [...lab.querySelectorAll('[data-lab-tabs] [data-part="trigger"]')] : [];
    const panels = lab ? [...lab.querySelectorAll('[data-lab-tabs] [data-part="content"]')] : [];
    const tv = triggers.map(t => t.dataset.value);
    const pv = panels.map(p => p.dataset.value);
    const pairsOk = triggers.length >= 6 && triggers.length === panels.length && uniqueNonEmpty(tv) && tv.every(v => pv.includes(v));
    const panelsOk = panels.every(p => (p.textContent || '').trim().length > 20 && (p.querySelector('.lab__note')?.textContent || '').includes('适用'));
    const faults = lab ? [...lab.querySelectorAll('[data-fault]')] : [];
    const faultsOk = faults.length >= 4 && faults.every(f => f.closest('label') && (f.closest('label').textContent || '').trim().length > 0);
    const savePlay = lab ? !!lab.querySelector('[data-save-demo] [data-m-save]') : false;
    const badPanels = panels.filter(p => (p.textContent || '').trim().length <= 20 || !(p.querySelector('.lab__note')?.textContent || '').includes('适用')).length;
    items.push(check('state-lab', '状态实验室：≥6 个状态切页成对且各有「适用」说明 · 故障注入 4 开关有名称 · 保存 playground 就位', `${triggers.length} 个状态 · ${panels.length} 个面板（不合格 ${badPanels}）· 故障开关 ${faults.length} 个 · 保存 playground ${savePlay ? '有' : '无'}`, pairsOk && panelsOk && faultsOk && savePlay));
  }

  /* 26. 可见浮层已由皮肤驱动求解（对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知） */
  {
    const sels = [
      '[data-m-dialog] [data-part="content"]',
      '[data-m-menu] [data-part="content"]',
      '[data-m-select] [data-part="content"]',
      '[data-m-popover] [data-part="content"]',
      '[data-m-tooltip] [data-part="content"]',
      '.m-toast__inner',
    ];
    const KINDS = ['dialog', 'menu', 'select', 'popover', 'tooltip', 'toast'];
    const overlays = all(sels.join(', ')).filter(el => {
      if (el.hidden) return false;
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    });
    const bad = overlays.filter(el => {
      if (!KINDS.includes(el.dataset.mSkinKind)) return true;
      if (el.dataset.mSolved === 'fail') return true;
      if (!(parseFloat(el.dataset.mSkinRatio || '0') >= 4.5)) return true;
      const need = ['--m-skin-bg', '--m-skin-fg', '--md-sys-color-on-surface', '--md-sys-color-primary'];
      return need.some(p => !el.style.getPropertyValue(p).trim());
    });
    items.push(check('overlay-contrast', '可见浮层（对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知）已求解且对比度 ≥ 4.5', `${overlays.length} 个可见浮层 · 未求解或未达标 ${bad.length} 个`, bad.length === 0));
  }

  const passed = items.filter(i => i.pass).length;
  return { total: items.length, passed, failed: items.filter(i => !i.pass), items };
}
