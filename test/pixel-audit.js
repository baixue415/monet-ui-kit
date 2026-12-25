/* C2 真实像素对账：把皮肤驱动的「模型值」和「真实渲染像素」逐面对账，产出 docs/PIXEL-AUDIT.md + docs/pixel-audit.json。
   用法：node test/pixel-audit.js（npm run pixel-audit）
   方法：对每个面（2 张卡面 + 6 类浮层）临时隐藏其直接子节点 → 截整屏 → 页面内 canvas 解码 → 在面内 3×3 网格采背景像素；
        前景色取计算样式 color（实际绘制文字用的颜色）；实测对比度取 9 点里最坏的那个点。
        判定：ΔRGB（通道最大差）≤ 12 且 |Δratio| ≤ 0.30 → 一致；否则记「超差」（只记录并归因，不改模型）。
       不进入 npm run check：要起浏览器截图、耗时约 1 分钟，且超差可能是模型边界而非功能错误。 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');
const { launch, startServer, sleep } = require('./cdp.js');

const ROOT = path.resolve(__dirname, '..');
const OUT_MD = path.join(ROOT, 'docs', 'PIXEL-AUDIT.md');
const OUT_JSON = path.join(ROOT, 'docs', 'pixel-audit.json');
const MAX_DELTA_RGB = 12;
const MAX_DELTA_RATIO = 0.30;
const VERBOSE = process.argv.includes('--verbose');

const hexRgb = h => {
  const s = String(h || '').replace('#', '');
  if (s.length !== 6) return null;
  return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16) };
};
const parseRgb = s => {
  const m = String(s || '').match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[,\s/]+/).map(parseFloat);
  return { r: p[0], g: p[1], b: p[2] };
};

const guessCause = (sample, surface) => {
  const k = surface.kind;
  if (k === 'dialog') return '对话框背板按「中心点覆盖卡面 + 44% 遮罩」近似；真实是整页内容经 backdrop-filter blur(1.4×) saturate(1.2) 再叠遮罩，且面内 20% 边缘还会混到别的层';
  if (k === 'toast') return '通知内层 backdrop-filter blur(20px) saturate(1.2) 未建模；背板只按「最上层覆盖卡面或壁纸」单层近似';
  if (k === 'card') return '卡面 backdrop-filter saturate(1.15) 未建模；模型 B 是 200×125 采样画布的均值，真实背景随壁纸渐变在面内变化，最坏点会把方差算进去';
  return '不透明面板（α=1）理论偏差应为 0；超差时检查是否有阴影/边框/子元素未隐藏或截图色管差异';
};

(async () => {
  const core = await import(pathToFileURL(path.join(ROOT, 'src/core.js')).href);
  const { srv, port } = await startServer(ROOT);
  const userDir = path.join(os.tmpdir(), 'monet-kit-pixel-' + Date.now());
  const { child, cdp } = await launch(9700 + Math.floor(Math.random() * 200), userDir, { w: 1440, h: 1000 });
  const evalJS = expr => cdp.eval(expr);
  const wait = ms => sleep(ms);
  const samples = [];
  const scenarioLog = [];
  const errors = [];

  cdp.on(m => {
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description) || m.params.exceptionDetails.text);
  });

  const pressEsc = async () => {
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
  };
  const closeToasts = async () => {
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(380);
  };

  /* 采样一个面：隐藏直接子节点 → 截整屏 → 页面内解码 → 3×3 网格取像素 → 复原 */
  async function capture(scenario, surface, sel) {
    const info = await evalJS(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const fgColor = cs.color;
      const kids = [...el.children].map(c => [c, c.style.visibility]);
      kids.forEach(([c]) => { c.style.visibility = 'hidden'; });
      /* 纯文本节点（如工具提示）没有子元素可隐藏：把自身文字设为透明，只留背景 */
      const prevColor = el.style.color;
      el.style.color = 'transparent';
      window.__pxRestore = () => { kids.forEach(([c, v]) => { c.style.visibility = v; }); el.style.color = prevColor; };
      return {
        x: r.left, y: r.top, w: r.width, h: r.height,
        solved: el.dataset.mSolved || '', kindAttr: el.dataset.mSkinKind || '',
        modelC: el.dataset.mSkinC || '', modelB: el.dataset.mSkinB || '',
        modelRatio: parseFloat(el.dataset.mSkinRatio || '0'),
        modelFg: el.style.getPropertyValue('--m-skin-fg') || '',
        fg: fgColor,
        bgVar: el.style.getPropertyValue('--m-skin-bg') || '',
        vw: window.innerWidth, vh: window.innerHeight,
      };
    })()`);
    if (!info) throw new Error(`找不到面：${sel}`);
    await evalJS(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const xs = [0.2, 0.5, 0.8].map(f => info.x + info.w * f);
    const ys = [0.3, 0.5, 0.7].map(f => info.y + info.h * f);
    const pts = [];
    for (const y of ys) for (const x of xs) pts.push({ x, y });
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const b64 = shot.data;
    let pixels;
    try {
      pixels = await evalJS(`(async () => {
        const pts = ${JSON.stringify(pts)};
        const img = new Image();
        img.src = 'data:image/png;base64,${b64}';
        await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        const sx = img.width / window.innerWidth, sy = img.height / window.innerHeight;
        const out = pts.map(p => {
          const px = Math.min(img.width - 1, Math.max(0, Math.round(p.x * sx)));
          const py = Math.min(img.height - 1, Math.max(0, Math.round(p.y * sy)));
          const d = g.getImageData(px, py, 1, 1).data;
          return [d[0], d[1], d[2]];
        });
        if (window.__pxRestore) window.__pxRestore();
        return { pts: out, img: [img.width, img.height] };
      })()`);
    } catch (e) {
      await evalJS(`window.__pxRestore && window.__pxRestore(); 'ok'`).catch(() => {});
      throw e;
    }
    const fg = parseRgb(info.fg) || hexRgb(info.modelFg);
    const modelC = hexRgb(info.modelC);
    const measured = pixels.pts.map(([r, g, b]) => ({ r, g, b }));
    if (!fg || !modelC) {
      const row = {
        scenario, surface: surface.label, kind: info.kindAttr || 'card', sel,
        solved: info.solved, modelC: info.modelC || '-', modelB: info.modelB || '-', modelRatio: +((info.modelRatio || 0)).toFixed(2),
        modelFg: info.modelFg || '-', fgComputed: info.fg || '-', measuredWorstBg: '-', measuredMeanBg: '-',
        measuredWorstRatio: 0, deltaRatio: 0, absDeltaRatio: 0, deltaRgbWorst: 0, deltaRgbMean: 0,
        rect: [Math.round(info.w), Math.round(info.h)], pass: false,
        cause: '该面未求解（data-m-skin-c 缺失）或前景色不可解析——先查浮层触发 / m-overlay-change 是否生效',
      };
      samples.push(row);
      if (VERBOSE) console.log(`MISS ${scenario} · ${row.surface} · solved=${row.solved}`);
      await wait(60);
      return row;
    }
    const ratios = measured.map(m => core.contrast(fg, m));
    const worstIdx = ratios.indexOf(Math.min(...ratios));
    let deltaRgb = 0;
    let mean = { r: 0, g: 0, b: 0 };
    measured.forEach((m, i) => {
      const d = Math.max(Math.abs(m.r - modelC.r), Math.abs(m.g - modelC.g), Math.abs(m.b - modelC.b));
      if (d > deltaRgb || i === 0) deltaRgb = Math.max(deltaRgb, d);
      mean.r += m.r / measured.length; mean.g += m.g / measured.length; mean.b += m.b / measured.length;
    });
    /* 平均背景相对模型 C 的通道差（看整体偏移）；最坏通道差用 9 点的最大单点差（看方差） */
    const deltaRgbMean = Math.max(Math.abs(mean.r - modelC.r), Math.abs(mean.g - modelC.g), Math.abs(mean.b - modelC.b));
    const worstRatio = Math.min(...ratios);
    const deltaRatio = info.modelRatio - worstRatio; /* 正数 = 实测最坏点比模型差 */
    const row = {
      scenario,
      surface: surface.label,
      kind: info.kindAttr || 'card',
      sel,
      solved: info.solved,
      modelC: info.modelC,
      modelB: info.modelB,
      modelRatio: +info.modelRatio.toFixed(2),
      modelFg: info.modelFg,
      fgComputed: info.fg,
      measuredWorstBg: '#' + [measured[worstIdx].r, measured[worstIdx].g, measured[worstIdx].b].map(v => v.toString(16).padStart(2, '0')).join(''),
      measuredMeanBg: '#' + [mean.r, mean.g, mean.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''),
      measuredWorstRatio: +worstRatio.toFixed(2),
      deltaRatio: +deltaRatio.toFixed(2),
      absDeltaRatio: +Math.abs(deltaRatio).toFixed(2),
      deltaRgbWorst: +deltaRgb.toFixed(0),
      deltaRgbMean: +deltaRgbMean.toFixed(1),
      rect: [Math.round(info.w), Math.round(info.h)],
      pass: deltaRgb <= MAX_DELTA_RGB && Math.abs(deltaRatio) <= MAX_DELTA_RATIO,
      cause: '',
    };
    if (!row.pass) row.cause = guessCause(row, surface);
    samples.push(row);
    if (VERBOSE) console.log(`${row.pass ? 'OK  ' : 'DIFF'} ${scenario} · ${row.surface} · model ${row.modelRatio} vs worst ${row.measuredWorstRatio} · Δratio ${row.deltaRatio} · ΔRGB ${row.deltaRgbWorst} (mean ${row.deltaRgbMean}) · C ${row.modelC} vs ${row.measuredWorstBg}`);
    await wait(60);
    return row;
  }

  /* 一个场景的完整采集顺序 */
  async function runScenario(scenario) {
    scenarioLog.push(scenario);
    await wait(320);
    /* 卡面 2 张 */
    for (const s of [
      { label: '卡面 · 主题控制台', sel: '[data-skin-name="主题控制台"]', scroll: true },
      { label: '卡面 · 按钮', sel: '[data-demo-id="button"]', scroll: true },
    ]) {
      await evalJS(`document.querySelector(${JSON.stringify(s.sel)}).scrollIntoView({ block: 'center' }); 'ok'`);
      await wait(280);
      await capture(scenario, s, s.sel);
    }
    /* 对话框 */
    await evalJS(`(() => { const t = document.querySelector('[data-m-dialog-open="dlg-demo"]'); t.scrollIntoView({ block: 'center' }); t.click(); })()`);
    await wait(360);
    await capture(scenario, { label: '浮层 · 对话框', kind: 'dialog' }, '#dlg-demo [data-part="content"]');
    await pressEsc();
    await wait(300);
    /* 菜单 */
    await evalJS(`(() => { const t = document.querySelector('[data-m-menu] [data-part="trigger"]'); t.scrollIntoView({ block: 'center' }); t.click(); })()`);
    await wait(320);
    await capture(scenario, { label: '浮层 · 菜单', kind: 'menu' }, '[data-m-menu] [data-part="content"]');
    await evalJS(`document.querySelector('[data-m-menu] [data-part="trigger"]').click(); 'ok'`);
    await wait(260);
    /* 选择器 */
    await evalJS(`(() => { const t = document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]'); t.scrollIntoView({ block: 'center' }); t.click(); })()`);
    await wait(320);
    await capture(scenario, { label: '浮层 · 选择器', kind: 'select' }, '.m-select[data-demo="freq"] [data-part="content"]');
    await evalJS(`document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]').click(); 'ok'`);
    await wait(260);
    /* 轻确认气泡 */
    await evalJS(`(() => { document.querySelector('[data-demo-id="popover"]').scrollIntoView({ block: 'center' }); })()`);
    await wait(260);
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="trigger"]').click(); 'ok'`);
    await wait(340);
    await capture(scenario, { label: '浮层 · 气泡', kind: 'popover' }, '[data-demo-id="popover"] [data-m-popover] [data-part="content"]');
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="close-trigger"]').click(); 'ok'`);
    await wait(260);
    /* 工具提示（真实鼠标悬停打开；先滚动并等稳定，再取坐标） */
    await evalJS(`document.querySelector('[data-m-tooltip] [data-part="trigger"]').scrollIntoView({ block: 'center' }); 'ok'`);
    await wait(280);
    const pt = await evalJS(`(() => { const t = document.querySelector('[data-m-tooltip] [data-part="trigger"]'); const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await wait(120);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt.x, y: pt.y, button: 'none' });
    await wait(620);
    await capture(scenario, { label: '浮层 · 工具提示', kind: 'tooltip' }, '[data-m-tooltip] [data-part="content"]');
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 500, button: 'none' });
    await wait(300);
    /* 通知 */
    await closeToasts();
    await evalJS(`document.querySelector('[data-demo-id="toast"] [data-demo-toast]').scrollIntoView({ block: 'center' }); 'ok'`);
    await wait(240);
    await evalJS(`document.querySelector('[data-demo-id="toast"] [data-demo-toast]').click(); 'ok'`);
    await wait(460);
    await capture(scenario, { label: '浮层 · 通知', kind: 'toast' }, '.m-toast__inner');
    await closeToasts();
    await wait(200);
  }

  try {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await cdp.waitEvent('Page.loadEventFired', 15000);
    await wait(1000);
    await evalJS(`document.documentElement.style.scrollBehavior = 'auto'; 'ok'`);
    const ua = await evalJS(`navigator.userAgent`);

    /* 场景 1：深色 + 默认壁纸 */
    await evalJS(`window.__theme.set({ dark: true }); 'ok'`);
    await runScenario('dark-default');

    /* 场景 2：浅色 + 默认壁纸 */
    await evalJS(`window.__theme.set({ dark: false }); 'ok'`);
    await runScenario('light-default');

    /* 导入一张程序化亮色壁纸（橙黄渐变 + 太阳），给背板制造强变化 */
    await evalJS(`(async () => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 400;
      const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 640, 400);
      gr.addColorStop(0, '#ffd9a0'); gr.addColorStop(0.5, '#ff8a3d'); gr.addColorStop(1, '#fff3d6');
      g.fillStyle = gr; g.fillRect(0, 0, 640, 400);
      g.fillStyle = '#ffe066'; g.beginPath(); g.arc(470, 120, 90, 0, Math.PI * 2); g.fill();
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      const file = new File([blob], 'bright-sunset.png', { type: 'image/png' });
      const dt = new DataTransfer(); dt.items.add(file);
      const inp = document.getElementById('wallFile');
      inp.files = dt.files;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return 'sent';
    })()`);
    for (let i = 0; i < 40; i++) {
      await wait(150);
      const ok = await evalJS(`document.getElementById('m-wallpaper').dataset.wall === 'custom'`);
      if (ok) break;
    }
    await wait(600);
    const wall = await evalJS(`({ wall: document.getElementById('m-wallpaper').dataset.wall, name: document.getElementById('m-wallpaper').dataset.wallName, scrim: window.__theme.scrim() })`);

    /* 场景 3：深色 + 亮色自定义壁纸（自适应面纱变厚） */
    await evalJS(`window.__theme.set({ dark: true }); 'ok'`);
    const scrimDark = await evalJS(`window.__theme.scrim()`);
    await runScenario('dark-bright');

    /* 场景 4：浅色 + 亮色自定义壁纸 */
    await evalJS(`window.__theme.set({ dark: false }); 'ok'`);
    await runScenario('light-bright');

    /* ---------- 汇总 ---------- */
    const N = samples.length;
    const passed = samples.filter(s => s.pass).length;
    const failed = samples.filter(s => !s.pass);
    const worstRgb = samples.reduce((a, b) => (b.deltaRgbWorst > (a ? a.deltaRgbWorst : -1) ? b : a), null);
    const worstRatio = samples.reduce((a, b) => (b.absDeltaRatio > (a ? a.absDeltaRatio : -1) ? b : a), null);
    const worstMeasured = samples.reduce((a, b) => (b.measuredWorstRatio < (a ? a.measuredWorstRatio : 1e9) ? b : a), null);
    const modelMin = Math.min(...samples.map(s => s.modelRatio));
    const solvedBad = samples.filter(s => !['ok', 'lifted'].includes(s.solved) || !(s.modelRatio >= 4.5));

    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const SC_LABEL = { 'dark-default': '深色 · 默认壁纸', 'light-default': '浅色 · 默认壁纸', 'dark-bright': '深色 · 亮色壁纸', 'light-bright': '浅色 · 亮色壁纸' };

    const md = [];
    md.push('# 真实像素对账报告（C2 · PIXEL-AUDIT）', '');
    md.push(`> 由 \`npm run pixel-audit\`（\`test/pixel-audit.js\`）生成 · ${stamp} · 视口 1440×1000 · DPR=1 · 无头 Chrome（\`${ua.replace(/\s+/g, ' ').slice(0, 110)}\`）`);
    md.push('> 模型值来自页面内皮肤驱动写下的 `data-m-skin-c` / `data-m-skin-ratio` / `--m-skin-fg`；实测值来自 CDP 截图逐像素取样。相关：`README.md` §6、`docs/PROGRESS-v0.0.4.md`、`docs/M3-GAPS.md` §4。', '');
    md.push('## 方法', '');
    md.push('1. **样本面**：2 张卡面（主题控制台、按钮样例）＋ 6 类浮层（对话框、菜单、选择器、气泡、工具提示、通知）；4 个场景（深/浅 × 默认壁纸 / 程序化亮色壁纸）。共 **' + N + ' 个样本**。');
    md.push('2. **实测背景**：临时把面的直接子节点 `visibility:hidden` → `Page.captureScreenshot` 整屏截图 → 页面内 canvas 解码 → 在面内 3×3 网格（x 20/50/80%、y 30/50/70%，避开圆角与描边）逐点取像素。');
    md.push('3. **实测前景**：取计算样式 `color`（实际绘制文字用的颜色；不把字形抗锯齿算进去）。');
    md.push('4. **实测对比度**：9 个背景采样点里**最坏**那个点与前景的对比度（WCAG 相对亮度公式，同 `src/core.js`）。');
    md.push('5. **模型对比度**：`data-m-skin-ratio`；**模型背景色**：`data-m-skin-c`（求解输出 C）。');
    md.push(`6. **判定**：通道最大差 ΔRGB ≤ ${MAX_DELTA_RGB} 且 |Δratio| ≤ ${MAX_DELTA_RATIO} → 一致；否则记「超差」。Δratio = 模型 − 实测最坏（正数表示实测比模型差）。超差**只记录并归因，不自动改模型**。`, '');
    md.push('## 汇总', '');
    md.push('| 指标 | 值 |', '|---|---|');
    md.push(`| 场景数 / 样本数 | ${scenarioLog.length} / ${N} |`);
    md.push(`| 一致 / 超差 | **${passed}** / **${failed.length}** |`);
    md.push(`| 模型最低对比度 | ${modelMin.toFixed(2)}:1 |`);
    md.push(`| 实测最低对比度（最坏点） | ${worstMeasured ? worstMeasured.measuredWorstRatio.toFixed(2) + ':1（' + SC_LABEL[worstMeasured.scenario] + ' · ' + worstMeasured.surface + '）' : '-'} |`);
    md.push(`| 模型未达标 / 未求解样本 | ${solvedBad.length} |`);
    md.push(`| 最大 ΔRGB（单点最坏） | ${worstRgb ? worstRgb.deltaRgbWorst + '（' + SC_LABEL[worstRgb.scenario] + ' · ' + worstRgb.surface + '）' : '-'} |`);
    md.push(`| 最大 ΔRGB（9 点均值） | ${samples.length ? Math.max(...samples.map(s => s.deltaRgbMean)).toFixed(1) : '-'} |`);
    md.push(`| 最大 \\|Δratio\\| | ${worstRatio ? worstRatio.absDeltaRatio.toFixed(2) + '（' + SC_LABEL[worstRatio.scenario] + ' · ' + worstRatio.surface + '，模型 ' + worstRatio.modelRatio + ' vs 实测最坏 ' + worstRatio.measuredWorstRatio + '）' : '-'} |`, '');
    if (wall) md.push(`> 自定义壁纸：\`${wall.wall}\` / “${wall.name || '-'}”；自适应面纱：深色 ${(scrimDark * 100).toFixed(0)}%（按壁纸平均亮度加厚，上限 86%）· 浅色 68%。`, '');

    md.push('## 逐样本明细', '');
    for (const sc of scenarioLog) {
      md.push(`### ${SC_LABEL[sc] || sc}`, '');
      md.push('| 面 | 模型 ratio | 实测最坏 ratio | Δratio | ΔRGB（最坏/均值） | 模型 C | 实测最坏 bg | 实测均值 bg | 判定 |', '|---|---|---|---|---|---|---|---|---|');
      for (const s of samples.filter(x => x.scenario === sc)) {
        md.push(`| ${s.surface} | ${s.modelRatio.toFixed(2)} | ${s.measuredWorstRatio.toFixed(2)} | ${s.deltaRatio >= 0 ? '+' : ''}${s.deltaRatio.toFixed(2)} | ${s.deltaRgbWorst} / ${s.deltaRgbMean} | \`${s.modelC}\` | \`${s.measuredWorstBg}\` | \`${s.measuredMeanBg}\` | ${s.pass ? '一致' : '**超差**'} |`);
      }
      md.push('');
    }

    md.push('## 超差清单', '');
    if (!failed.length) {
      md.push('本阈值下没有超差样本。');
    } else {
      md.push('| 场景 | 面 | 模型 ratio | 实测最坏 | Δratio | ΔRGB | 可能原因 |', '|---|---|---|---|---|---|---|');
      for (const s of failed) md.push(`| ${SC_LABEL[s.scenario] || s.scenario} | ${s.surface} | ${s.modelRatio.toFixed(2)} | ${s.measuredWorstRatio.toFixed(2)} | ${s.deltaRatio >= 0 ? '+' : ''}${s.deltaRatio.toFixed(2)} | ${s.deltaRgbWorst} | ${s.cause} |`);
      md.push('', '> 处置：按约定「超差只记录，不自动调模型」。是否把某类偏差纳入模型（例如把 `saturate()`、toast 的 20px 模糊、对话框整页背板混合纳入）另行评估。');
    }
    md.push('');
    md.push('## 读法（哪些偏差是预期的）', '');
    md.push('- **不透明浮层（菜单 / 选择器 / 气泡 / 工具提示，α=1）**：模型 C 就是面板自身颜色，实测应几乎为 0 偏差；它们入表是为了验证「写回与消费链路正确」。');
    md.push('- **对话框（α 0.92）与通知（α 0.93）**：背板只占 8% / 7%，模型对背板的近似（中心点单层卡面 + 遮罩）误差被不透明度压小。');
    md.push('- **卡面（α 0.72）**：背板占 28%，且皮肤驱动采样是 200×125 画布均值、未建模 `saturate(1.15)` 与壁纸面内方差 —— 偏差最可能出现在亮色壁纸场景的卡面上；3×3 最坏点还会额外吃进渐变。');
    md.push('- 本报告只对「无头 Chrome · DPR=1 · 本机 sRGB」负责；真实 WebView / 高分屏 / 广色域面板可能不同。');
    md.push('');
    md.push('## 复现', '');
    md.push('```bash', 'npm run pixel-audit           # 生成 docs/PIXEL-AUDIT.md 与 docs/pixel-audit.json', 'node test/pixel-audit.js --verbose   # 同时逐样本打印', '```', '');

    fs.writeFileSync(OUT_MD, md.join('\n'));
    fs.writeFileSync(OUT_JSON, JSON.stringify({
      at: now.toISOString(), viewport: [1440, 1000], dpr: 1, thresholds: { maxDeltaRgb: MAX_DELTA_RGB, maxDeltaRatio: MAX_DELTA_RATIO },
      scenarios: scenarioLog, summary: { samples: N, passed, failed: failed.length, modelMin, worstMeasuredRatio: worstMeasured && worstMeasured.measuredWorstRatio, worstDeltaRgb: worstRgb && worstRgb.deltaRgbWorst, worstAbsDeltaRatio: worstRatio && worstRatio.absDeltaRatio, unsolvedOrFail: solvedBad.length },
      samples,
    }, null, 2));

    console.log(`pixel-audit：${N} 样本，一致 ${passed}，超差 ${failed.length}；模型最低 ${modelMin.toFixed(2)}:1，实测最低 ${worstMeasured ? worstMeasured.measuredWorstRatio.toFixed(2) + ':1' : '-'}；最大 ΔRGB ${worstRgb ? worstRgb.deltaRgbWorst : '-'}，最大 |Δratio| ${worstRatio ? worstRatio.absDeltaRatio.toFixed(2) : '-'}`);
    console.log(`报告：docs/PIXEL-AUDIT.md · 数据：docs/pixel-audit.json`);
    if (errors.length) console.error('页面异常：', errors.slice(0, 3).join(' | '));
    if (solvedBad.length) {
      console.error('有样本未求解或模型未达标：');
      for (const s of solvedBad) console.error(`  ${s.scenario} · ${s.surface} · solved=${s.solved} ratio=${s.modelRatio}`);
    }
  } catch (e) {
    console.error('PIXEL-AUDIT ERROR', e && e.stack || e);
    process.exitCode = 1;
  } finally {
    try { cdp.close(); } catch (e) {}
    try { child.kill(); } catch (e) {}
    try { srv.close(); } catch (e) {}
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (e) {}
    process.exit(process.exitCode || 0);
  }
})();
