/* Monet UI Kit · 标准件行为层
   原则：DOM 与样式归你（原生 HTML + CSS 变量），难写的键盘 / 焦点 / 定位逻辑交给 Zag 状态机。 */
import { VanillaMachine, normalizeProps, spreadProps } from '@zag-js/vanilla';
import * as accordion from '@zag-js/accordion';
import * as combobox from '@zag-js/combobox';
import * as dialog from '@zag-js/dialog';
import * as menu from '@zag-js/menu';
import * as popover from '@zag-js/popover';
import * as select from '@zag-js/select';
import * as tabs from '@zag-js/tabs';
import * as tooltip from '@zag-js/tooltip';
import * as toast from '@zag-js/toast';

export const VARIANTS = ['filled', 'tonal', 'outlined', 'text', 'danger'];
export const SIZES = ['sm', 'md', 'lg'];

const ICONS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'upload': '<path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  copy: '<rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  bell: '<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
  'bell-off': '<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M8.7 3A6 6 0 0 1 18 8c0 1.8.2 3.2.6 4.3M17 17H4a1 1 0 0 1-.7-1.7C4.6 14 6 12.5 6 8c0-.7.1-1.3.3-1.9M10.3 21a2 2 0 0 0 3.4 0M2 2l20 20"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'circle-x': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
};

let uidSeq = 0;
const uid = prefix => `${prefix}-${++uidSeq}`;
const part = (root, name) => root.querySelector(`[data-part="${name}"]`);
/* 浮层开合 / 通知增减时通知皮肤驱动重算（皮肤驱动监听 m-overlay-change；不用全页 MutationObserver，避免报告弹窗自激） */
function notifyOverlay() {
  document.dispatchEvent(new CustomEvent('m-overlay-change'));
}

export function hydrateIcons(scope = document) {
  scope.querySelectorAll('[data-m-icon]').forEach(el => {
    const key = el.dataset.mIcon;
    if (!ICONS[key]) return;
    if (el.dataset.mIconReady === key) return;
    el.classList.add('m-icon');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${ICONS[key]}</svg>`;
    el.dataset.mIconReady = key;
  });
}

/* ---------- 新标准件水合：提示 / 状态块 / 字段 aria / 保存四态 ---------- */

const ALERT_TONES = ['info', 'success', 'warning', 'error'];
const ALERT_ICON = { info: 'info', success: 'circle-check', warning: 'alert', error: 'circle-x' };
const EMPTY_KINDS = ['first', 'no-result', 'cleared', 'forbidden'];
const SAVE_STATES = ['dirty', 'saving', 'saved', 'error'];
const SAVE_LABEL = { dirty: '未保存', saving: '保存中…', saved: '已保存于 {time}', error: '保存失败' };
const SAVE_CLASS = { dirty: 'Dirty', saving: 'Saving', saved: 'Saved', error: 'Error' };

const pad2 = n => String(n).padStart(2, '0');
const clockHM = () => {
  const d = new Date();
  return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
};
const escText = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ensureIconClass = el => { if (!el.classList.contains('m-icon')) el.classList.add('m-icon'); };

export function hydrateAlerts(scope = document) {
  scope.querySelectorAll('.m-alert').forEach(el => {
    const tone = ALERT_TONES.includes(el.dataset.tone) ? el.dataset.tone : 'info';
    if (el.dataset.tone !== tone) el.dataset.tone = tone;
    if (!el.dataset.layout) el.dataset.layout = 'inline';
    const role = tone === 'warning' || tone === 'error' ? 'alert' : 'status';
    if (el.getAttribute('role') !== role) el.setAttribute('role', role);
    const icon = el.querySelector('.m-alert__icon');
    if (icon) {
      ensureIconClass(icon);
      if (!icon.dataset.mIcon) icon.dataset.mIcon = ALERT_ICON[tone];
    }
  });
  hydrateIcons(scope);
}

export function hydrateStateBlocks(scope = document) {
  scope.querySelectorAll('.m-empty').forEach(el => {
    const kind = EMPTY_KINDS.includes(el.dataset.kind) ? el.dataset.kind : 'first';
    if (el.dataset.kind !== kind) el.dataset.kind = kind;
    const icon = el.querySelector('.m-empty__icon');
    if (icon) {
      ensureIconClass(icon);
      if (!icon.dataset.mIcon) icon.dataset.mIcon = kind === 'forbidden' ? 'lock' : 'inbox';
    }
  });
  scope.querySelectorAll('.m-skeleton').forEach(el => {
    if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
  });
  scope.querySelectorAll('.m-error').forEach(el => {
    if (el.getAttribute('role') !== 'alert') el.setAttribute('role', 'alert');
    const title = el.querySelector('.m-error__title');
    if (title) {
      if (!title.id) title.id = uid('m-error-title');
      if (!el.hasAttribute('aria-labelledby')) el.setAttribute('aria-labelledby', title.id);
    }
    const icon = el.querySelector('.m-error__icon');
    if (icon) {
      ensureIconClass(icon);
      if (!icon.dataset.mIcon) icon.dataset.mIcon = 'alert';
    }
  });
  hydrateIcons(scope);
}

/* 字段：helper 自动配 id 并写进 aria-describedby；data-invalid ↔ aria-invalid 双向同步 */
export function bindFieldA11y(scope = document) {
  scope.querySelectorAll('.m-field').forEach(field => {
    const input = field.querySelector('.m-field__input');
    if (!input) return;
    const helper = field.querySelector('.m-field__helper');
    if (helper) {
      if (!helper.id) helper.id = uid('m-fh');
      const ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      if (!ids.includes(helper.id)) {
        ids.push(helper.id);
        input.setAttribute('aria-describedby', ids.join(' '));
      }
    }
    const sync = () => {
      if (field.hasAttribute('data-invalid')) {
        if (input.getAttribute('aria-invalid') !== 'true') input.setAttribute('aria-invalid', 'true');
      } else if (input.hasAttribute('aria-invalid')) {
        input.removeAttribute('aria-invalid');
      }
    };
    sync();
    if (!field.__mFieldObs) {
      field.__mFieldObs = new MutationObserver(sync);
      field.__mFieldObs.observe(field, { attributes: true, attributeFilter: ['data-invalid'] });
    }
  });
}

function renderSave(el) {
  const state = SAVE_STATES.includes(el.dataset.state) ? el.dataset.state : 'dirty';
  if (el.dataset.state !== state) el.dataset.state = state;
  if (el.getAttribute('role') !== 'status') el.setAttribute('role', 'status');
  if (el.getAttribute('aria-live') !== 'polite') el.setAttribute('aria-live', 'polite');
  if (el.getAttribute('aria-atomic') !== 'true') el.setAttribute('aria-atomic', 'true');
  let at = '';
  if (state === 'saved') {
    if (!el.__mSavedAt) el.__mSavedAt = clockHM();
    at = el.dataset.savedAt || el.__mSavedAt;
  }
  const tpl = el.dataset['label' + SAVE_CLASS[state]] || SAVE_LABEL[state];
  const text = tpl.replace('{time}', at);
  const sig = state + '|' + text;
  if (el.__mSaveSig === sig) return;
  el.__mSaveSig = sig;
  const icon = state === 'dirty'
    ? '<span class="m-save__dot" aria-hidden="true"></span>'
    : state === 'saving'
      ? '<span class="m-save__spinner" aria-hidden="true"></span>'
      : `<span class="m-save__icon" data-m-icon="${state === 'saved' ? 'check' : 'alert'}"></span>`;
  const retry = state === 'error'
    ? '<button type="button" class="m-btn m-save__retry" data-variant="text" data-size="sm" data-m-save-retry>重试</button>'
    : '';
  el.innerHTML = `${icon}<span class="m-save__text">${escText(text)}</span>${retry}`;
  hydrateIcons(el);
}

export function hydrateSaves(scope = document) {
  scope.querySelectorAll('[data-m-save]').forEach(el => {
    if (el.dataset.saveRev === undefined) el.dataset.saveRev = '0';
    if (!SAVE_STATES.includes(el.dataset.state)) el.dataset.state = 'dirty';
    renderSave(el);
  });
}

/* 保存四态 API：saving / dirty 会换 rev（作废在途请求）；saved / error 带旧 rev 一律丢弃 */
export function setSaveState(el, state, opts = {}) {
  if (!el || !SAVE_STATES.includes(state)) {
    return { applied: false, rev: el ? +(el.dataset.saveRev || 0) : 0 };
  }
  let rev = +(el.dataset.saveRev || 0);
  if (opts.rev != null && +opts.rev !== rev) return { applied: false, rev };
  if (state === 'saving' || state === 'dirty') {
    rev += 1;
    el.dataset.saveRev = String(rev);
  }
  if (state === 'saved') el.dataset.savedAt = opts.at || clockHM();
  el.dataset.state = state;
  renderSave(el);
  return { applied: true, rev };
}

function bindSliders(scope) {
  scope.querySelectorAll('input[type="range"][data-m-slider]').forEach(inp => {
    if (inp.dataset.mReady) return;
    inp.dataset.mReady = '1';
    const sync = () => {
      const min = inp.min === '' ? 0 : +inp.min;
      const max = inp.max === '' ? 100 : +inp.max;
      const v = +inp.value;
      const pct = max === min ? 0 : ((v - min) / (max - min)) * 100;
      inp.style.setProperty('--m-fill', pct.toFixed(1) + '%');
      const out = inp.closest('.m-slider')?.querySelector('[data-m-slider-output]');
      if (out) {
        const digits = +(inp.dataset.decimals ?? 0);
        const sign = inp.dataset.sign === 'true' && v > 0 ? '+' : '';
        out.textContent = sign + v.toFixed(digits) + (inp.dataset.suffix || '');
      }
    };
    inp.addEventListener('input', sync);
    sync();
  });
}

function bindDialogs(scope) {
  scope.querySelectorAll('[data-m-dialog]').forEach(root => {
    if (root.dataset.mReady) return;
    root.dataset.mReady = '1';
    const el = {
      backdrop: part(root, 'backdrop'),
      positioner: part(root, 'positioner'),
      content: part(root, 'content'),
      title: part(root, 'title'),
      description: part(root, 'description'),
      close: part(root, 'close-trigger'),
    };
    const machine = new VanillaMachine(dialog.machine, { id: root.id || uid('dialog') });
    let api;
    let shown = false;
    const render = () => {
      api = dialog.connect(machine.service, normalizeProps);
      if (el.backdrop) spreadProps(el.backdrop, api.getBackdropProps());
      if (el.positioner) spreadProps(el.positioner, api.getPositionerProps());
      spreadProps(el.content, api.getContentProps());
      if (el.title) spreadProps(el.title, api.getTitleProps());
      if (el.description) spreadProps(el.description, api.getDescriptionProps());
      if (el.close) spreadProps(el.close, api.getCloseTriggerProps());
      root.dataset.state = api.open ? 'open' : 'closed';
      const anyOpen = !!document.querySelector('[data-m-dialog][data-state="open"]');
      document.documentElement.classList.toggle('m-modal-open', anyOpen);
      const now = api.open;
      if (now !== shown) { shown = now; notifyOverlay(); }
    };
    machine.start();
    machine.subscribe(render);
    render();
    root.querySelectorAll('[data-m-dialog-close]').forEach(b => {
      b.addEventListener('click', () => api.setOpen(false));
    });
    root.querySelectorAll('[data-m-dialog-confirm]').forEach(b => {
      b.addEventListener('click', () => {
        root.dispatchEvent(new CustomEvent('m-confirm', { bubbles: true }));
        api.setOpen(false);
      });
    });
    root.__kit = {
      open(opener) {
        machine.updateProps({ finalFocusEl: opener ? () => opener : undefined });
        api.setOpen(true);
      },
      close: () => api.setOpen(false),
    };
  });
}

function bindMenus(scope) {
  scope.querySelectorAll('[data-m-menu]').forEach(root => {
    if (root.dataset.mReady) return;
    root.dataset.mReady = '1';
    const trigger = part(root, 'trigger');
    const positioner = part(root, 'positioner');
    const content = part(root, 'content');
    const items = [...root.querySelectorAll('[data-part="item"]')].map(node => ({
      node,
      value: node.dataset.value || '',
      disabled: node.hasAttribute('data-disabled'),
    }));
    const separators = [...root.querySelectorAll('[data-part="separator"]')];
    const machine = new VanillaMachine(menu.machine, {
      id: uid('menu'),
      positioning: { placement: root.dataset.placement || 'bottom-start', gutter: 6 },
      onSelect: details => {
        root.dispatchEvent(new CustomEvent('m-select', { detail: { value: details.value }, bubbles: true }));
      },
    });
    let api;
    let shown = false;
    const render = () => {
      api = menu.connect(machine.service, normalizeProps);
      if (trigger) spreadProps(trigger, api.getTriggerProps());
      if (positioner) spreadProps(positioner, api.getPositionerProps());
      spreadProps(content, api.getContentProps());
      items.forEach(({ node, value, disabled }) => {
        spreadProps(node, api.getItemProps({ value, disabled }));
      });
      separators.forEach(node => spreadProps(node, api.getSeparatorProps()));
      const now = !content.hidden;
      if (now !== shown) { shown = now; notifyOverlay(); }
    };
    machine.start();
    machine.subscribe(render);
    render();
    root.__kit = { open: () => api.setOpen(true), close: () => api.setOpen(false) };
  });
}

function bindSelects(scope) {
  scope.querySelectorAll('[data-m-select]').forEach(root => {
    if (root.dataset.mReady) return;
    root.dataset.mReady = '1';
    const label = part(root, 'label');
    const trigger = part(root, 'trigger');
    const valueText = part(root, 'value-text');
    const indicator = part(root, 'indicator');
    const positioner = part(root, 'positioner');
    const content = part(root, 'content');
    const list = part(root, 'list');
    const options = [...root.querySelectorAll('[data-part="item"]')].map(node => {
      const item = {
        value: node.dataset.value || '',
        label: (node.dataset.label || node.textContent || '').trim(),
        disabled: node.hasAttribute('data-disabled'),
      };
      return { node, item };
    });
    const coll = select.collection({
      items: options.map(o => o.item),
      itemToValue: item => item.value,
      itemToString: item => item.label,
      isItemDisabled: item => !!item.disabled,
    });
    const machine = new VanillaMachine(select.machine, {
      id: root.dataset.id || uid('select'),
      collection: coll,
      ...(root.dataset.defaultValue ? { defaultValue: [root.dataset.defaultValue] } : {}),
      positioning: { placement: root.dataset.placement || 'bottom-start', gutter: 6, sameWidth: true },
      onValueChange: details => {
        root.dispatchEvent(new CustomEvent('m-change', { detail: { value: details.value }, bubbles: true }));
      },
    });
    let api;
    let shown = false;
    const render = () => {
      api = select.connect(machine.service, normalizeProps);
      spreadProps(root, api.getRootProps());
      if (label) spreadProps(label, api.getLabelProps());
      spreadProps(trigger, api.getTriggerProps());
      if (indicator) spreadProps(indicator, api.getIndicatorProps());
      if (valueText) {
        spreadProps(valueText, api.getValueTextProps());
        valueText.textContent = api.valueAsString || root.dataset.placeholder || '请选择';
      }
      if (positioner) spreadProps(positioner, api.getPositionerProps());
      spreadProps(content, api.getContentProps());
      if (list) spreadProps(list, api.getListProps());
      options.forEach(({ node, item }) => {
        spreadProps(node, api.getItemProps({ item }));
        const text = node.querySelector('[data-part="item-text"]');
        if (text) spreadProps(text, api.getItemTextProps({ item }));
        const ind = node.querySelector('[data-part="item-indicator"]');
        if (ind) spreadProps(ind, api.getItemIndicatorProps({ item }));
      });
      const now = !content.hidden;
      if (now !== shown) { shown = now; notifyOverlay(); }
    };
    machine.start();
    machine.subscribe(render);
    render();
    root.__kit = {
      open: () => api.setOpen(true),
      close: () => api.setOpen(false),
      setValue: value => api.setValue([value]),
    };
  });
}

function bindTabs(scope) {
  scope.querySelectorAll('[data-m-tabs]').forEach(root => {
    if (root.dataset.mReady) return;
    root.dataset.mReady = '1';
    const list = part(root, 'list');
    const triggers = [...root.querySelectorAll('[data-part="trigger"]')].map(node => ({
      node,
      value: node.dataset.value,
    }));
    const panels = [...root.querySelectorAll('[data-part="content"]')].map(node => ({
      node,
      value: node.dataset.value,
    }));
    const machine = new VanillaMachine(tabs.machine, {
      id: uid('tabs'),
      defaultValue: root.dataset.defaultValue || triggers[0]?.value,
      onValueChange: details => {
        root.dispatchEvent(new CustomEvent('m-change', { detail: details, bubbles: true }));
      },
    });
    let api;
    const render = () => {
      api = tabs.connect(machine.service, normalizeProps);
      if (list) spreadProps(list, api.getListProps());
      triggers.forEach(({ node, value }) => spreadProps(node, api.getTriggerProps({ value })));
      panels.forEach(({ node, value }) => spreadProps(node, api.getContentProps({ value })));
    };
    machine.start();
    machine.subscribe(render);
    render();
    root.__kit = { setValue: value => api.setValue(value) };
  });
}

function bindTooltips(scope) {
  scope.querySelectorAll('[data-m-tooltip]').forEach(root => {
    if (root.dataset.mReady) return;
    root.dataset.mReady = '1';
    const trigger = part(root, 'trigger');
    const positioner = part(root, 'positioner');
    const content = part(root, 'content');
    const machine = new VanillaMachine(tooltip.machine, {
      id: uid('tooltip'),
      openDelay: +(root.dataset.openDelay || 240),
      closeDelay: +(root.dataset.closeDelay || 80),
      positioning: { placement: root.dataset.placement || 'top', gutter: 8 },
    });
    let api;
    let shown = false;
    const render = () => {
      api = tooltip.connect(machine.service, normalizeProps);
      if (trigger) spreadProps(trigger, api.getTriggerProps());
      if (positioner) spreadProps(positioner, api.getPositionerProps());
      spreadProps(content, api.getContentProps());
      const now = !content.hidden;
      if (now !== shown) { shown = now; notifyOverlay(); }
    };
    machine.start();
    machine.subscribe(render);
    render();
    root.__kit = { machine, setOpen: v => api.setOpen(v) };
  });
}

function bindPopovers(scope) {
  scope.querySelectorAll('[data-m-popover]').forEach(root => {
    if (root.dataset.mReady) return;
    root.dataset.mReady = '1';
    const trigger = part(root, 'trigger');
    const positioner = part(root, 'positioner');
    const content = part(root, 'content');
    const title = part(root, 'title');
    const description = part(root, 'description');
    const close = part(root, 'close-trigger');
    const arrow = part(root, 'arrow');
    const arrowTip = root.querySelector('[data-part="arrow-tip"]');
    const machine = new VanillaMachine(popover.machine, {
      id: uid('popover'),
      modal: false,
      portalled: false,
      autoFocus: true,
      restoreFocus: true,
      closeOnInteractOutside: true,
      closeOnEscape: true,
      translations: { closeTriggerLabel: '关闭' },
      positioning: { placement: root.dataset.placement || 'bottom', gutter: 10 },
    });
    let api;
    let shown = false;
    const render = () => {
      api = popover.connect(machine.service, normalizeProps);
      if (trigger) spreadProps(trigger, api.getTriggerProps());
      if (positioner) spreadProps(positioner, api.getPositionerProps());
      spreadProps(content, api.getContentProps());
      if (title) spreadProps(title, api.getTitleProps());
      if (description) spreadProps(description, api.getDescriptionProps());
      if (arrow) spreadProps(arrow, api.getArrowProps());
      if (arrowTip) spreadProps(arrowTip, api.getArrowTipProps());
      if (close) {
        spreadProps(close, api.getCloseTriggerProps());
        /* 有可见文字的关闭按钮：让可访问名称跟可见文案一致（取消），无文字时才用「关闭」 */
        const vis = (close.textContent || '').trim();
        if (vis) close.setAttribute('aria-label', vis);
      }
      root.dataset.state = api.open ? 'open' : 'closed';
      const now = !content.hidden;
      if (now !== shown) { shown = now; notifyOverlay(); }
    };
    machine.start();
    machine.subscribe(render);
    render();
    root.querySelectorAll('[data-m-popover-confirm]').forEach(b => {
      b.addEventListener('click', () => {
        root.dispatchEvent(new CustomEvent('m-confirm', { bubbles: true }));
        api.setOpen(false);
      });
    });
    root.__kit = {
      open: () => api.setOpen(true),
      close: () => api.setOpen(false),
      setOpen: v => api.setOpen(v),
    };
  });
}

const TOAST_TONE_MS = { info: 3000, success: 2600, warning: 4200, error: 5200 };
const TOAST_ACTION_MS = 6000;
const TOAST_MIN_MS = 1200;
const TOAST_MAX_MS = 12000;
const TOAST_MAX_VISIBLE = 3;
const TOAST_HISTORY_MAX = 60;

const toastKey = o => (o.action && o.action.label
  ? `action|${o.id}`
  : `${o.type || 'info'}|${o.title || ''}|${o.description ?? ''}`);

function createToasts() {
  /* 上限 3 张：超出进入 store 队列；任何通知都会在 ≤12 秒内消失（悬停/聚焦暂停计时，静音期间不弹出） */
  const store = toast.createStore({ placement: 'bottom-end', overlap: false, max: 3, gap: 10, offsets: '20px', duration: 3000 });
  const region = document.createElement('div');
  region.className = 'm-toaster';
  region.setAttribute('data-m-toaster', '');
  document.body.appendChild(region);

  const live = new Map();
  const recentKeys = new Map();
  /* AntD 式溢出：order 只记「创建顺序且仍在 store 里」的 id；满了就顶掉 order 最早的那个 */
  const order = [];
  let pushSeq = 0;
  /* 通知历史：被顶掉 / 静音期间 / 已关闭 / 已撤销都留一条，供「通知历史」回看与销项 */
  const history = [];
  const historyById = new Map();
  let gApi;
  let liveSig = '';
  const groupMachine = new VanillaMachine(toast.group.machine, { id: 'm-toaster', store });

  /* 暂时屏蔽（静音）：只活在内存里，到点自动恢复，并把被抑制的条数汇总成一张新通知 */
  let muteUntil = 0;
  let muteTimer = null;
  let suppressed = 0;
  const isMuted = () => Date.now() < muteUntil;

  const nextId = () => 'toast:' + Date.now().toString(36) + '-' + (++pushSeq);

  function emitHistory() {
    document.dispatchEvent(new CustomEvent('m-toast-history', {
      detail: { entries: historyEntries(), pending: pendingCount() },
    }));
  }

  function pendingCount() {
    return history.filter(h => !h.done && (h.outcome === 'evicted' || h.outcome === 'muted' || h.tone === 'error')).length;
  }

  function historyEntries() {
    return history.slice().reverse().map(h => ({ ...h }));
  }

  function trimHistory() {
    while (history.length > TOAST_HISTORY_MAX) {
      let idx = history.findIndex(h => h.done || h.outcome === 'closed' || h.outcome === 'action');
      if (idx < 0) idx = 0;
      const [gone] = history.splice(idx, 1);
      historyById.delete(gone.id);
    }
  }

  function logHistory(entry) {
    history.push(entry);
    historyById.set(entry.id, entry);
    trimHistory();
  }

  function markHistory(id, patch) {
    const h = historyById.get(id);
    if (!h) return;
    Object.assign(h, patch);
    emitHistory();
  }

  function setDone(id, done = true) {
    const h = historyById.get(id);
    if (!h) return false;
    h.done = !!done;
    emitHistory();
    return true;
  }

  function resolveAll() {
    let n = 0;
    for (const h of history) if (!h.done) { h.done = true; n++; }
    emitHistory();
    return n;
  }

  function clearResolved() {
    let n = 0;
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (h.done) { historyById.delete(h.id); history.splice(i, 1); n++; }
    }
    emitHistory();
    return n;
  }

  function emitMute() {
    document.dispatchEvent(new CustomEvent('m-toast-mute', {
      detail: { muted: isMuted(), until: muteUntil, suppressed },
    }));
  }

  function clearMuteTimer() {
    if (muteTimer) {
      clearTimeout(muteTimer);
      muteTimer = null;
    }
  }

  function unmute(source) {
    const wasMuted = isMuted();
    clearMuteTimer();
    muteUntil = 0;
    const n = suppressed;
    suppressed = 0;
    emitMute();
    if (wasMuted && n > 0 && source !== 'silent') {
      push({ title: '静音结束', description: `静音期间有 ${n} 条通知未显示。`, tone: 'info', duration: 3200 });
    }
  }

  function mute(ms = 60000) {
    const wait = Math.max(5000, Number(ms) || 60000);
    clearMuteTimer();
    muteUntil = Date.now() + wait;
    suppressed = 0;
    muteTimer = setTimeout(() => unmute('expired'), wait);
    emitMute();
  }

  function mountToast(item, index) {
    const key = toastKey(item);
    const el = document.createElement('div');
    el.className = 'm-toast';
    el.innerHTML = `
      <span class="m-toast__ghost" data-ghost="before"></span>
      <div class="m-toast__inner">
        <span class="m-toast__icon" data-m-icon="info"></span>
        <div class="m-toast__text">
          <p class="m-toast__title" data-part="title"></p>
          <p class="m-toast__desc" data-part="description"></p>
        </div>
        <button type="button" class="m-btn m-toast__action" data-variant="text" data-size="sm" data-part="action-trigger" hidden></button>
        <button type="button" class="m-icon-btn" data-part="close-trigger" data-size="sm" aria-label="关闭通知"><span class="m-icon" data-m-icon="x"></span></button>
      </div>
      <span class="m-toast__ghost" data-ghost="after"></span>`;
    hydrateIcons(el);
    const titleEl = el.querySelector('[data-part="title"]');
    const descEl = el.querySelector('[data-part="description"]');
    const closeEl = el.querySelector('[data-part="close-trigger"]');
    const actionEl = el.querySelector('[data-part="action-trigger"]');
    const ghostBefore = el.querySelector('[data-ghost="before"]');
    const ghostAfter = el.querySelector('[data-ghost="after"]');
    const iconEl = el.querySelector('.m-toast__icon');
    const action = item.action && item.action.label ? item.action : null;
    const machine = new VanillaMachine(toast.machine, { ...item, parent: groupMachine.service, index });
    let api;
    const render = () => {
      api = toast.connect(machine.service, normalizeProps);
      spreadProps(el, api.getRootProps());
      if (api.title) {
        spreadProps(titleEl, api.getTitleProps());
        if (titleEl.textContent !== String(api.title)) titleEl.textContent = api.title;
      }
      if (api.description) {
        spreadProps(descEl, api.getDescriptionProps());
        if (descEl.textContent !== String(api.description)) descEl.textContent = api.description;
        if (descEl.hidden) descEl.hidden = false;
      } else {
        if (!descEl.hidden) descEl.hidden = true;
        if (descEl.textContent) descEl.textContent = '';
      }
      spreadProps(closeEl, api.getCloseTriggerProps());
      if (action) {
        spreadProps(actionEl, api.getActionTriggerProps());
        if (actionEl.textContent !== String(action.label)) actionEl.textContent = action.label;
        if (actionEl.hidden) actionEl.hidden = false;
      } else if (!actionEl.hidden) {
        actionEl.hidden = true;
      }
      spreadProps(ghostBefore, api.getGhostBeforeProps());
      spreadProps(ghostAfter, api.getGhostAfterProps());
      const type = api.type || 'info';
      if (el.dataset.tone !== type) el.dataset.tone = type;
      const iconName = type === 'success' ? 'check' : type === 'error' || type === 'warning' ? 'alert' : 'info';
      if (iconEl.dataset.mIcon !== iconName) iconEl.dataset.mIcon = iconName;
      hydrateIcons(el);
    };
    machine.start();
    machine.subscribe(render);
    render();
    return { id: item.id, key, el, machine, index, render, stop: () => machine.stop() };
  }

  const itemSig = (item, index) => [item.paused ? 1 : 0, item.title || '', item.description ?? '', item.type || '', item.duration || 0, index].join('|');

  function sync() {
    gApi = toast.group.connect(groupMachine.service, normalizeProps);
    spreadProps(region, gApi.getGroupProps({ label: '通知' }));
    const list = gApi.getToasts();
    const seen = new Set();
    list.forEach((item, index) => {
      if (!item.id) return;
      seen.add(item.id);
      let rec = live.get(item.id);
      const sig = itemSig(item, index);
      if (!rec) {
        rec = mountToast(item, index);
        rec.sig = sig;
        live.set(item.id, rec);
      } else if (rec.sig !== sig) {
        rec.sig = sig;
        rec.index = index;
        rec.machine.updateProps({ ...item, index, parent: groupMachine.service });
      }
      const current = region.children[index];
      if (current !== rec.el) region.insertBefore(rec.el, current || null);
    });
    let historyDirty = false;
    for (const [id, rec] of [...live]) {
      if (!seen.has(id)) {
        rec.stop();
        rec.el.remove();
        live.delete(id);
        const oi = order.indexOf(id);
        if (oi >= 0) order.splice(oi, 1);
        const h = historyById.get(id);
        if (h && h.outcome === 'shown') {
          h.outcome = 'closed';
          historyDirty = true;
        }
      }
    }
    if (historyDirty) emitHistory();
    /* 队列顺序 / 高度数组变化后，每张卡片都要重算 --offset / --index（否则新卡片会叠在同一行） */
    for (const rec of live.values()) rec.render();
    /* 通知增减时通知皮肤驱动重解（浮层求解） */
    const sig = [...live.keys()].join(',');
    if (sig !== liveSig) { liveSig = sig; notifyOverlay(); }
  }

  groupMachine.start();
  groupMachine.subscribe(sync);
  sync();

  function push(opts = {}) {
    const tone = TOAST_TONE_MS[opts.tone] !== undefined ? opts.tone : 'info';
    const title = opts.title || '提示';
    const description = opts.description ?? '';
    const hasAction = !!(opts.action && typeof opts.action === 'object' && opts.action.label);
    const plainKey = tone + '|' + title + '|' + description;

    if (isMuted()) {
      suppressed++;
      logHistory({ id: nextId(), ts: Date.now(), tone, title, description, outcome: 'muted', done: false });
      emitMute();
      emitHistory();
      return null;
    }
    /* 同一文案只留一张：600ms 内的同步连点先看 recentKeys（store 同步回推 live 可能晚一拍），之后看 live 里的同类卡片 */
    if (!hasAction) {
      const now = performance.now();
      for (const [k, v] of recentKeys) if (now - v.at > 2000) recentKeys.delete(k);
      const recent = recentKeys.get(plainKey);
      if (recent && now - recent.at < 600) return recent.id;
      for (const rec of live.values()) if (rec.key === plainKey) return rec.id;
    }

    /* AntD 式溢出：永远只留最新 3 张，满了先顶掉最早一张（不排队，新通知立刻上屏）；被顶掉的记入历史待销项 */
    while (order.length >= TOAST_MAX_VISIBLE) {
      const victimId = order.shift();
      const hv = historyById.get(victimId);
      if (hv && hv.outcome === 'shown') hv.outcome = 'evicted';
      try { store.remove(victimId); } catch (e) { /* 已不存在的 id 直接忽略 */ }
    }

    const id = nextId();
    const fallback = hasAction ? TOAST_ACTION_MS : TOAST_TONE_MS[tone];
    const requested = Number(opts.duration);
    const duration = Math.min(TOAST_MAX_MS, Math.max(TOAST_MIN_MS, Number.isFinite(requested) && requested > 0 ? requested : fallback));
    const data = { id, title, description, type: tone, duration, closable: true };
    if (hasAction) {
      const userClick = opts.action.onClick;
      data.action = {
        label: opts.action.label,
        onClick: () => {
          markHistory(id, { outcome: 'action', done: true });
          if (typeof userClick === 'function') userClick();
        },
      };
    }
    logHistory({ id, ts: Date.now(), tone, title, description, outcome: 'shown', done: false });
    const createdId = store.create(data);
    order.push(createdId);
    if (!hasAction) recentKeys.set(plainKey, { id: createdId, at: performance.now() });
    emitHistory();
    return createdId;
  }

  return {
    push, mute, unmute: () => unmute('manual'), isMuted,
    history: historyEntries,
    pending: pendingCount,
    setDone, resolveAll, clearResolved,
  };
}

const registry = { toast: null, toastApi: null };

function ensureToasts() {
  if (!registry.toastApi) {
    registry.toastApi = createToasts();
    registry.toast = registry.toastApi.push;
  }
  return registry.toastApi;
}

/* M6：多行文本计数器（data-m-textarea-count = 上限；计数写进所在 .m-field 的 .m-textarea-count） */
/* ---------------- M7：Combobox（可搜索下拉；Zag combobox 状态机） ----------------
   选项写在 DOM：.m-combobox__item[data-value]（label 取 .m-combobox__item-text 文本）。
   Kit 建初始 collection；输入时 Kit 自己过滤 DOM（隐藏不匹配项）并 updateProps 换 collection
   （machine 内 31 处经 prop("collection") 读取，动态换集合成立）。
   选择 = 点击选项或 Enter（autohighlight 高亮项）；两种路径都冒泡 m-change { value }。 */
function bindComboboxes(scope) {
  (scope || document).querySelectorAll('[data-m-combobox]').forEach(root => {
    if (root.__kit) return;
    root.__kit = true;
    const input = root.querySelector('[data-part="input"]');
    const list = root.querySelector('[data-part="list"]');
    const items = Array.from(root.querySelectorAll('.m-combobox__item'));
    const labelOf = el => (el.querySelector('[data-part="item-text"]') || el).textContent.trim();
    const allItems = items.map(el => labelOf(el));
    const machine = new VanillaMachine(combobox.machine, {
      id: root.id || uid('combobox'),
      collection: combobox.collection({ items: allItems }),
      inputBehavior: 'autohighlight',
      openOnClick: true,
      closeOnSelect: true,
    });
    machine.start();
    let api;
    const itemsRender = () => {
      items.forEach(el => {
        const label = labelOf(el);
        spreadProps(el, api.getItemProps({ item: label }));
        const text = el.querySelector('[data-part="item-text"]');
        if (text) spreadProps(text, api.getItemTextProps({ item: label }));
      });
    };
    const filter = () => {
      const q = (input.value || '').trim().toLowerCase();
      const visible = allItems.filter(v => v.toLowerCase().includes(q));
      items.forEach(el => { el.hidden = visible.indexOf(labelOf(el)) < 0; });
      machine.updateProps({ collection: combobox.collection({ items: visible }) });
      api.render && api.render();
      itemsRender();
      const emptyEl = root.querySelector('.m-combobox__empty');
      if (emptyEl) emptyEl.hidden = visible.length > 0;
    };
    const render = () => {
      api = combobox.connect(machine.service, normalizeProps);
      const pos = root.querySelector('[data-part="positioner"]');
      const content = root.querySelector('[data-part="content"]');
      if (input) spreadProps(input, api.getInputProps());
      const clear = root.querySelector('[data-part="clear-trigger"]');
      if (clear) spreadProps(clear, api.getClearTriggerProps());
      if (pos) spreadProps(pos, api.getPositionerProps());
      if (content) spreadProps(content, api.getContentProps());
      itemsRender();
    };
    render();
    machine.subscribe(render);
    if (input) input.addEventListener('input', filter);
    const clearBtn = root.querySelector('[data-part="clear-trigger"]');
    if (clearBtn) clearBtn.addEventListener('click', () => setTimeout(filter, 30));
    const emit = value => root.dispatchEvent(new CustomEvent('m-change', { bubbles: true, detail: { value } }));
    if (input) input.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter') return;
      const hl = root.querySelector('.m-combobox__item[data-highlighted]');
      if (hl) emit(hl.dataset.value || labelOf(hl));
    });
    if (list) list.addEventListener('click', ev => {
      const it = ev.target.closest('.m-combobox__item');
      if (it) emit(it.dataset.value || labelOf(it));
    });
  });
}

/* ---------------- M7：Accordion（折叠面板；Zag accordion 状态机；data-multiple 多开） ---------------- */
function bindAccordions(scope) {
  (scope || document).querySelectorAll('[data-m-accordion]').forEach(root => {
    if (root.__kit) return;
    root.__kit = true;
    const items = Array.from(root.querySelectorAll('.m-acc-item'));
    const machine = new VanillaMachine(accordion.machine, {
      id: root.id || uid('accordion'),
      multiple: root.hasAttribute('data-multiple'),
      value: [],
      // zag bindable 受控模式：内部 set 会经 onValueChange 通知宿主，宿主回写 props 才生效
      // （vanilla 循环 = zag-react 的 setState 等价物；实测受控 value 不回写会吞掉全部状态变更）
      onValueChange(e) {
        window.__accDbg = (window.__accDbg || []).concat(JSON.stringify(e && e.value));
        machine.updateProps({ value: e.value });
      },
    });
    machine.start();
    let api;
    const render = () => {
      api = accordion.connect(machine.service, normalizeProps);
      items.forEach(el => {
        const value = el.dataset.value || String(items.indexOf(el));
        spreadProps(el, api.getItemProps({ value }));
        const trigger = el.querySelector('[data-part="item-trigger"]');
        if (trigger) {
          spreadProps(trigger, api.getItemTriggerProps({ value }));
          // zag connect 的 onClick 闭包快照 value 会与 connect 时机错位（实测 CLICK 事件 value=[] 导致永不展开），
          // 故点击改走 api.setValue（实测可靠），键盘 Enter/Space 走原生 button click 同样进此路径
          trigger.addEventListener('click', () => {
            const openNow = items.filter(it => it.dataset.state === 'open').map(it => it.dataset.value || String(items.indexOf(it)));
            const multiple = root.hasAttribute('data-multiple');
            let next;
            if (multiple) next = openNow.indexOf(value) >= 0 ? openNow.filter(v => v !== value) : openNow.concat(value);
            else next = openNow.indexOf(value) >= 0 ? [] : [value];
            window.__m7dbg = (window.__m7dbg || []).concat('setValue:' + JSON.stringify(next));
            api.setValue(next);
          });
        }
        const content = el.querySelector('[data-part="item-content"]');
        if (content) spreadProps(content, api.getItemContentProps({ value }));
        const ind = el.querySelector('[data-part="indicator"]');
        if (ind) spreadProps(ind, api.getItemIndicatorProps({ value }));
      });
    };
    machine.subscribe(render);
    render();
    root.__accApi = api;
  });
}

/* ---------------- M7：Drawer（侧滑面板；dialog 状态机侧锚变体） ---------------- */
function bindDrawers(scope) {
  (scope || document).querySelectorAll('[data-m-drawer]').forEach(root => {
    if (root.__kit) return;
    root.__kit = true;
    const machine = new VanillaMachine(dialog.machine, { id: root.id || uid('drawer') });
    machine.start();
    let api;
    const pos = root.querySelector('[data-part="positioner"]');
    const content = root.querySelector('[data-part="content"]');
    const render = () => {
      api = dialog.connect(machine.service, normalizeProps);
      const backdrop = root.querySelector('[data-part="backdrop"]');
      if (backdrop) spreadProps(backdrop, api.getBackdropProps());
      if (pos) spreadProps(pos, api.getPositionerProps());
      if (content) spreadProps(content, api.getContentProps());
      const title = root.querySelector('[data-part="title"]');
      if (title) spreadProps(title, api.getTitleProps());
      const desc = root.querySelector('[data-part="description"]');
      if (desc) spreadProps(desc, api.getDescriptionProps());
      const close = root.querySelector('[data-part="close-trigger"]');
      if (close) spreadProps(close, api.getCloseTriggerProps());
      root.dataset.state = api.open ? 'open' : 'closed';
    };
    machine.subscribe(render);
    render();
    root.__drawerApi = api;
  });
}

/* ---------------- M7：Upload（文件上传标准件；上传逻辑宿主接） ----------------
   文件清单由 Kit 维护（增/删/事件）；状态徽标由宿主按行改 data-status。 */
function fmtSize(n) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}

function bindUploads(scope) {
  (scope || document).querySelectorAll('[data-m-upload]').forEach(up => {
    if (up.__kit) return;
    up.__kit = true;
    const input = up.querySelector('input[type="file"]');
    const zone = up.querySelector('.m-upload__dropzone');
    const list = up.querySelector('.m-upload__list');
    if (!input || !list) return;
    const addFiles = files => {
      Array.from(files || []).forEach(f => {
        const li = document.createElement('li');
        li.className = 'm-upload__row';
        li.dataset.status = '待上传';
        li.innerHTML = '<span class="m-upload__name">' + esc(f.name) + '</span>' +
          '<span class="m-upload__size">' + esc(fmtSize(f.size)) + '</span>' +
          '<button type="button" class="m-icon-btn" data-size="sm" data-m-upload-remove aria-label="移除 ' + esc(f.name) + '"><span class="m-icon" data-m-icon="x"></span></button>';
        list.appendChild(li);
        hydrateIcons(list);
      });
      up.dispatchEvent(new CustomEvent('m-upload-files', { bubbles: true, detail: { files: getFiles() } }));
    };
    const getFiles = () => Array.from(list.querySelectorAll('.m-upload__row .m-upload__name')).map(el => el.textContent);
    if (input) input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });
    if (zone) {
      ['dragenter', 'dragover'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.setAttribute('data-dragover', ''); }));
      ['dragleave', 'drop'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.removeAttribute('data-dragover'); }));
      zone.addEventListener('drop', e => addFiles(e.dataTransfer && e.dataTransfer.files));
    }
    list.addEventListener('click', e => {
      const rm = e.target.closest('[data-m-upload-remove]');
      if (!rm) return;
      rm.closest('.m-upload__row').remove();
      up.dispatchEvent(new CustomEvent('m-upload-files', { bubbles: true, detail: { files: getFiles() } }));
    });
  });
}

/* ---------------- M7：FormErrorSummary（提交错误汇总；自动桥接 .m-field[data-invalid]） ---------------- */
function bindErrorSummaries(scope) {
  (scope || document).querySelectorAll('[data-m-error-summary]').forEach(sum => {
    if (sum.__kit) return;
    sum.__kit = true;
    const formSel = sum.dataset.mErrorSummary;
    const form = formSel ? document.querySelector(formSel) : sum.closest('form');
    const list = sum.querySelector('.m-error-summary__list');
    if (!form || !list) return;
    const rebuild = () => {
      const bad = Array.from(form.querySelectorAll('.m-field[data-invalid]'));
      list.innerHTML = bad.map(f => {
        const input = f.querySelector('.m-field__input');
        if (!input || !input.id) return '';
        const label = (f.querySelector('.m-field__label') || {}).textContent || input.name || '字段';
        const helper = (f.querySelector('.m-field__helper') || {}).textContent || '';
        return '<li><button type="button" data-m-error-focus="' + input.id + '">' + esc(label.trim()) + (helper ? '：' + esc(helper.trim()) : '') + '</button></li>';
      }).join('');
      sum.hidden = bad.length === 0;
    };
    form.addEventListener('input', rebuild);
    form.addEventListener('change', rebuild);
    list.addEventListener('click', e => {
      const btn = e.target.closest('[data-m-error-focus]');
      if (!btn) return;
      const input = document.getElementById(btn.dataset.mErrorFocus);
      if (input) { input.focus(); input.scrollIntoView({ block: 'center' }); }
    });
    rebuild();
  });
}

/* ---------------- M7：批量结果面板（成功/失败计数 + 只重试失败项事件） ---------------- */
function bindBatch(scope) {
  (scope || document).querySelectorAll('[data-m-batch]').forEach(b => {
    if (b.__kit) return;
    b.__kit = true;
    const list = b.querySelector('.m-batch__list');
    if (!list) return;
    const recount = () => {
      const rows = Array.from(list.querySelectorAll('li[data-status]'));
      const okN = rows.filter(r => r.dataset.status === 'ok').length;
      const failN = rows.filter(r => r.dataset.status === 'failed').length;
      const okEl = b.querySelector('.m-batch__ok-count');
      const failEl = b.querySelector('.m-batch__failed-count');
      if (okEl) okEl.textContent = String(okN);
      if (failEl) failEl.textContent = String(failN);
      const retry = b.querySelector('[data-m-retry-failed]');
      if (retry) retry.disabled = failN === 0;
    };
    new MutationObserver(recount).observe(list, { subtree: true, attributes: true, attributeFilter: ['data-status'], childList: true });
    b.addEventListener('click', e => {
      const btn = e.target.closest('[data-m-retry-failed]');
      if (!btn) return;
      const failed = Array.from(list.querySelectorAll('li[data-status="failed"]')).map(li => (li.querySelector('.m-batch__name') || {}).textContent || '');
      btn.dispatchEvent(new CustomEvent('m-retry-failed', { bubbles: true, detail: { failed } }));
    });
    recount();
  });
}
function bindTextareas(scope) {
  (scope || document).querySelectorAll('textarea[data-m-textarea-count]').forEach(ta => {
    if (ta.__kit) return;
    ta.__kit = true;
    const max = parseInt(ta.getAttribute('data-m-textarea-count'), 10) || 0;
    const counter = ta.closest('.m-field') && ta.closest('.m-field').querySelector('.m-textarea-count');
    if (!counter || !max) return;
    const update = () => { counter.textContent = ((ta.value || '').length) + ' / ' + max; };
    ta.addEventListener('input', update);
    update();
  });
}

/* M6：分页（prev/next 与页码按钮统一维护 aria-current；变化冒泡 m-change { page }） */
function bindPaginations(scope) {
  (scope || document).querySelectorAll('[data-m-pagination]').forEach(p => {
    if (p.__kit) return;
    p.__kit = true;
    const btns = Array.from(p.querySelectorAll('[data-page]'));
    const prev = p.querySelector('[data-page-prev]');
    const next = p.querySelector('[data-page-next]');
    const pages = btns.map(b => parseInt(b.dataset.page, 10)).filter(n => isFinite(n));
    // aria-current 只落在可见页码按钮上：max 取可见页码的最大值（data-max-pages 仅用于 info 文案）
    const max = pages.length ? Math.max.apply(null, pages) : (parseInt(p.dataset.maxPages || '0', 10) || 1);
    const current = () => {
      const on = p.querySelector('[aria-current="page"][data-page]');
      return on ? parseInt(on.dataset.page, 10) : (pages[0] || 1);
    };
    const setCurrent = page => {
      btns.forEach(b => {
        const on = parseInt(b.dataset.page, 10) === page;
        if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      });
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= max;
    };
    const emit = page => { p.dispatchEvent(new CustomEvent('m-change', { bubbles: true, detail: { page } })); };
    if (prev) prev.addEventListener('click', () => { const v = current() - 1; if (v >= 1) { setCurrent(v); emit(v); } });
    if (next) next.addEventListener('click', () => { const v = current() + 1; if (v <= max) { setCurrent(v); emit(v); } });
    btns.forEach(b => b.addEventListener('click', () => { const v = parseInt(b.dataset.page, 10); if (isFinite(v)) { setCurrent(v); emit(v); } }));
    setCurrent(current());
  });
}

const esc = s => String(s).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function ensureDelegation() {
  if (registry.delegated) return;
  registry.delegated = true;
  document.addEventListener('click', ev => {
    const opener = ev.target.closest('[data-m-dialog-open]');
    if (opener) {
      ev.preventDefault();
      api.openDialog(opener.dataset.mDialogOpen, opener);
    }
    const drawerOpener = ev.target.closest('[data-m-drawer-open]');
    if (drawerOpener) {
      ev.preventDefault();
      const dr = document.querySelector('[data-m-drawer="' + drawerOpener.dataset.mDrawerOpen + '"]');
      if (dr && dr.__drawerApi) dr.__drawerApi.setOpen(true);
    }
    const alertClose = ev.target.closest('[data-m-alert-close]');
    if (alertClose) {
      const alert = alertClose.closest('.m-alert');
      if (alert) {
        alert.hidden = true;
        alert.dispatchEvent(new CustomEvent('m-dismiss', { bubbles: true }));
      }
      return;
    }
    const retry = ev.target.closest('[data-m-retry]');
    if (retry) {
      const block = retry.closest('.m-error');
      if (block) block.dispatchEvent(new CustomEvent('m-retry', { bubbles: true, detail: { kind: block.dataset.errorKind || '' } }));
      return;
    }
    const saveRetry = ev.target.closest('[data-m-save-retry]');
    if (saveRetry) {
      const save = saveRetry.closest('[data-m-save]');
      if (save) save.dispatchEvent(new CustomEvent('m-save-retry', { bubbles: true }));
    }
  });
}

const api = {
  version: '0.7.0',
  start(scope = document) {
    hydrateIcons(scope);
    bindTextareas(scope);
    bindPaginations(scope);
    bindComboboxes(scope);
    bindAccordions(scope);
    bindDrawers(scope);
    bindUploads(scope);
    bindErrorSummaries(scope);
    bindBatch(scope);
    hydrateAlerts(scope);
    hydrateStateBlocks(scope);
    bindFieldA11y(scope);
    hydrateSaves(scope);
    bindSliders(scope);
    bindDialogs(scope);
    bindMenus(scope);
    bindSelects(scope);
    bindTabs(scope);
    bindTooltips(scope);
    bindPopovers(scope);
    ensureDelegation();
    ensureToasts();
  },
  hydrateIcons,
  hydrateAlerts,
  hydrateStateBlocks,
  bindFieldA11y,
  hydrateSaves,
  setSaveState,
  popover(scope) {
    let root;
    if (typeof scope === 'string') root = document.querySelector(scope);
    else if (scope && scope.hasAttribute && scope.hasAttribute('data-m-popover')) root = scope;
    else root = (scope || document).querySelector('[data-m-popover]');
    return root?.__kit;
  },
  openDialog(id, opener) {
    const root = document.getElementById(id);
    if (root?.__kit) root.__kit.open(opener || null);
  },
  toast(opts) {
    return ensureToasts().push(opts);
  },
  muteToasts(ms = 60000) {
    ensureToasts().mute(ms);
    return ms;
  },
  unmuteToasts() {
    if (registry.toastApi) registry.toastApi.unmute();
  },
  toastsMuted() {
    return registry.toastApi ? registry.toastApi.isMuted() : false;
  },
  toastHistory() {
    return { entries: ensureToasts().history(), pending: ensureToasts().pending() };
  },
  setToastDone(id, done = true) {
    return ensureToasts().setDone(id, done);
  },
  resolveAllToasts() {
    return ensureToasts().resolveAll();
  },
  clearResolvedToasts() {
    return ensureToasts().clearResolved();
  },
  dialog(id) {
    return document.getElementById(id)?.__kit;
  },
  menu(scope) {
    return (scope || document).querySelector('[data-m-menu]')?.__kit;
  },
  select(scope) {
    return (scope || document).querySelector('[data-m-select]')?.__kit;
  },
  tabs(scope) {
    return (scope || document).querySelector('[data-m-tabs]')?.__kit;
  },
};

export default api;
