/* Monet UI Kit · core.js —— 零 DOM 的求解核心
   语义与 monet-glass-shell/app.js 的 solveGlass / solveBare 保持一致：
   同一 TARGET_CR、同一 TONES / LIGHT_TONES 池、同一 want 公式、同一 0.05 步进抬升。
   不访问 window / document / MCU：neutral(tone)（中性色阶）与 toneOf(rgb)（HCT 明度）由调用方注入。 */

export const TARGET_CR = 4.5;
export const TONES = [15, 12, 18, 22, 26, 30, 34, 38, 42, 10, 46, 52, 58, 64, 70, 78];
export const LIGHT_TONES = [96, 94, 92, 90, 88, 86, 84, 80, 98, 76, 72, 68, 62];
export const SAMPLE_W = 200;
export const SAMPLE_H = 125;
/* 与 page.css 的 .m-scrim 保持一致：暗色 32% 背景色面纱，浅色 68% */
export const SCRIM_ALPHA = { dark: 0.32, light: 0.68 };
/* 对话框 backdrop 的遮罩浓度（kit.css：.m-dialog [data-part="backdrop"] 用 scrim 44%） */
export const DIALOG_SCRIM_ALPHA = 0.44;
export const HOVER_LAYER = 0.09;
export const SECONDARY_TONES = { dark: [90, 85, 80, 95, 75, 70, 99, 100], light: [25, 20, 30, 15, 35, 10, 40] };
export const PRIMARY_TONES = { dark: [80, 85, 90, 75, 95, 99, 100, 70], light: [40, 35, 45, 30, 50, 25, 20, 15] };

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
export const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
export const contrast = (a, b) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
export const argbToRgb = n => ({ r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 });
export const rgbToArgb = c => (0xff000000 | (Math.round(clamp(c.r, 0, 255)) << 16) | (Math.round(clamp(c.g, 0, 255)) << 8) | Math.round(clamp(c.b, 0, 255))) >>> 0;
export const toHex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const hexToRgb = h => {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
};
export const mix = (G, B, a) => ({ r: G.r * a + B.r * (1 - a), g: G.g * a + B.g * (1 - a), b: G.b * a + B.b * (1 - a) });
export const rgba = (c, a) => `rgba(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)},${(+a).toFixed(3)})`;

/* 偏移在 0/1 端点自动归零：拉到 100% 完全不透明，拉到 0% 全透 */
export function slotAlpha(userA, off) {
  const k = 4 * userA * (1 - userA);
  return clamp(userA + (off || 0) * k, 0, 1);
}

const fallbackToneOf = rgb => clamp(Math.round(100 * Math.pow(lum(rgb), 1 / 2.2)), 0, 100);

/* 零不透明度：没有底板，只有裸文字压在壁纸上，只能换前景色 */
export function solveBare(B, ctx) {
  const { neutral, toneOf = fallbackToneOf } = ctx;
  const bt = toneOf(B);
  const cands = bt > 50 ? [20, 10, 30, 15, 40, 50] : [95, 90, 99, 100, 80, 70];
  let best = null;
  for (const t of cands) {
    const F = neutral(t);
    const ratio = contrast(F, B);
    const r = { F, G: null, C: B, alpha: 0, tone: t, ratio, ok: ratio >= TARGET_CR, mode: 'bare', adjusted: false };
    if (r.ok) return r;
    if (!best || ratio > best.ratio) best = r;
  }
  return best;
}

/* 玻璃面求解：B 为采样到的背景合成色；返回 { F 前景, G 玻璃自身色, C 合成色, alpha, tone, ratio, ok, adjusted, mode, req?, want } */
export function solveGlass(B, opts) {
  const { baseAlpha, auto = true, toneOff = 0, light = false, neutral, toneOf = fallbackToneOf } = opts;
  if (baseAlpha < 0.02) return solveBare(B, { neutral, toneOf });

  const a0 = clamp(baseAlpha, 0, 1);
  const bt = toneOf(B);

  // 深色档：暗背景处略亮、亮背景处明显更暗；浅色档：暗背景处更白、亮背景处略灰
  const F = neutral(light ? 15 : 95);
  // 分区取色强度随不透明度衰减：全透看背景，不透明趋同统一基色
  const wBg = 1 - a0 * 0.8;
  const wantBg = light ? clamp(Math.round(bt) + 8, 86, 98) : clamp(Math.round(bt) + 8, 14, 34);
  const wantFlat = light ? 92 : 24;
  const tOff = light ? -(toneOff || 0) : (toneOff || 0);
  const want = clamp(Math.round(wantFlat + (wantBg - wantFlat) * wBg) + tOff, light ? 78 : 6, light ? 99 : 46);
  const pool = light ? LIGHT_TONES : TONES;
  const order = pool.slice().sort((x, y) => Math.abs(x - want) - Math.abs(y - want));
  const pushTone = light ? 96 : 15;

  for (const t of order) {
    const G = neutral(t);
    const C = mix(G, B, a0);
    const ratio = contrast(F, C);
    if (ratio >= TARGET_CR) return { F, G, C, alpha: a0, tone: t, ratio, ok: true, adjusted: false, want, mode: 'glass' };
  }

  // 用户给的不透明度不够 → 只有自动模式才允许抬，0.05 整数步进到 1.0
  if (auto) {
    const Gp = neutral(pushTone);
    for (let step = Math.floor(a0 * 20 + 1e-9) + 1; step <= 20; step++) {
      const a = step / 20;
      const C = mix(Gp, B, a);
      const ratio = contrast(F, C);
      if (ratio >= TARGET_CR) return { F, G: Gp, C, alpha: a, tone: pushTone, ratio, ok: true, adjusted: true, req: a0, want, mode: 'glass' };
    }
    const C = mix(Gp, B, 1);
    return { F, G: Gp, C, alpha: 1, tone: pushTone, ratio: contrast(F, C), ok: false, adjusted: true, req: a0, want, mode: 'glass' };
  }

  // 自动模式关闭：保持用户设定，如实标记未达标
  const t0 = order[0];
  const G0 = neutral(t0);
  const C0 = mix(G0, B, a0);
  return { F, G: G0, C: C0, alpha: a0, tone: t0, ratio: contrast(F, C0), ok: false, adjusted: false, want, mode: 'glass' };
}

/* 在一张 RGBA 采样数据上按矩形（视口 CSS px）取均值；pad = blur 半径，与求解语义一致 */
export function sampleFromData(data, sw, sh, viewW, viewH, rect, pad) {
  const sx = sw / Math.max(1, viewW);
  const sy = sh / Math.max(1, viewH);
  const x0 = clamp((rect.left - pad) * sx, 0, sw - 1);
  const x1 = clamp((rect.right + pad) * sx, 1, sw);
  const y0 = clamp((rect.top - pad) * sy, 0, sh - 1);
  const y1 = clamp((rect.bottom + pad) * sy, 1, sh);
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
    for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
      const i = (y * sw + x) * 4;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
    }
  }
  if (!n) return { r: 22, g: 18, b: 15 };
  return { r: r / n, g: g / n, b: b / n };
}

/* 浮层背板合成：从壁纸采样 B0 起，自下而上叠已知表面层（如被浮层盖住的卡面合成色 C、对话框遮罩 scrim），
   每层 { rgb, alpha }；alpha 缺失或 ≤0 的层跳过。返回叠加后的背景色（交给 solveGlass 当 B）。 */
export function overlayBackdrop(B0, layers = []) {
  let c = B0;
  for (const l of layers) {
    if (!l || !(l.alpha > 0)) continue;
    c = mix(l.rgb, c, clamp(l.alpha, 0, 1));
  }
  return c;
}

/* object-fit: cover 的源矩形（把壁纸画进采样画布用） */
export function coverRect(iw, ih, dw, dh) {
  const ir = iw / ih, dr = dw / dh;
  if (ir > dr) { const sw = ih * dr; return { sx: (iw - sw) / 2, sy: 0, sw, sh: ih }; }
  const sh = iw / dr; return { sx: 0, sy: (ih - sh) / 2, sw: iw, sh };
}

/* 从候选色阶里取第一个对比度 ≥ target 的；都不达标时返回对比度最高的（ok:false，调用方必须如实标记） */
export function pickReadable(toneFn, bg, candidates, target = TARGET_CR) {
  let best = null;
  for (const t of candidates) {
    const rgb = toneFn(t);
    const ratio = contrast(rgb, bg);
    if (!best || ratio > best.ratio) best = { rgb, tone: t, ratio, ok: ratio >= target };
    if (ratio >= target) return { rgb, tone: t, ratio, ok: true };
  }
  return best;
}

/* hover 叠加层：不再用 primary 往文字方向染色，而是用「远离文字」的中性色（深色面加黑、浅色面加白），
   这样任何文字在 hover 后对比度只会升不会降。kit.css 的 hover 规则消费 --m-hover-tint。 */
export function hoverComposite(bg, light) {
  return light ? mix({ r: 255, g: 255, b: 255 }, bg, HOVER_LAYER) : mix({ r: 0, g: 0, b: 0 }, bg, HOVER_LAYER);
}

/* 主色文字：在 C 上取第一个对比度 ≥ target 的色阶（先试主题方向，再试反相；都不达标时返回最好的，ok:false） */
export function pickPrimary(toneFn, bg, { light = false, target = TARGET_CR } = {}) {
  const list = light ? [...PRIMARY_TONES.light, ...PRIMARY_TONES.dark] : [...PRIMARY_TONES.dark, ...PRIMARY_TONES.light];
  let best = null;
  for (const t of list) {
    const rgb = toneFn(t);
    const ratio = contrast(rgb, bg);
    const item = { rgb, tone: t, ratio, ok: ratio >= target };
    if (!best || ratio > best.ratio) best = item;
    if (ratio >= target) return item;
  }
  return best;
}
