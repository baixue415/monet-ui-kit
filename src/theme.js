/* 主题运行时：只做一件事 —— 把「种子 + 风格 + 明暗 + 对比度」变成 49 个 M3 角色 CSS 变量。 */
import { SCRIM_ALPHA } from './core.js';
const M = window.MCU;

const SCHEMES = {
  tonalSpot: 'SchemeTonalSpot',
  vibrant: 'SchemeVibrant',
  expressive: 'SchemeExpressive',
  content: 'SchemeContent',
  neutral: 'SchemeNeutral',
  monochrome: 'SchemeMonochrome',
};

export const SCHEME_OPTIONS = [
  { value: 'tonalSpot', label: '柔和 tonalSpot' },
  { value: 'vibrant', label: '鲜艳 vibrant' },
  { value: 'expressive', label: '表现 expressive' },
  { value: 'content', label: '内容 content' },
  { value: 'neutral', label: '中性 neutral' },
  { value: 'monochrome', label: '单色 monochrome' },
];

export const DEFAULT_THEME = {
  seed: '#6750A4',
  style: 'tonalSpot',
  dark: true,
  contrast: 0,
  alpha: 0.72,
  blur: 18,
  radius: 1,
};

const kebab = s => s.replace(/[A-Z]/g, m => '-' + m.toLowerCase());

function roleKeys() {
  return Object.keys(M.MaterialDynamicColors).filter(k => {
    const v = M.MaterialDynamicColors[k];
    return v && typeof v.getArgb === 'function' && !/PaletteKeyColor$/.test(k);
  });
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createTheme(root = document.documentElement) {
  const state = { ...DEFAULT_THEME, wallLum: null };
  const roles = {};
  const subs = new Set();
  let palCache = null;

  const api = {
    state,
    roles,
    roleCount: roleKeys().length,
    set(patch) {
      Object.assign(state, patch);
      if (state.contrast != null) state.contrast = clamp(+state.contrast, -1, 1);
      if (patch && 'scrim' in patch) { const v = +patch.scrim; state.scrim = isFinite(v) ? clamp(v, 0, 0.8) : null; }
      api.apply();
      subs.forEach(fn => fn(api));
    },
    on(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    /* 给求解器用的色阶：中性板钳制到 seed 的低彩度（与 monet-glass 的 buildPal 同规则），主色沿用当前方案 primary 的色相 */
    palette() {
      if (palCache) return palCache;
      const hct = M.Hct.fromInt(M.argbFromHex(state.seed));
      const nc = Math.min(hct.chroma, 4);
      const nvc = Math.min(hct.chroma, 12);
      const ph = M.Hct.fromInt(M.argbFromHex(roles.primary || '#6750a4'));
      const pc = Math.max(ph.chroma, 8);
      const rgbOf = h => ({ r: (h >> 16) & 255, g: (h >> 8) & 255, b: h & 255 });
      const tones = (hue, chroma) => t => rgbOf(M.Hct.from(hue, chroma, t).toInt());
      palCache = {
        seed: state.seed,
        neutral: tones(hct.hue, nc),
        neutralVariant: tones(hct.hue, nvc),
        primary: tones(ph.hue, pc),
        toneOf: rgb => M.Hct.fromInt((0xff000000 | (Math.round(rgb.r) << 16) | (Math.round(rgb.g) << 8) | Math.round(rgb.b)) >>> 0).tone,
      };
      return palCache;
    },
    /* 与 .m-scrim 同比例的面纱（皮肤驱动采样时要垫在壁纸后面）；深色 + 亮壁纸时按平均亮度自动加厚。
       R12-A7：state.scrim 用户值（0–0.8）存在时优先——滑杆可调，null 回自适应 */
    scrim() {
      if (state.scrim != null) return clamp(state.scrim, 0, 0.8);
      const base = state.dark ? SCRIM_ALPHA.dark : SCRIM_ALPHA.light;
      if (!state.dark || state.wallLum == null) return base;
      const need = (state.wallLum - 0.10) / Math.max(state.wallLum, 1e-4);
      return clamp(Math.max(base, need), base, 0.86);
    },
    /* 换壁纸后由调用方告知平均亮度（0–1）；传 null 回到默认面纱 */
    setWall(lum) {
      state.wallLum = Number.isFinite(lum) ? clamp(lum, 0, 1) : null;
      api.apply();
      subs.forEach(fn => fn(api));
    },
    /* 求解卡片上的 hover 染色：深色面加黑、浅色面加白（远离文字方向，只会抬高对比度） */
    hoverTintCss() {
      return state.dark ? 'var(--md-sys-color-scrim)' : 'var(--md-sys-color-surface-bright)';
    },
    apply() {
      palCache = null;
      const Scheme = M[SCHEMES[state.style]] || M.SchemeTonalSpot;
      const hct = M.Hct.fromInt(M.argbFromHex(state.seed));
      const scheme = new Scheme(hct, !!state.dark, +state.contrast || 0);
      for (const key of roleKeys()) {
        const name = kebab(key);
        const hex = M.hexFromArgb(M.MaterialDynamicColors[key].getArgb(scheme));
        roles[name] = hex;
        root.style.setProperty(`--md-sys-color-${name}`, hex);
      }
      root.dataset.mMode = state.dark ? 'dark' : 'light';
      root.style.colorScheme = state.dark ? 'dark' : 'light';
      root.style.setProperty('--m-alpha', String(state.alpha));
      root.style.setProperty('--m-blur', `${state.blur}px`);
      root.style.setProperty('--m-radius', String(state.radius));
      root.style.setProperty('--m-scrim-pct', `${(api.scrim() * 100).toFixed(0)}%`);
      /* 滚动条专用实色令牌：内联写在 :root 上，子元素局部覆盖 --md-sys-color-* 不会带偏它；实色避免个别 WebView 把半透明 / color-mix 回退成系统黑 */
      root.style.setProperty('--m-scrollbar-thumb', roles.outline);
      root.style.setProperty('--m-scrollbar-thumb-hover', roles['on-surface-variant']);
      root.style.setProperty('--m-scrollbar-track', roles['surface-container']);
    },
  };

  api.apply();
  return api;
}
