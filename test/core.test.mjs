/* core.js 的 Node 层不变量测试（不开浏览器）：
   node test/core.test.mjs
   MCU 从 vendor/mcu.iife.js 载入；中性色阶 / 主色阶按 theme.js 的同一规则构造。 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as core from '../src/core.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'vendor/mcu.iife.js'), 'utf8'), ctx);
const M = ctx.MCU;

const { TARGET_CR, slotAlpha, solveGlass, solveBare, contrast, mix, rgbToArgb, pickReadable, pickPrimary,
  SECONDARY_TONES, PRIMARY_TONES, hoverComposite } = core;

let passed = 0, failed = 0;
const failures = [];
function check(cond, msg) {
  if (cond) { passed++; return; }
  failed++;
  if (failures.length < 12) failures.push(msg);
}

const SEEDS = ['#6750A4', '#0D9488', '#C2410C', '#2563EB'];
const toArgb = rgb => rgbToArgb(rgb);
const toneOf = rgb => M.Hct.fromInt(toArgb(rgb)).tone;

function palette(seedHex) {
  const seed = M.argbFromHex(seedHex);
  const h = M.Hct.fromInt(seed);
  const nc = Math.min(h.chroma, 4);
  const nvc = Math.min(h.chroma, 12);
  const scheme = new M.SchemeTonalSpot(h, false, 0);
  const primaryHex = M.hexFromArgb(M.MaterialDynamicColors.primary.getArgb(scheme));
  const ph = M.Hct.fromInt(M.argbFromHex(primaryHex));
  const pc = Math.max(ph.chroma, 8);
  const rgb = hct => { const c = M.Hct.from(hct[0], hct[1], hct[2]); return core.argbToRgb(c.toInt()); };
  return {
    neutral: t => rgb([h.hue, nc, t]),
    neutralVariant: t => rgb([h.hue, nvc, t]),
    primary: t => rgb([ph.hue, pc, t]),
  };
}

/* ---------- 1) slotAlpha 端点与界 ---------- */
for (const off of [-0.4, -0.28, -0.1, 0, 0.12, 0.4]) {
  check(slotAlpha(0, off) === 0, `slotAlpha(0,${off}) 应为 0`);
  check(slotAlpha(1, off) === 1, `slotAlpha(1,${off}) 应为 1`);
  for (let a = 0; a <= 1.0001; a += 0.07) {
    const v = slotAlpha(Math.min(1, a), off);
    check(v >= 0 && v <= 1, `slotAlpha(${a},${off}) 越界: ${v}`);
  }
}

/* ---------- 2) 背景样本网格 ---------- */
const BGS = [];
for (const tone of [6, 14, 22, 30, 38, 46, 54, 62, 70, 78, 86, 94]) {
  for (const [hue, chroma] of [[0, 0], [40, 36], [130, 30], [220, 44], [300, 28]]) {
    BGS.push(core.argbToRgb(M.Hct.from(hue, chroma, tone).toInt()));
  }
}
BGS.push({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });

const ALPHAS = [0.05, 0.18, 0.3, 0.45, 0.6, 0.72, 0.85, 0.95, 1];
const OFFS = [-6, -4, 0, 4];
let glassCases = 0, liftedCases = 0, bareCases = 0, failCases = 0, primaryChecks = 0, secondaryChecks = 0, primaryFallbacks = 0;

for (const seed of SEEDS) {
  const pal = palette(seed);
  for (const light of [false, true]) {
    for (const B of BGS) {
      for (const baseAlpha of ALPHAS) {
        for (const auto of [true, false]) {
          for (const toneOff of OFFS) {
            const r = solveGlass(B, { baseAlpha, auto, toneOff, light, neutral: pal.neutral, toneOf });
            const tag = `${seed} ${light ? 'light' : 'dark'} B=${Math.round(B.r)},${Math.round(B.g)},${Math.round(B.b)} a=${baseAlpha} auto=${auto} off=${toneOff}`;

            /* 结构 */
            check(['glass', 'bare'].includes(r.mode), `${tag}: mode 非法`);
            check(Number.isFinite(r.ratio) && Number.isFinite(r.alpha) && Number.isFinite(r.tone), `${tag}: 数值非有限`);
            check(Number.isFinite(r.F.r) && (r.G === null || Number.isFinite(r.G.r)) && Number.isFinite(r.C.r), `${tag}: 颜色非有限`);

            if (r.mode === 'glass') {
              glassCases++;
              /* 不变量 B1：C = mix(G, B, alpha) */
              const C2 = mix(r.G, B, r.alpha);
              const dc = Math.max(Math.abs(C2.r - r.C.r), Math.abs(C2.g - r.C.g), Math.abs(C2.b - r.C.b));
              check(dc < 1e-9, `${tag}: C ≠ mix(G,B,α) 偏差 ${dc}`);
              /* 不变量 B2：ok ⇔ ratio ≥ TARGET_CR */
              check(Math.abs(r.ratio - contrast(r.F, r.C)) < 1e-9, `${tag}: ratio 与 contrast(F,C) 不一致`);
              check(r.ok === (r.ratio >= TARGET_CR), `${tag}: ok=${r.ok} 但 ratio=${r.ratio}`);
              check(r.alpha >= 0 && r.alpha <= 1, `${tag}: alpha 越界 ${r.alpha}`);
              /* 不变量 B3：抬升按 0.05 整数步进、不低于请求值 */
              if (r.adjusted) {
                liftedCases++;
                check(r.req === Math.min(1, Math.max(0, baseAlpha)), `${tag}: req 应等于钳制后的 baseAlpha`);
                check(r.alpha >= r.req - 1e-9, `${tag}: 抬升后 alpha < req`);
                check(Math.abs(r.alpha * 20 - Math.round(r.alpha * 20)) < 1e-9, `${tag}: 抬升不是 0.05 整数步`);
              } else {
                check(Math.abs(r.alpha - Math.min(1, baseAlpha)) < 1e-12, `${tag}: 未抬升却改了 alpha`);
              }
              /* 不变量 B4：auto=false 不改 alpha，且 ok 必须为 false（首轮已全部试过） */
              if (!auto) {
                check(r.adjusted === false && r.alpha === Math.min(1, baseAlpha), `${tag}: auto=false 却抬升`);
                if (!r.ok) failCases++;
              }
              /* auto=true 且完全失败 → alpha 必须到 1 */
              if (auto && r.ok === false) {
                check(r.alpha === 1 && r.adjusted === true, `${tag}: auto 兜底失败时 alpha 应为 1`);
                failCases++;
              }
              /* 主色文字：同时压住 C 与 hover 染色 */
              if (r.ok) {
                const p = pickPrimary(pal.primary, r.C, { light });
                primaryChecks++;
                const hC = hoverComposite(r.C, light);
                const pHover = contrast(p.rgb, hC);
                /* 主色阶在边缘表面上可能够不到 4.5：此时皮肤驱动回退到求解好的 F（保证 ≥4.5），并标记 primaryFallback */
                if (p.ok) {
                  check(p.ratio >= TARGET_CR, `${tag}: 主色 ok 但 ratio<4.5`);
                  check(pHover >= p.ratio - 1e-9, `${tag}: hover 层（远离文字方向）反而降低了主色对比度 ${p.ratio} -> ${pHover}`);
                } else {
                  primaryFallbacks++;
                  check(contrast(r.F, r.C) >= TARGET_CR, `${tag}: 主色回退到 F 仍不达标`);
                }
                const fHover = contrast(r.F, hC);
                check(fHover >= r.ratio - 1e-9, `${tag}: hover 层降低了正文对比度 ${r.ratio} -> ${fHover}`);
                const s = pickReadable(pal.neutralVariant, r.C, light ? SECONDARY_TONES.light : SECONDARY_TONES.dark);
                secondaryChecks++;
                check(s.ok && s.ratio >= TARGET_CR, `${tag}: 次级文字可读性未达标 ${JSON.stringify(s)}`);
                check(contrast(s.rgb, hC) >= s.ratio - 1e-9, `${tag}: hover 层降低了次级文字对比度`);
              }
            } else {
              bareCases++;
              /* 裸文字：alpha=0, G=null, C=B */
              check(r.alpha === 0 && r.G === null && r.C === B, `${tag}: 裸文字字段不对`);
              check(r.ok === (r.ratio >= TARGET_CR), `${tag}: 裸文字 ok 与 ratio 矛盾`);
              check(r.adjusted === false, `${tag}: 裸文字不应 adjusted`);
            }
          }
        }
      }
    }
  }
}

/* ---------- 3) 裸文字入口 ---------- */
for (const seed of SEEDS) {
  const pal = palette(seed);
  for (const B of BGS) {
    const r = solveBare(B, { neutral: pal.neutral, toneOf });
    check(r.mode === 'bare' && r.alpha === 0 && r.G === null, 'solveBare 结构');
    check(r.ok === (r.ratio >= TARGET_CR), 'solveBare ok/ratio 一致');
    check([20, 10, 30, 15, 40, 50, 95, 90, 99, 100, 80, 70].includes(r.tone), 'solveBare tone 必须来自候选集');
  }
}

/* ---------- 4) sampleFromData：全图同色时均值就是该色；矩形越界不炸 ---------- */
{
  const sw = 10, sh = 5, data = new Uint8ClampedArray(sw * sh * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = 100; data[i + 1] = 150; data[i + 2] = 200; data[i + 3] = 255; }
  const avg = core.sampleFromData(data, sw, sh, 1000, 500, { left: 100, right: 300, top: 50, bottom: 150 }, 24);
  check(Math.abs(avg.r - 100) < 1e-9 && Math.abs(avg.g - 150) < 1e-9 && Math.abs(avg.b - 200) < 1e-9, 'sampleFromData 均色');
  const out = core.sampleFromData(data, sw, sh, 1000, 500, { left: -500, right: -100, top: -500, bottom: -100 }, 24);
  check(Number.isFinite(out.r) && Number.isFinite(out.g) && Number.isFinite(out.b), 'sampleFromData 越界仍需有限数');
  const cr = core.coverRect(1600, 900, 200, 125);
  check(Math.abs(cr.sw / cr.sh - 200 / 125) < 1e-9, 'coverRect 宽高比');
}

/* ---------- 6) 浮层：背板合成 + 六类浮层求解不变量 ---------- */
let overlayCases = 0, overlayBackdropCases = 0;
{
  /* overlayBackdrop：空层 / alpha=0 跳过 / 单层 = mix(layer, B0, α) / 多层按层序叠加 */
  const base = { r: 40, g: 60, b: 80 };
  check(JSON.stringify(core.overlayBackdrop(base, [])) === JSON.stringify(base), 'overlayBackdrop 空层应返回 B0');
  check(JSON.stringify(core.overlayBackdrop(base, [{ alpha: 0, rgb: { r: 255, g: 255, b: 255 } }])) === JSON.stringify(base), 'overlayBackdrop alpha=0 应跳过');
  const one = core.overlayBackdrop(base, [{ rgb: { r: 200, g: 100, b: 0 }, alpha: 0.5 }]);
  const oneExp = mix({ r: 200, g: 100, b: 0 }, base, 0.5);
  check(Math.abs(one.r - oneExp.r) < 1e-9 && Math.abs(one.g - oneExp.g) < 1e-9 && Math.abs(one.b - oneExp.b) < 1e-9, 'overlayBackdrop 单层 = mix(layer, B0, α)');
  const two = core.overlayBackdrop(base, [{ rgb: { r: 200, g: 100, b: 0 }, alpha: 1 }, { rgb: { r: 0, g: 0, b: 0 }, alpha: core.DIALOG_SCRIM_ALPHA }]);
  const twoExp = mix({ r: 0, g: 0, b: 0 }, { r: 200, g: 100, b: 0 }, core.DIALOG_SCRIM_ALPHA);
  check(Math.abs(two.r - twoExp.r) < 1e-9 && Math.abs(two.g - twoExp.g) < 1e-9 && Math.abs(two.b - twoExp.b) < 1e-9, 'overlayBackdrop 多层按层序叠加（卡面 → 遮罩）');
  check(core.DIALOG_SCRIM_ALPHA === 0.44, 'DIALOG_SCRIM_ALPHA 应保持 0.44');
  overlayBackdropCases += 5;

  /* 六类浮层参数：对话框 0.92（叠 44% 遮罩）/ 通知 0.93 / 菜单·选择器·气泡 1.0 / 工具提示 1.0 且反相 */
  const OVERLAY_CFG = [
    ['dialog', 0.92, false], ['toast', 0.93, false], ['menu', 1, false],
    ['select', 1, false], ['popover', 1, false], ['tooltip', 1, true],
  ];
  for (const seed of SEEDS) {
    const pal = palette(seed);
    for (const themeLight of [false, true]) {
      const scrimLayer = { rgb: { r: 0, g: 0, b: 0 }, alpha: core.DIALOG_SCRIM_ALPHA };
      for (const B0 of BGS) {
        const cardC = mix(pal.neutral(themeLight ? 92 : 24), B0, 0.72);
        for (const [kind, alpha, invert] of OVERLAY_CFG) {
          const effLight = invert ? !themeLight : themeLight;
          const setups = [
            { under: 'page', layers: kind === 'dialog' ? [scrimLayer] : [] },
            { under: 'card', layers: kind === 'dialog' ? [{ rgb: cardC, alpha: 1 }, scrimLayer] : [{ rgb: cardC, alpha: 1 }] },
          ];
          for (const st of setups) {
            const B = core.overlayBackdrop(B0, st.layers);
            const r = solveGlass(B, { baseAlpha: alpha, auto: true, toneOff: 0, light: effLight, neutral: pal.neutral, toneOf });
            overlayCases++;
            const tag = `overlay ${kind} seed=${seed} theme=${themeLight ? 'light' : 'dark'} under=${st.under} B0=${Math.round(B0.r)},${Math.round(B0.g)},${Math.round(B0.b)}`;
            check(r.mode === 'glass' && r.ok === true, `${tag}: 浮层未达标 mode=${r.mode} ratio=${r.ratio}`);
            check(r.ratio >= TARGET_CR, `${tag}: ratio<4.5`);
            check(Math.abs(r.ratio - contrast(r.F, r.C)) < 1e-9, `${tag}: ratio 与 contrast(F,C) 不一致`);
            const C2 = mix(r.G, B, r.alpha);
            check(Math.max(Math.abs(C2.r - r.C.r), Math.abs(C2.g - r.C.g), Math.abs(C2.b - r.C.b)) < 1e-9, `${tag}: C≠mix(G,B,α)`);
            /* 极性：亮底配暗字 / 暗底配亮字（工具提示反相后同样成立） */
            const fLum = core.lum(r.F), cLum = core.lum(r.C);
            check((effLight && fLum < cLum) || (!effLight && fLum > cLum), `${tag}: 极性不对 fLum=${fLum} cLum=${cLum}`);
            /* 主色 / 次级文字按有效极性同样可读（主色回退正文色规则同卡面） */
            const p = pickPrimary(pal.primary, r.C, { light: effLight });
            check(p.ok ? p.ratio >= TARGET_CR : contrast(r.F, r.C) >= TARGET_CR, `${tag}: 主色不可读且回退失败`);
            const s = pickReadable(pal.neutralVariant, r.C, effLight ? SECONDARY_TONES.light : SECONDARY_TONES.dark);
            check(s.ok && s.ratio >= TARGET_CR, `${tag}: 次级文字不达标`);
          }
        }
      }
    }
  }
}

/* ---------- 5) 汇总 ---------- */
console.log(`core 测试：${passed} 通过 / ${failed} 失败（glass ${glassCases} 例，其中抬升 ${liftedCases}；bare ${bareCases}；失败分支 ${failCases}；主色复算 ${primaryChecks}（回退 ${primaryFallbacks}）；次级文字 ${secondaryChecks}；浮层 ${overlayCases} 例 + 背板合成 ${overlayBackdropCases}）`);
if (failed) {
  console.error('失败样例：');
  for (const f of failures) console.error('  ✗ ' + f);
  process.exit(1);
}
