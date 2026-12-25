/* 皮肤驱动运行时：把 core.js 的求解结果写回标准玻璃卡面
   流程：壁纸 + 面纱 + blur → 200×125 采样画布 → 视口内 .m-card 逐个采样 B → solveGlass →
        写 --m-skin-bg / --m-skin-border、局部 --md-sys-color-* 覆盖、data-m-solved* 标记 → 报告 + m-skin-report 事件。
   背板是 position:fixed 的壁纸，所以卡片滚过视口时背景在变：scroll / resize / 主题变化后按 rAF 重算视口附近的目标。 */
import {
  SAMPLE_W as SW, SAMPLE_H as SH, TARGET_CR, HOVER_LAYER,
  slotAlpha, solveGlass, sampleFromData, coverRect, contrast, mix, toHex, hexToRgb, rgba, pickReadable, pickPrimary,
  SECONDARY_TONES,
} from './core.js';

const TARGET_SELECTOR = '.m-card:not([data-skin="off"]):not([data-opaque])';
const NEAR_PAD = 96;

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

  function applyTokens(el, res, pal, light) {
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
    scope.querySelectorAll(selector).forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return;
      if (!(r.bottom > -NEAR_PAD && r.top < vh + NEAR_PAD)) return;
      const off = parseFloat(el.dataset.skinOffset || '0') || 0;
      const toneOff = parseFloat(el.dataset.skinTone || '0') || 0;
      const req = slotAlpha(st.alpha, off);
      const B = sampleFromData(sampleData, SW, SH, vw, vh, r, st.blur);
      const res = solveGlass(B, { baseAlpha: req, auto, toneOff, light, neutral: pal.neutral, toneOf: pal.toneOf });
      const meta = applyTokens(el, res, pal, light);
      items.push({
        name: targetName(el), id: el.id || '',
        ...meta,
        mode: res.mode, ratio: res.ratio, lifted: !!res.adjusted,
        alphaReq: req, alpha: res.alpha, tone: res.tone, toneOff,
        B: toHex(B), C: toHex(res.C),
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
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      cleanups.push(() => window.removeEventListener('scroll', onScroll));
      cleanups.push(() => window.removeEventListener('resize', onScroll));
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
