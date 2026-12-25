/* 皮肤驱动运行时：把 core.js 的求解结果写回标准玻璃面（卡面 + 浮层）
   卡面：壁纸 + 面纱 → 200×125 采样画布 → 视口内 .m-card 逐个采样 B → solveGlass → 写 --m-skin-* 与局部 --md-sys-color-*。
   浮层：对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知打开时，按「壁纸采样 B0 → 覆盖它的最上层卡面合成色 C →（对话框再叠 44% 遮罩）」
         合成背板 B（core.overlayBackdrop）→ 同一 solveGlass 求解（对话框 α .92、通知 α .93、菜单/选择器/气泡 α 1、工具提示 α 1 反相）。
   触发：scroll / resize / 主题变化 / 浮层开合与通知增减（kit 派发 m-overlay-change）后按 rAF 重算；报告走 m-skin-report。
   不做全页 MutationObserver：那会让报告弹窗重绘自身时触发重解，形成自激。 */
import {
  SAMPLE_W as SW, SAMPLE_H as SH, TARGET_CR, HOVER_LAYER, DIALOG_SCRIM_ALPHA,
  slotAlpha, solveGlass, sampleFromData, coverRect, contrast, mix, clamp, toHex, hexToRgb, rgba, pickReadable, pickPrimary,
  SECONDARY_TONES, overlayBackdrop,
} from './core.js';

const TARGET_SELECTOR = '.m-card:not([data-skin="off"]):not([data-opaque])';
const NEAR_PAD = 96;

/* 六类浮层：可见表面选择器、不透明度、是否反相（工具提示 = inverse surface） */
const OVERLAYS = [
  { kind: 'dialog', sel: '[data-m-dialog] [data-part="content"]', alpha: 0.92, scrim: DIALOG_SCRIM_ALPHA },
  { kind: 'menu', sel: '[data-m-menu] [data-part="content"]', alpha: 1 },
  { kind: 'select', sel: '[data-m-select] [data-part="content"]', alpha: 1 },
  { kind: 'popover', sel: '[data-m-popover] [data-part="content"]', alpha: 1 },
  { kind: 'tooltip', sel: '[data-m-tooltip] [data-part="content"]', alpha: 1, invert: true },
  { kind: 'toast', sel: '.m-toast__inner', alpha: 0.93 },
];
const OVERLAY_LABEL = { dialog: '浮层 · 对话框', menu: '浮层 · 菜单', select: '浮层 · 选择器', popover: '浮层 · 气泡', tooltip: '浮层 · 工具提示', toast: '浮层 · 通知' };

export function createSkin({ theme, canvas, scope = document, selector = TARGET_SELECTOR } = {}) {
  if (!canvas) throw new Error('createSkin: 需要一个壁纸 canvas');
  const sample = document.createElement('canvas');
  sample.width = SW;
  sample.height = SH;
  const sctx = sample.getContext('2d', { willReadFrequently: true });

  let sampleData = null;
  let sampleSig = '';
  let auto = true;
  let raf = 0;
  let started = false;
  let lastReport = { at: 0, auto, light: true, visible: 0, items: [], minRatio: null, lifted: 0, passed: 0, failed: 0 };
  const cleanups = [];

  /* 采样画布 = 壁纸（blur 后按 cover 缩放）+ 与 .m-scrim 同比例的背景色面纱 */
  function buildSample() {
    const st = theme.state;
    const vw = Math.max(1, window.innerWidth), vh = Math.max(1, window.innerHeight);
    const sig = [st.seed, st.style, st.dark, st.contrast, st.blur, theme.scrim(), canvas.dataset.wallRev || '0', canvas.width, canvas.height, vw, vh].join('|');
    if (sampleData && sig === sampleSig) return;
    sampleSig = sig;

    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalAlpha = 1;
    sctx.clearRect(0, 0, SW, SH);
    const blur = Math.max(0, +st.blur || 0);
    const k = SW / vw;
    sctx.filter = blur > 0 ? `blur(${(blur * k).toFixed(2)}px)` : 'none';
    if (canvas.width && canvas.height) {
      const r = coverRect(canvas.width, canvas.height, SW, SH);
      sctx.drawImage(canvas, r.sx, r.sy, r.sw, r.sh, 0, 0, SW, SH);
    }
    sctx.filter = 'none';
    const bg = hexToRgb(theme.roles.background || (st.dark ? '#141218' : '#fdf7ff'));
    sctx.globalAlpha = theme.scrim();
    sctx.fillStyle = `rgb(${bg.r},${bg.g},${bg.b})`;
    sctx.fillRect(0, 0, SW, SH);
    sctx.globalAlpha = 1;
    sampleData = sctx.getImageData(0, 0, SW, SH).data;
  }

  function targetName(el) {
    if (el.dataset.skinName) return el.dataset.skinName;
    const h = el.querySelector('.demo__title, .m-card__title, .contract__label, h2, h3');
    return (((h && h.textContent) || el.id || '卡片').trim().replace(/\s+/g, ' ')).slice(0, 28);
  }

  function overlayName(el, kind) {
    const label = OVERLAY_LABEL[kind] || kind;
    const h = el.querySelector('.m-dialog__title, .m-popover__title, .m-toast__title, [data-part="title"]');
    const s = h ? (h.textContent || '').trim().replace(/\s+/g, ' ') : '';
    return s ? `${label} · ${s.slice(0, 20)}` : label;
  }

  /* 写回同一套令牌 + data 标记；info = { B, kind }（B 为合成后的背板，kind 仅浮层有） */
  function applySolved(el, res, pal, light, info = {}) {
    const C = res.C;
    const fgHex = toHex(res.F);
    const sec = pickReadable(pal.neutralVariant, C, light ? SECONDARY_TONES.light : SECONDARY_TONES.dark);
    const prim = pickPrimary(pal.primary, C, { light });
    /* 主色阶够不到 4.5 时回退到求解好的 F（一定达标），并标记 primaryFallback 供报告与自检看见 */
    const primaryHex = prim.ok ? toHex(prim.rgb) : fgHex;
    const line = rgba(res.F, 0.16);
    const outline = rgba(res.F, 0.34);
    const bare = res.mode === 'bare';
    const st = el.style;
    st.setProperty('--m-skin-bg', bare ? 'transparent' : rgba(res.G, res.alpha));
    st.setProperty('--m-skin-border', bare ? 'transparent' : line);
    st.setProperty('--m-skin-fg', fgHex);
    st.setProperty('--m-hover-tint', theme.hoverTintCss());
    st.setProperty('--md-sys-color-on-surface', fgHex);
    st.setProperty('--md-sys-color-on-surface-variant', toHex(sec.rgb));
    st.setProperty('--md-sys-color-primary', primaryHex);
    st.setProperty('--md-sys-color-outline-variant', line);
    st.setProperty('--md-sys-color-outline', outline);

    const pass = res.ratio >= TARGET_CR;
    const status = bare ? (pass ? 'bare' : 'fail') : res.adjusted ? (pass ? 'lifted' : 'fail') : (pass ? 'ok' : 'fail');
    el.dataset.mSolved = status;
    el.dataset.mSkinRatio = res.ratio.toFixed(2);
    el.dataset.mSkinAlpha = `${(res.req ?? res.alpha).toFixed(2)}→${res.alpha.toFixed(2)}`;
    el.dataset.mSkinTone = String(res.tone);
    el.dataset.mSkinLifted = res.adjusted ? '1' : '0';
    el.dataset.mSkinPrimary = prim.ok ? 'ok' : 'fallback';
    el.dataset.mSkinC = toHex(C);
    if (info.B) el.dataset.mSkinB = toHex(info.B);
    if (info.kind) el.dataset.mSkinKind = info.kind;
    else if (el.dataset.mSkinKind) delete el.dataset.mSkinKind;

    const hoverBg = light
      ? mix({ r: 255, g: 255, b: 255 }, C, HOVER_LAYER)
      : mix({ r: 0, g: 0, b: 0 }, C, HOVER_LAYER);
    return {
      pass, status, fgHex, secHex: toHex(sec.rgb), secRatio: sec.ratio,
      primaryHex, primaryRatio: prim.ratio, primaryFallback: !prim.ok,
      hoverRatio: contrast(res.F, hoverBg),
    };
  }

  function solve() {
    raf = 0;
    const st = theme.state;
    const pal = theme.palette();
    const light = !st.dark;
    buildSample();
    const vw = Math.max(1, window.innerWidth), vh = Math.max(1, window.innerHeight);
    const items = [];

    /* 1) 卡面 */
    scope.querySelectorAll(selector).forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return;
      if (!(r.bottom > -NEAR_PAD && r.top < vh + NEAR_PAD)) return;
      const off = parseFloat(el.dataset.skinOffset || '0') || 0;
      const toneOff = parseFloat(el.dataset.skinTone || '0') || 0;
      const req = slotAlpha(st.alpha, off);
      const B = sampleFromData(sampleData, SW, SH, vw, vh, r, st.blur);
      const res = solveGlass(B, { baseAlpha: req, auto, toneOff, light, neutral: pal.neutral, toneOf: pal.toneOf });
      const meta = applySolved(el, res, pal, light, { B });
      /* 缓存合成色 C：浮层压在卡面上时，用它当背板层（displayed = mix(G, B, α) = C） */
      el.__mSkin = { C: res.C, mode: res.mode };
      items.push({
        name: targetName(el), id: el.id || '', kind: 'card', under: 'page',
        ...meta,
        mode: res.mode, ratio: res.ratio, lifted: !!res.adjusted,
        alphaReq: req, alpha: res.alpha, tone: res.tone, toneOff,
        B: toHex(B), C: toHex(res.C),
      });
    });

    /* 覆盖浮层中心点的最上层已求解卡面（只取非 bare 玻璃卡；DOM 顺序靠后者在上） */
    const coveringCard = rect => {
      const cx = clamp((rect.left + rect.right) / 2, 0, vw - 1);
      const cy = clamp((rect.top + rect.bottom) / 2, 0, vh - 1);
      let found = null;
      scope.querySelectorAll(selector).forEach(card => {
        const sk = card.__mSkin;
        if (!sk || sk.mode === 'bare') return;
        const rc = card.getBoundingClientRect();
        if (rc.width >= 8 && rc.height >= 8 && cx >= rc.left && cx <= rc.right && cy >= rc.top && cy <= rc.bottom) found = card;
      });
      return found;
    };

    /* 2) 浮层：只解当前可见的（hidden / 宽高为 0 的跳过） */
    const scrimRgb = hexToRgb(theme.roles.scrim || '#000000');
    OVERLAYS.forEach(cfg => {
      scope.querySelectorAll(cfg.sel).forEach(el => {
        if (el.hidden) return;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) return;
        if (!(r.bottom > -NEAR_PAD && r.top < vh + NEAR_PAD)) return;
        const effLight = cfg.invert ? !light : light;
        const B0 = sampleFromData(sampleData, SW, SH, vw, vh, r, st.blur);
        const layers = [];
        let under = 'page';
        const card = coveringCard(r);
        if (card) { layers.push({ rgb: card.__mSkin.C, alpha: 1 }); under = 'card'; }
        if (cfg.scrim) layers.push({ rgb: scrimRgb, alpha: cfg.scrim });
        const B = overlayBackdrop(B0, layers);
        const req = cfg.alpha;
        const res = solveGlass(B, { baseAlpha: req, auto, toneOff: 0, light: effLight, neutral: pal.neutral, toneOf: pal.toneOf });
        const meta = applySolved(el, res, pal, effLight, { B, kind: cfg.kind });
        items.push({
          name: overlayName(el, cfg.kind), id: el.id || '', kind: cfg.kind, under,
          scrim: cfg.scrim || 0, inverted: !!cfg.invert,
          ...meta,
          mode: res.mode, ratio: res.ratio, lifted: !!res.adjusted,
          alphaReq: req, alpha: res.alpha, tone: res.tone, toneOff: 0,
          B: toHex(B), C: toHex(res.C),
        });
      });
    });

    const ratios = items.map(i => i.ratio);
    lastReport = {
      at: Date.now(), auto, light, visible: items.length, items,
      minRatio: ratios.length ? Math.min(...ratios) : null,
      lifted: items.filter(i => i.lifted).length,
      passed: items.filter(i => i.pass).length,
      failed: items.filter(i => !i.pass).length,
    };
    document.dispatchEvent(new CustomEvent('m-skin-report', { detail: lastReport }));
    return lastReport;
  }

  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(solve);
  }

  return {
    start() {
      if (started) return;
      started = true;
      const onScroll = () => schedule();
      const onOverlay = () => schedule();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      document.addEventListener('m-overlay-change', onOverlay);
      cleanups.push(() => window.removeEventListener('scroll', onScroll));
      cleanups.push(() => window.removeEventListener('resize', onScroll));
      cleanups.push(() => document.removeEventListener('m-overlay-change', onOverlay));
      cleanups.push(theme.on(() => schedule()));
      solve();
    },
    stop() {
      cleanups.splice(0).forEach(fn => fn());
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      started = false;
    },
    solve,
    schedule,
    setAuto(v) {
      auto = !!v;
      return solve();
    },
    getAuto() { return auto; },
    report() { return lastReport; },
    selector,
  };
}
