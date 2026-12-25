/* 壁纸：默认程序化渐变 或 用户导入的图片；两者都按 cover 铺满视口。
   另提供「整图色调」取种子（与 monet-glass 同思路）与平均亮度（给自适应面纱用）。 */
import { coverRect, lum } from './core.js';
const M = window.MCU;

const wall = { kind: 'default', img: null, name: '' };

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function sizeCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  return { dpr, w, h };
}

function bump(canvas) {
  canvas.dataset.wallRev = String((+canvas.dataset.wallRev || 0) + 1);
  canvas.dataset.wall = wall.kind === 'image' ? 'custom' : 'default';
  if (wall.kind === 'image' && wall.name) canvas.dataset.wallName = wall.name;
  else delete canvas.dataset.wallName;
}

function paintDefault(canvas) {
  const { dpr, w, h } = sizeCanvas(canvas);
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  g.fillStyle = '#0a0f1f';
  g.fillRect(0, 0, w, h);

  const blobs = [
    [0.10, 0.16, 0.62, '#2b3fb8', 0.95],
    [0.88, 0.10, 0.52, '#7a3fd1', 0.86],
    [0.74, 0.82, 0.62, '#0f8f8a', 0.82],
    [0.18, 0.88, 0.55, '#c0567a', 0.74],
    [0.52, 0.44, 0.40, '#e39b3c', 0.56],
  ];
  for (const [fx, fy, fr, color, a] of blobs) {
    const x = fx * w;
    const y = fy * h;
    const r = fr * Math.max(w, h) * 0.6;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, rgba(color, a));
    grd.addColorStop(0.55, rgba(color, a * 0.36));
    grd.addColorStop(1, rgba(color, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }

  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, 'rgba(5, 8, 18, 0.28)');
  v.addColorStop(1, 'rgba(5, 8, 18, 0.58)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}

function paintImage(canvas) {
  sizeCanvas(canvas);
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  const img = wall.img;
  if (!img) return;
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const r = coverRect(iw, ih, canvas.width, canvas.height);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, canvas.width, canvas.height);
}

/* 按「当前壁纸来源」重画：默认渐变，或上次导入的图片（resize 重画时不会把自定义壁纸弄丢） */
export function drawWallpaper(canvas) {
  if (wall.kind === 'image' && wall.img) paintImage(canvas);
  else paintDefault(canvas);
  bump(canvas);
}

export function drawWallpaperImage(canvas, img, name = '自定义壁纸') {
  wall.kind = 'image';
  wall.img = img;
  wall.name = String(name || '自定义壁纸').replace(/\s+/g, ' ').trim().slice(0, 24) || '自定义壁纸';
  paintImage(canvas);
  bump(canvas);
}

export function resetWallpaper(canvas) {
  wall.kind = 'default';
  wall.img = null;
  wall.name = '';
  paintDefault(canvas);
  bump(canvas);
}

export function currentWallpaper() {
  return { kind: wall.kind, name: wall.name, hasImage: !!wall.img };
}

/* 壁纸平均相对亮度（64×40 采样，0–1） */
export function wallpaperLum(canvas) {
  const sw = 64;
  const sh = 40;
  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(canvas, 0, 0, sw, sh);
  const d = g.getImageData(0, 0, sw, sh).data;
  let sum = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) {
    sum += lum({ r: d[i], g: d[i + 1], b: d[i + 2] });
    n++;
  }
  return n ? sum / n : 0;
}

/* 整图色调：色相做环形加权平均，权重 = chroma² × 面积（压住大面积近灰背景，又不被几块高饱和色带偏） */
function ringSeed(q) {
  let sx = 0, sy = 0, wsum = 0, csum = 0, tsum = 0;
  for (const [argb, count] of q) {
    const h = M.Hct.fromInt(argb);
    const w = Math.pow(Math.max(h.chroma, 0.5), 2) * count;
    const rad = (h.hue * Math.PI) / 180;
    sx += Math.cos(rad) * w;
    sy += Math.sin(rad) * w;
    wsum += w;
    csum += h.chroma * w;
    tsum += h.tone * w;
  }
  if (!wsum) return 0;
  const hue = ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360;
  return M.Hct.from(hue, csum / wsum, tsum / wsum).toInt();
}

/* 从量化结果里挑 4 个供点选的候选种子：推荐项在前（整图色调彩度够就用它，否则主色簇），
   然后收彼此色相/明度差 > 28 的主色簇；簇不够时用主色相的 ±24°/±48° 变体补齐（同 monet-glass-shell 的 pickCandidates 思路） */
function buildCandidates(q, n = 4) {
  const out = [];
  const add = (argb, label) => {
    if (!argb || out.length >= n) return;
    const hex = M.hexFromArgb(argb).toUpperCase();
    if (out.some(c => c.hex === hex)) return;
    out.push({ int: argb, hex, label });
  };
  const ring = ringSeed(q);
  const ringH = ring ? M.Hct.fromInt(ring) : null;
  const ringOk = !!(ring && ringH && ringH.chroma >= 8);
  const scored = (M.Score.score(q) || []).slice();

  if (ringOk) add(ring, '整图色调');
  if (scored.length) add(scored[0], ringOk ? '主色簇' : '主色簇 · 推荐');
  scored.slice(1).forEach(s => {
    if (out.length >= n) return;
    const h = M.Hct.fromInt(s);
    const distinct = out.every(c => {
      const oh = M.Hct.fromInt(c.int);
      let dh = Math.abs(oh.hue - h.hue);
      dh = Math.min(dh, 360 - dh);
      return dh > 28 || Math.abs(oh.tone - h.tone) > 28;
    });
    if (distinct) add(s, '色相 H' + Math.round(h.hue));
  });
  if (!ringOk && ring) add(ring, '整体色调');

  if (out.length && out.length < n) {
    const base = out[0].int;
    const bh = M.Hct.fromInt(base);
    [24, -24, 48, -48].forEach(d => {
      if (out.length >= n) return;
      const nh = ((bh.hue + d) % 360 + 360) % 360;
      add(M.Hct.from(nh, Math.max(bh.chroma, 8), bh.tone).toInt(), '色相 ' + (d > 0 ? '+' : '') + d + '° 变体');
    });
  }
  if (!out.length) add(M.argbFromHex('#6750A4'), '回退');
  return out;
}

/* 从壁纸取候选种子色（推荐项在 [0]） */
export function extractCandidates(canvas, n = 4) {
  const sw = 160;
  const sh = 90;
  const t = document.createElement('canvas');
  t.width = sw;
  t.height = sh;
  const tg = t.getContext('2d', { willReadFrequently: true });
  tg.drawImage(canvas, 0, 0, sw, sh);
  const d = tg.getImageData(0, 0, sw, sh).data;
  const px = [];
  for (let i = 0; i < d.length; i += 4) {
    px.push(((255 << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]) >>> 0);
  }
  try {
    const q = M.QuantizerCelebi.quantize(px, 128);
    const list = buildCandidates(q, n);
    if (list.length) return list.map(c => ({ hex: c.hex, label: c.label }));
  } catch (e) { /* 量化失败 → 回退 */ }
  return [{ hex: '#6750A4', label: '回退' }];
}

/* 取色 = 候选种子色的第 1 个（从壁纸取色 / 导入壁纸 / 重置主题共用同一规则） */
export function extractSeed(canvas) {
  return extractCandidates(canvas, 1)[0].hex;
}
