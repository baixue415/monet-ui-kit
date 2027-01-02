/* 无头 Chrome 冒烟测试：真实打开 index.html，验证主题、标准件交互与契约自检。
   用法：node test/smoke.js [--shots]（需要本机 Chrome 或 Edge，CHROME_PATH 可覆盖） */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { launch, startServer, sleep } = require('./cdp.js');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.argv.includes('--shots');
const results = [];
let failed = 0;

function check(name, cond, detail = '') {
  const ok = !!cond;
  if (!ok) failed++;
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
}

(async () => {
  const { srv, port } = await startServer(ROOT);
  const dbgPort = 9300 + Math.floor(Math.random() * 400);
  const userDir = path.join(os.tmpdir(), 'monet-kit-chrome-' + Date.now());
  const { child, cdp } = await launch(dbgPort, userDir, { w: 1440, h: 1000 });
  const errors = [];
  cdp.on(m => {
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push((d.exception && d.exception.description) || d.text || 'exception');
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map(a => a.value || a.description || '').join(' '));
    }
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    }
  });

  const evalJS = expr => cdp.eval(expr);
  const wait = ms => sleep(ms);

  async function pressTab() {
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
  }

  async function pressKey(key, code, keyCode) {
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }

  try {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await cdp.waitEvent('Page.loadEventFired', 15000);
    await wait(900);

    /* ---------- 加载与基础 ---------- */
    const boot = await evalJS(`({
      title: document.title,
      kit: typeof window.MonetKit,
      theme: typeof window.__theme,
      demos: document.querySelectorAll('[data-demo-id]').length,
      icons: document.querySelectorAll('[data-m-icon] svg').length,
      roles: Object.keys(window.__theme.roles).length,
      primary: getComputedStyle(document.documentElement).getPropertyValue('--md-sys-color-primary').trim(),
      mode: document.documentElement.dataset.mMode,
      seeds: window.__seeds ? window.__seeds().length : 0,
      swatches: document.querySelectorAll('.seed[data-seed]').length,
      seed0: (window.__theme.state.seed || '').toUpperCase(),
      cand0: (window.__seeds ? (window.__seeds()[0]?.hex || '') : '').toUpperCase(),
      seedPressed: document.querySelectorAll('.seed[data-seed][aria-pressed="true"]').length,
      audit: window.__audit()
    })`);
    check('页面加载：MonetKit 与主题运行时已注入', boot.kit === 'object' && boot.theme === 'object');
    check('标准样例 32 张、图标已水合', boot.demos === 32 && boot.icons > 20, `demos=${boot.demos} icons=${boot.icons}`);
    check('主题写入 49 个 M3 角色', boot.roles === 49 && /^#[0-9a-f]{6}$/i.test(boot.primary), `roles=${boot.roles} primary=${boot.primary}`);
    check('候选种子色：启动即从壁纸量化出 4 个、选中推荐项并只高亮 1 个', boot.seeds === 4 && boot.swatches === 4 && boot.seed0 !== '' && boot.seed0 === boot.cand0 && boot.seedPressed === 1, JSON.stringify({ seeds: boot.seeds, seed0: boot.seed0, cand0: boot.cand0, pressed: boot.seedPressed }));
    check('初始契约自检全部通过', boot.audit.failed.length === 0, `${boot.audit.passed}/${boot.audit.total}` + (boot.audit.failed.length ? ' 失败: ' + boot.audit.failed.map(f => f.id + '(' + f.detail + ')').join('; ') : ''));
    if (boot.audit.failed.length) console.log(JSON.stringify(boot.audit.failed, null, 2));

    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/01-desktop.png'));

    /* ---------- M2 皮肤驱动：玻璃卡面求解 ---------- */
    const skin0 = await evalJS(`(() => { const r = window.__skin.report(); const cards = [...document.querySelectorAll('.m-card[data-m-solved]')]; const el = cards[0]; const cs = el ? getComputedStyle(el) : null; return { visible: r.visible, min: r.minRatio, failed: r.failed, auto: r.auto, items: r.items.map(i => ({ n: i.name, s: i.status, ratio: i.ratio, hov: i.hoverRatio, sec: i.secRatio, pri: i.primaryRatio, pf: i.primaryFallback, a: i.alphaReq, a2: i.alpha })), solvedDom: cards.length, hasBg: el ? !!el.style.getPropertyValue('--m-skin-bg') : false, color: cs ? cs.color : '', onSurfaceVar: el ? el.style.getPropertyValue('--md-sys-color-on-surface') : '', hoverTint: el ? el.style.getPropertyValue('--m-hover-tint') : '', status: (document.getElementById('skinStatus').textContent || '').replace(/\s+/g, ' ').trim() }; })()`);
    check('皮肤驱动：首屏玻璃卡面已求解，数量与状态行一致', skin0.visible >= 1 && skin0.solvedDom >= skin0.visible && skin0.items.length === skin0.visible && skin0.status.includes('玻璃求解') && skin0.status.includes(skin0.visible + ' 个可见面'), JSON.stringify({ visible: skin0.visible, solvedDom: skin0.solvedDom, status: skin0.status }));
    check('皮肤驱动：全部求解面 ratio ≥ 4.5、hover 后不降、次级与主色也达标', skin0.failed === 0 && skin0.items.every(i => i.ratio >= 4.5 && i.hov >= i.ratio - 1e-9 && i.sec >= 4.5 && (i.pf || i.pri >= 4.5)), JSON.stringify(skin0.items.map(i => [i.n, i.s, +i.ratio.toFixed(2), +i.hov.toFixed(2), +i.sec.toFixed(2), +(i.pri || 0).toFixed(2), i.pf])));
    check('皮肤驱动：求解令牌写入卡面（--m-skin-bg / 局部 on-surface / hover tint）', skin0.hasBg && /^#/.test(skin0.onSurfaceVar) && !!skin0.color && skin0.hoverTint.length > 0, JSON.stringify({ hasBg: skin0.hasBg, onSurfaceVar: skin0.onSurfaceVar, color: skin0.color, hoverTint: skin0.hoverTint }));
    check('皮肤驱动：报告含可复核字段（α 请求→实际、auto）', skin0.auto === true && skin0.items.every(i => typeof i.a === 'number' && i.a2 >= i.a && Number.isFinite(i.ratio)), 'auto=' + skin0.auto);

    /* ---------- 主题控制台 ---------- */
    const seedChange = await evalJS(`(() => {
      const before = window.__theme.roles.primary;
      const cur = window.__theme.state.seed.toUpperCase();
      const target = [...document.querySelectorAll('.seed[data-seed]')].find(b => b.dataset.seed.toUpperCase() !== cur);
      const hex = target.dataset.seed.toUpperCase();
      target.click();
      return { before, after: window.__theme.roles.primary, seed: window.__theme.state.seed.toUpperCase(), clicked: hex,
        pressed: target.getAttribute('aria-pressed'), pressedCount: document.querySelectorAll('.seed[data-seed][aria-pressed="true"]').length,
        varOnRoot: getComputedStyle(document.documentElement).getPropertyValue('--md-sys-color-primary').trim().toUpperCase() };
    })()`);
    check('点候选种子色：整套主题重算并写回 CSS 变量（只高亮被点中的那张）', seedChange.before !== seedChange.after && seedChange.seed === seedChange.clicked && seedChange.pressed === 'true' && seedChange.pressedCount === 1 && seedChange.varOnRoot === seedChange.after.toUpperCase(), `${seedChange.before} → ${seedChange.after}`);

    /* 自检不是装饰：注入一个缺 type 的按钮，必须被抓住 */
    const negative = await evalJS(`(() => { const b = document.createElement('button'); b.className = 'm-btn'; b.textContent = '坏按钮'; document.body.appendChild(b); const r = window.__audit(); b.remove(); return { failed: r.failed.map(f => f.id), after: window.__audit().failed.length }; })()`);
    check('契约自检能抓错：缺 type 的按钮被标记，移除后恢复', negative.failed.includes('button-type') && negative.after === 0, JSON.stringify(negative));

    /* 皮肤断言也能抓错：把一张已求解卡片临时标成未达标 */
    const skinNegative = await evalJS(`(() => { const el = document.querySelector('.m-card[data-m-solved]'); const old = el.dataset.mSolved; const oldR = el.dataset.mSkinRatio; el.dataset.mSolved = 'fail'; el.dataset.mSkinRatio = '4.10'; const r = window.__audit(); el.dataset.mSolved = old; el.dataset.mSkinRatio = oldR; return { failed: r.failed.map(f => f.id), after: window.__audit().failed.length }; })()`);
    check('契约自检能抓错：被标「未达标」的卡面触发 skin-contrast，恢复后全绿', skinNegative.failed.includes('skin-contrast') && skinNegative.after === 0, JSON.stringify(skinNegative));

    /* 重置主题 + 从壁纸取色（种子都回到当前壁纸候选[0]） */
    await evalJS(`document.getElementById('btnThemeReset').click(); 'ok'`);
    await wait(380);
    const resetRes = await evalJS(`({ seed: window.__theme.state.seed.toUpperCase(), cand0: (window.__seeds()[0]?.hex || '').toUpperCase(), swatches: document.querySelectorAll('.seed[data-seed]').length, pressed: [...document.querySelectorAll('.seed[data-seed]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.seed), dark: window.__theme.state.dark, alpha: window.__theme.state.alpha, style: window.__theme.state.style, blur: window.__theme.state.blur, radius: window.__theme.state.radius })`);
    check('重置主题：种子回到当前壁纸候选[0]，风格/明暗/材质参数回默认', resetRes.seed === resetRes.cand0 && resetRes.swatches === 4 && resetRes.pressed.length === 1 && resetRes.pressed[0].toUpperCase() === resetRes.seed && resetRes.dark === true && resetRes.alpha === 0.72 && resetRes.style === 'tonalSpot' && resetRes.blur === 18 && resetRes.radius === 1, JSON.stringify(resetRes));

    await evalJS(`(() => { const cur = window.__theme.state.seed.toUpperCase(); const b = [...document.querySelectorAll('.seed[data-seed]')].find(x => x.dataset.seed.toUpperCase() !== cur); b.click(); return 1; })()`);
    await wait(220);
    await evalJS(`document.getElementById('btnSeedWall').click(); 'ok'`);
    await wait(320);
    const wallRes = await evalJS(`({ seed: window.__theme.state.seed.toUpperCase(), cand0: (window.__seeds()[0]?.hex || '').toUpperCase(), toast: document.querySelector('.m-toast__title')?.textContent, desc: document.querySelector('.m-toast__desc')?.textContent || '' })`);
    check('从壁纸取色：重新量化 4 个候选种子并回到推荐项，toast 报候选已更新', wallRes.seed === wallRes.cand0 && wallRes.toast === '已从壁纸取色' && wallRes.desc.includes('候选种子色') && wallRes.desc.includes(wallRes.cand0), JSON.stringify(wallRes));
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(800);

    /* 自动抬升开关 + 求解报告弹窗 */
    await evalJS(`document.getElementById('chkSkinAuto').click(); 'ok'`);
    await wait(350);
    const autoOff = await evalJS(`({ auto: window.__skin.report().auto, checked: document.getElementById('chkSkinAuto').checked, status: document.getElementById('skinStatus').textContent })`);
    await evalJS(`document.getElementById('chkSkinAuto').click(); 'ok'`);
    await wait(350);
    const autoOn = await evalJS(`({ auto: window.__skin.report().auto, checked: document.getElementById('chkSkinAuto').checked })`);
    check('自动抬升开关：与皮肤驱动 auto 状态双向同步', autoOff.auto === false && autoOff.checked === false && autoOff.status.includes('自动抬升关') && autoOn.auto === true && autoOn.checked === true, JSON.stringify({ autoOff: autoOff.auto, status: autoOff.status, autoOn }));

    await evalJS(`document.getElementById('btnSkinReport').click(); 'ok'`);
    await wait(350);
    const skinDlg = await evalJS(`(() => { const d = document.getElementById('dlg-skin'); return { open: d.dataset.state === 'open', items: d.querySelectorAll('.skin__item').length, summary: d.querySelector('[data-skin-summary]').textContent.replace(/\\s+/g, ' ').trim(), chips: d.querySelectorAll('.skin__chip').length }; })()`);
    check('求解报告弹窗：列出当前可见卡面的对比度 / α / 色值并带色块', skinDlg.open === true && skinDlg.items >= 1 && skinDlg.summary.includes('可见面') && skinDlg.chips >= 4 * skinDlg.items, JSON.stringify({ open: skinDlg.open, items: skinDlg.items, chips: skinDlg.chips, summary: skinDlg.summary.slice(0, 44) }));
    await pressKey('Escape', 'Escape', 27);
    await wait(250);

    /* 壁纸：导入亮色图片 → 自动取色 + 自适应面纱 + 重新求解；恢复默认 */
    const bankBefore = await evalJS(`(() => { const cv = document.getElementById('m-wallpaper'); return { wall: cv.dataset.wall, rev: cv.dataset.wallRev, seed: window.__theme.state.seed.toUpperCase(), cands: window.__seeds().map(s => s.hex) }; })()`);
    await evalJS(`(async () => {
      const c = document.createElement('canvas'); c.width = 480; c.height = 300;
      const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, 0, 480, 300); grd.addColorStop(0, '#ffe680'); grd.addColorStop(0.55, '#ff9e5e'); grd.addColorStop(1, '#ff5f7a');
      g.fillStyle = grd; g.fillRect(0, 0, 480, 300);
      for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.08 + i * 0.012) + ')'; g.beginPath(); g.arc(60 + i * 40, 70 + (i % 3) * 64, 46, 0, 6.3); g.fill(); }
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      const file = new File([blob], 'warm-sunset-test.png', { type: 'image/png' });
      const dt = new DataTransfer(); dt.items.add(file);
      const inp = document.getElementById('wallFile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
      return 'sent';
    })()`);
    await wait(950);
    const wallAfter = await evalJS(`(() => { const cv = document.getElementById('m-wallpaper'); const r = window.__skin.report(); const cs = getComputedStyle(document.documentElement); const seeds = window.__seeds(); return { wall: cv.dataset.wall, name: cv.dataset.wallName || '', rev: cv.dataset.wallRev, status: document.getElementById('wallStatus').textContent, resetHidden: document.getElementById('btnWallReset').hidden, seed: window.__theme.state.seed.toUpperCase(), cands: seeds.map(s => s.hex), labels: seeds.map(s => s.label), swatches: [...document.querySelectorAll('.seed[data-seed]')].map(b => b.dataset.seed.toUpperCase() + '|' + b.getAttribute('aria-pressed')), seedCount: document.getElementById('seedCount').textContent, lum: +window.__theme.state.wallLum.toFixed(3), scrimPct: cs.getPropertyValue('--m-scrim-pct').trim(), visible: r.visible, min: r.minRatio, failed: r.failed, toast: document.querySelector('.m-toast__title')?.textContent || '', desc: document.querySelector('.m-toast__desc')?.textContent || '' }; })()`);
    check('导入壁纸：画布切到自定义、名称/状态同步、候选种子色重算并选中新推荐项', wallAfter.wall === 'custom' && wallAfter.name === 'warm sunset test' && +wallAfter.rev > +bankBefore.rev && wallAfter.status.includes('warm sunset test') && wallAfter.resetHidden === false && /^#[0-9a-f]{6}$/i.test(wallAfter.seed) && wallAfter.seed !== bankBefore.seed && JSON.stringify(wallAfter.cands) !== JSON.stringify(bankBefore.cands) && wallAfter.cands.length === 4 && wallAfter.cands[0] === wallAfter.seed && wallAfter.swatches.length === 4 && wallAfter.swatches[0] === wallAfter.seed + '|true' && wallAfter.swatches.filter(s => s.endsWith('|true')).length === 1 && wallAfter.seedCount === '4 / 4' && wallAfter.toast === '壁纸已更换' && wallAfter.desc.includes('候选种子色已更新'), JSON.stringify({ before: bankBefore, wall: wallAfter.wall, seed: wallAfter.seed, cands: wallAfter.cands, labels: wallAfter.labels, swatches: wallAfter.swatches, status: wallAfter.status }));
    check('导入亮壁纸：面纱自动加厚、可见玻璃面全部重新求解且仍 ≥ 4.5', wallAfter.lum > 0.35 && parseInt(wallAfter.scrimPct, 10) > 40 && wallAfter.visible >= 1 && wallAfter.failed === 0 && wallAfter.min >= 4.5 && wallAfter.desc.includes('重新求解'), JSON.stringify({ lum: wallAfter.lum, scrimPct: wallAfter.scrimPct, visible: wallAfter.visible, min: +wallAfter.min.toFixed(2), failed: wallAfter.failed, toast: wallAfter.desc }));
    await evalJS(`document.getElementById('btnWallReset').click(); 'ok'`);
    await wait(750);
    const wallReset = await evalJS(`(() => { const cv = document.getElementById('m-wallpaper'); const cs = getComputedStyle(document.documentElement); const r = window.__skin.report(); const seeds = window.__seeds(); return { wall: cv.dataset.wall, name: cv.dataset.wallName || '', status: document.getElementById('wallStatus').textContent, resetHidden: document.getElementById('btnWallReset').hidden, seed: window.__theme.state.seed.toUpperCase(), cands: seeds.map(s => s.hex), swatches: [...document.querySelectorAll('.seed[data-seed]')].map(b => b.dataset.seed.toUpperCase() + '|' + b.getAttribute('aria-pressed')), lum: +window.__theme.state.wallLum.toFixed(3), scrimPct: cs.getPropertyValue('--m-scrim-pct').trim(), failed: r.failed, min: r.minRatio, toast: document.querySelector('.m-toast__title')?.textContent || '', desc: document.querySelector('.m-toast__desc')?.textContent || '' }; })()`);
    check('恢复默认壁纸：画布/名称/面纱回默认，候选种子重算回默认壁纸的 4 个并选中推荐项', wallReset.wall === 'default' && wallReset.name === '' && wallReset.status.includes('默认渐变') && wallReset.resetHidden === true && wallReset.cands.length === 4 && wallReset.seed === wallReset.cands[0] && wallReset.cands[0] === bankBefore.cands[0] && wallReset.swatches.length === 4 && wallReset.swatches[0] === wallReset.seed + '|true' && wallReset.lum < 0.1 && parseInt(wallReset.scrimPct, 10) === 32 && wallReset.failed === 0 && wallReset.min >= 4.5 && wallReset.toast === '已恢复默认壁纸' && wallReset.desc.includes('候选种子色'), JSON.stringify({ wall: wallReset.wall, cands: wallReset.cands, seed: wallReset.seed, boot0: bankBefore.cands[0], scrimPct: wallReset.scrimPct, toast: wallReset.desc }));
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(700);

    await evalJS(`(() => { const inp = document.querySelector('[data-theme-param="alpha"]'); inp.value = '0.9'; inp.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    await wait(260);
    const alphaChange = await evalJS(`(() => { const card = document.querySelector('.m-card'); const inp = document.querySelector('[data-theme-param="alpha"]'); return { alpha: window.__theme.state.alpha, cssVar: getComputedStyle(document.documentElement).getPropertyValue('--m-alpha').trim(), bg: getComputedStyle(card).backgroundColor, fill: inp.style.getPropertyValue('--m-fill'), label: document.querySelector('[data-theme-val="alpha"]').textContent }; })()`);
    check('拖 alpha 滑杆：CSS 变量、卡片背景、读数同步', alphaChange.alpha === 0.9 && alphaChange.cssVar === '0.9' && alphaChange.bg.includes('0.9') && alphaChange.label === '0.90', `bg=${alphaChange.bg} fill=${alphaChange.fill}`);

    const contrastChange = await evalJS(`(() => {
      const before = window.__theme.roles['on-surface'];
      const btns = [...document.querySelectorAll('[data-theme-mode]')];
      btns.find(b => b.dataset.themeMode === 'light').click();
      const light = { mode: document.documentElement.dataset.mMode, surface: window.__theme.roles.surface, btnPressed: btns.find(b => b.dataset.themeMode === 'light').getAttribute('aria-pressed') };
      btns.find(b => b.dataset.themeMode === 'dark').click();
      return { before, light };
    })()`);
    check('切浅色：角色整体换板，按钮 aria-pressed 更新', contrastChange.light.mode === 'light' && contrastChange.light.surface !== '#141218' && contrastChange.light.btnPressed === 'true', JSON.stringify(contrastChange.light));

    /* 滚动条跟随主题（不再用系统默认黑色） */
    const scrollTheme = await evalJS(`(() => { const read = () => { const cs = getComputedStyle(document.documentElement); const pre = document.querySelector('.demo__code pre'); return { scheme: cs.colorScheme, root: cs.scrollbarColor, pre: getComputedStyle(pre).scrollbarColor }; }; const btns = [...document.querySelectorAll('[data-theme-mode]')]; const dark = read(); btns.find(b => b.dataset.themeMode === 'light').click(); const light = read(); btns.find(b => b.dataset.themeMode === 'dark').click(); return { dark, light }; })()`);
    check('滚动条跟随主题：深/浅 scrollbar-color 不同且日间不再是系统黑', scrollTheme.dark.scheme.includes('dark') && scrollTheme.light.scheme.includes('light') && scrollTheme.dark.root !== scrollTheme.light.root && scrollTheme.dark.pre === scrollTheme.dark.root && scrollTheme.light.pre === scrollTheme.light.root && !/^rgb\(0, 0, 0\)/.test(scrollTheme.light.root), JSON.stringify({ dark: scrollTheme.dark.root, light: scrollTheme.light.root }));

    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/02-theme.png'));

    /* 滚动到下方：新进入视口的卡面按当前位置重新采样求解 */
    const beforeScrollNames = skin0.items.map(i => i.n);
    await evalJS(`document.documentElement.style.scrollBehavior = 'auto'; document.getElementById('sec-overlay').scrollIntoView({ block: 'start' }); 'ok'`);
    await wait(650);
    const skin1 = await evalJS(`(() => { const r = window.__skin.report(); return { visible: r.visible, min: r.minRatio, failed: r.failed, names: r.items.map(i => i.name), solvedDom: document.querySelectorAll('.m-card[data-m-solved]').length, status: document.getElementById('skinStatus').textContent }; })()`);
    check('皮肤驱动：滚动后下方卡面被重新求解（仍全部 ≥ 4.5）', skin1.visible >= 1 && skin1.failed === 0 && skin1.min >= 4.5 && skin1.names.some(n => !beforeScrollNames.includes(n)), JSON.stringify({ visible: skin1.visible, names: skin1.names, min: +skin1.min.toFixed(2), solvedDom: skin1.solvedDom }));
    await evalJS(`window.scrollTo(0, 0); 'ok'`);
    await wait(500);

    /* ---------- 选择器（控制台风格选择器） ---------- */
    await evalJS(`document.querySelector('.m-select[data-id="theme-style"] [data-part="trigger"]').click()`);
    await wait(250);
    const selOpen = await evalJS(`(() => { const s = document.querySelector('.m-select[data-id="theme-style"]'); const c = s.querySelector('[data-part="content"]'); return { open: s.querySelector('[data-part="trigger"]').getAttribute('aria-expanded'), hidden: c.hidden, role: c.getAttribute('role'), combo: s.querySelector('[data-part="trigger"]').getAttribute('role') }; })()`);
    check('选择器：点击 trigger 打开 listbox（role=combobox/listbox）', selOpen.open === 'true' && selOpen.hidden === false && selOpen.role === 'listbox' && selOpen.combo === 'combobox', JSON.stringify(selOpen));
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/03-select-open.png'));
    await pressKey('ArrowDown', 'ArrowDown', 40);
    await wait(120);
    await pressKey('Enter', 'Enter', 13);
    await wait(350);
    const selAfter = await evalJS(`(() => { const s = document.querySelector('.m-select[data-id="theme-style"]'); return { style: window.__theme.state.style, expanded: s.querySelector('[data-part="trigger"]').getAttribute('aria-expanded'), value: s.querySelector('[data-part="value-text"]').textContent.trim(), contentHidden: s.querySelector('[data-part="content"]').hidden }; })()`);
    check('选择器：方向键 + Enter 改变主题风格并收起', selAfter.style === 'vibrant' && selAfter.expanded === 'false' && selAfter.contentHidden === true && selAfter.value.includes('vibrant'), JSON.stringify(selAfter));

    /* ---------- 按钮演示 toast ---------- */
    await evalJS(`document.querySelector('[data-demo-toast]').click()`);
    await wait(450);
    const toast1 = await evalJS(`(() => { const t = document.querySelector('.m-toast'); const r = document.querySelector('.m-toaster'); return { count: document.querySelectorAll('.m-toast').length, title: t && t.querySelector('.m-toast__title').textContent, tone: t && t.dataset.tone, role: t && t.getAttribute('role'), live: r && r.getAttribute('aria-live'), regionRole: r && r.getAttribute('role') }; })()`);
    check('toast：点击演示按钮出现通知（aria-live 区域）', toast1.count === 1 && toast1.title === '已保存' && toast1.tone === 'success' && toast1.role === 'status' && toast1.live === 'polite', JSON.stringify(toast1));
    await evalJS(`document.querySelector('.m-toast [data-part="close-trigger"]').click()`);
    await wait(700);
    const toastAfter = await evalJS(`document.querySelectorAll('.m-toast').length`);
    check('toast：关闭按钮可移除通知', toastAfter === 0, `剩下 ${toastAfter}`);

    /* ---------- 通知生命周期：合并 / 上限 / 自动消失 / 悬停暂停 / 撤销 / 静音 ---------- */
    const toastInfo = () => evalJS(`[...document.querySelectorAll('.m-toast')].map(t => { const r = t.getBoundingClientRect(); return { title: t.querySelector('.m-toast__title')?.textContent || '', desc: t.querySelector('.m-toast__desc')?.textContent || '', state: t.dataset.state, paused: t.hasAttribute('data-paused'), tone: t.dataset.tone, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), action: t.querySelector('[data-part="action-trigger"]')?.textContent || '', actionHidden: t.querySelector('[data-part="action-trigger"]')?.hidden }; })`);

    await evalJS(`for (let i = 0; i < 4; i++) window.MonetKit.toast({ title: '重复通知', description: '同文案只留一张', tone: 'info', duration: 1400 }); 'ok'`);
    await wait(200);
    const dedupe = await toastInfo();
    check('通知去重：连续 4 次同文案只保留 1 张', dedupe.length === 1 && dedupe[0].title === '重复通知', `count=${dedupe.length}`);
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(700);

    await evalJS(`['A', 'B', 'C', 'D'].forEach(x => window.MonetKit.toast({ title: '上限 ' + x, description: '上限演示', tone: 'info', duration: 1300 })); 'ok'`);
    await wait(600);
    const capped = await toastInfo();
    await wait(4000);
    const drained = await toastInfo();
    const cappedTitles = capped.map(t => t.title).join(' / ');
    check('通知溢出（AntD 式）：4 连发只留最新 3 张，最早的被顶掉、不排队', capped.length === 3 && cappedTitles === '上限 D / 上限 C / 上限 B', `同时 ${capped.length} 张：${cappedTitles}`);
    const stackOk = capped.length === 3
      && capped.every((t, i) => i === 0 || capped[i - 1].top - t.bottom >= 6)
      && capped.every(t => t.top >= 0 && t.bottom <= 1000 && t.left >= 0 && t.right <= 1440)
      && capped[0].bottom > capped[1].bottom && capped[1].bottom > capped[2].bottom;
    check('通知逐行堆叠：3 行互不重叠、新卡片贴角、旧卡片上移、都在视口内', stackOk, JSON.stringify(capped.map(t => [t.title, t.top, t.bottom])));
    check('通知生命周期：3 张（含被顶掉后新上屏的）全部自动消失（无滞留）', drained.length === 0, `约 4.6 秒后剩 ${drained.length} 张`);

    /* ---------- 通知历史：被顶掉的进历史、可回看、可销项 ---------- */
    const histState = await evalJS(`(() => { const h = window.MonetKit.toastHistory(); const a = h.entries.find(e => e.title === '上限 A'); const d = h.entries.find(e => e.title === '上限 D'); return { pendingBefore: h.pending, aOutcome: a && a.outcome, aDone: a && a.done, dOutcome: d && d.outcome, total: h.entries.length, badge: document.querySelector('[data-history-count]').textContent, badgeHidden: document.querySelector('[data-history-count]').hidden }; })()`);
    check('通知历史：被顶掉的那条 outcome=evicted、待销项计数与顶栏徽标同步', histState.aOutcome === 'evicted' && histState.aDone === false && histState.dOutcome === 'closed' && histState.pendingBefore >= 1 && histState.badgeHidden === false && +histState.badge === histState.pendingBefore, JSON.stringify(histState));

    await evalJS(`document.getElementById('btnToastHistory').click(); 'ok'`);
    await wait(350);
    const histOpen = await evalJS(`(() => { const d = document.getElementById('dlg-history'); const rows = [...d.querySelectorAll('.hist__item')]; const pend = rows.filter(r => r.dataset.pending === 'true'); return { open: d.dataset.state === 'open', rows: rows.length, pendingRows: pend.length, titles: rows.map(r => r.querySelector('.hist__title').textContent), toggles: rows.every(r => !!r.querySelector('[data-hist-toggle]')), summary: d.querySelector('[data-history-summary]').textContent.replace(/\\s+/g, ' ').trim(), firstPending: pend[0] && pend[0].querySelector('.hist__title').textContent }; })()`);
    check('通知历史面板：打开后列出记录，被顶掉的标「待销项」并带「销项」按钮', histOpen.open === true && histOpen.rows >= 4 && histOpen.pendingRows >= 1 && histOpen.titles.includes('上限 A') && histOpen.toggles === true && histOpen.firstPending === '上限 A' && histOpen.summary.includes('待销项'), JSON.stringify({ open: histOpen.open, rows: histOpen.rows, pendingRows: histOpen.pendingRows, first: histOpen.firstPending, summary: histOpen.summary.slice(0, 48) }));
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/09-history.png'));

    await evalJS(`document.querySelector('.hist__item[data-pending="true"] [data-hist-toggle]').click(); 'ok'`);
    await wait(250);
    const histAfterOne = await evalJS(`(() => { const h = window.MonetKit.toastHistory(); const a = h.entries.find(e => e.title === '上限 A'); const row = document.querySelector('.hist__item[data-hist-id="' + a.id + '"]'); return { done: a.done, pending: h.pending, rowDone: row && row.dataset.done, rowPending: row && row.dataset.pending, togglePressed: row && row.querySelector('[data-hist-toggle]').getAttribute('aria-pressed'), toggleText: row && row.querySelector('[data-hist-toggle]').textContent.trim(), badge: document.querySelector('[data-history-count]').textContent, badgeHidden: document.querySelector('[data-history-count]').hidden }; })()`);
    check('销项：单条标记已处理，待销项与徽标同步减少', histAfterOne.done === true && histAfterOne.rowDone === 'true' && histAfterOne.rowPending === 'false' && histAfterOne.togglePressed === 'true' && histAfterOne.toggleText === '已销项' && (histAfterOne.badgeHidden || +histAfterOne.badge === histAfterOne.pending), JSON.stringify(histAfterOne));

    await evalJS(`document.getElementById('histAllDone').click(); 'ok'`);
    await wait(200);
    const histAllDone = await evalJS(`(() => { const h = window.MonetKit.toastHistory(); return { pending: h.pending, allDone: h.entries.every(e => e.done), badgeHidden: document.querySelector('[data-history-count]').hidden }; })()`);
    check('全部销项：待销项清零、顶栏徽标隐藏', histAllDone.pending === 0 && histAllDone.allDone === true && histAllDone.badgeHidden === true, JSON.stringify(histAllDone));

    await evalJS(`document.getElementById('histClear').click(); 'ok'`);
    await wait(200);
    const histCleared = await evalJS(`(() => { const h = window.MonetKit.toastHistory(); const d = document.getElementById('dlg-history'); return { entries: h.entries.length, listText: d.querySelector('[data-history-list]').textContent.replace(/\\s+/g, ' ').trim().slice(0, 40) }; })()`);
    check('清空已销项：历史列表清空并显示空态', histCleared.entries === 0 && histCleared.listText.includes('还没有通知记录'), JSON.stringify(histCleared));
    await pressKey('Escape', 'Escape', 27);
    await wait(250);

    await evalJS(`window.MonetKit.toast({ title: '悬停暂停', description: '移上去计时停住', tone: 'info', duration: 700 }); 'ok'`);
    await wait(200);
    const tHover = (await toastInfo())[0];
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: tHover.x, y: tHover.y });
    await wait(250);
    const hovered = (await toastInfo())[0];
    await wait(1000);
    const stillHovered = (await toastInfo())[0];
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
    await wait(650);
    const resumed = await toastInfo();
    await wait(1100);
    const afterResume = await toastInfo();
    check('通知悬停暂停：超时仍保留，移开后继续计时并消失', !!hovered && hovered.paused === true && !!stillHovered && resumed.length === 1 && resumed[0].paused === false && afterResume.length === 0, JSON.stringify({ paused: hovered && hovered.paused, stillHovered: !!stillHovered, resumedPaused: resumed[0] && resumed[0].paused, after: afterResume.length }));

    await evalJS(`window.__undone = 0; window.MonetKit.toast({ title: '已删除一项', description: '演示撤销', tone: 'info', action: { label: '撤销', onClick: () => { window.__undone++; } } }); 'ok'`);
    await wait(250);
    const withAction = (await toastInfo())[0];
    await evalJS(`document.querySelector('.m-toast [data-part="action-trigger"]').click(); 'ok'`);
    await wait(700);
    const undoState = await evalJS(`({ undone: window.__undone, left: document.querySelectorAll('.m-toast').length })`);
    check('可撤销通知：action 按钮触发回调并收起卡片', !!withAction && withAction.action === '撤销' && withAction.actionHidden === false && undoState.undone === 1 && undoState.left === 0, JSON.stringify({ action: withAction && withAction.action, undoState }));

    await evalJS(`document.getElementById('btnToastMute').click(); 'ok'`);
    await wait(120);
    const muteOn = await evalJS(`(() => { const b = document.getElementById('btnToastMute'); return { pressed: b.getAttribute('aria-pressed'), muted: window.MonetKit.toastsMuted(), text: b.textContent.trim() }; })()`);
    await evalJS(`window.MonetKit.toast({ title: '静音中 A', duration: 600 }); window.MonetKit.toast({ title: '静音中 B', duration: 600 }); 'ok'`);
    await wait(200);
    const whileMuted = await toastInfo();
    const mutedHistory = await evalJS(`(() => { const h = window.MonetKit.toastHistory(); return { muted: h.entries.filter(e => e.outcome === 'muted').length, pending: h.pending, lastTwo: h.entries.slice(0, 2).map(e => e.title) }; })()`);
    const muteLabel = await evalJS(`document.getElementById('btnToastMute').textContent.trim()`);
    await evalJS(`document.getElementById('btnToastMute').click(); 'ok'`);
    await wait(350);
    const afterUnmute = await toastInfo();
    const muteOff = await evalJS(`(() => { const b = document.getElementById('btnToastMute'); return { pressed: b.getAttribute('aria-pressed'), muted: window.MonetKit.toastsMuted(), text: b.textContent.trim() }; })()`);
    check('暂时屏蔽：静音期间不弹新卡片、计数，并记入历史待销项', muteOn.pressed === 'true' && muteOn.muted === true && whileMuted.length === 0 && muteLabel.includes('未显示 2') && mutedHistory.muted === 2 && mutedHistory.pending === 2, JSON.stringify({ muteOn: muteOn.text, whileMuted: whileMuted.length, muteLabel, mutedHistory }));
    check('解除静音：恢复并汇总被抑制的条数', muteOff.pressed === 'false' && afterUnmute.length === 1 && afterUnmute[0].title === '静音结束' && afterUnmute[0].desc.includes('2 条'), JSON.stringify({ muteOff: muteOff.text, after: afterUnmute.map(t => t.title + ' / ' + t.desc) }));
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(700);


    /* ---------- 对话框 ---------- */
    await evalJS(`document.querySelector('[data-m-dialog-open="dlg-demo"]').click()`);
    await wait(300);
    const dlgOpen = await evalJS(`(() => { const d = document.getElementById('dlg-demo'); const c = d.querySelector('[data-part="content"]'); const a = document.activeElement; return { hidden: c.hidden, state: d.dataset.state, role: c.getAttribute('role'), modal: c.getAttribute('aria-modal'), labelledby: c.getAttribute('aria-labelledby'), describedby: c.getAttribute('aria-describedby'), titleId: d.querySelector('[data-part="title"]').id, focusInside: c.contains(a) }; })()`);
    check('对话框：打开后 role=dialog、aria-modal、标题/描述关联、焦点进入', dlgOpen.hidden === false && dlgOpen.state === 'open' && dlgOpen.role === 'dialog' && dlgOpen.modal === 'true' && dlgOpen.labelledby === dlgOpen.titleId && !!dlgOpen.describedby && dlgOpen.focusInside, JSON.stringify(dlgOpen));
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/04-dialog.png'));
    await pressKey('Escape', 'Escape', 27);
    await wait(300);
    const dlgClosed = await evalJS(`(() => { const d = document.getElementById('dlg-demo'); const c = d.querySelector('[data-part="content"]'); const a = document.activeElement; return { hidden: c.hidden, state: d.dataset.state, focusBack: a && a.getAttribute('data-m-dialog-open') === 'dlg-demo' }; })()`);
    check('对话框：Esc 关闭并归还焦点到触发按钮', dlgClosed.hidden === true && dlgClosed.state === 'closed' && dlgClosed.focusBack === true, JSON.stringify(dlgClosed));

    await evalJS(`document.querySelector('[data-m-dialog-open="dlg-demo"]').click()`);
    await wait(250);
    await evalJS(`document.querySelector('#dlg-demo [data-m-dialog-confirm]').click()`);
    await wait(500);
    const dlgConfirm = await evalJS(`({ hidden: document.querySelector('#dlg-demo [data-part="content"]').hidden, toast: document.querySelector('.m-toast__title')?.textContent })`);
    check('对话框：确认按钮关闭并触发演示 toast', dlgConfirm.hidden === true && dlgConfirm.toast === '已删除「旧工作区」', JSON.stringify(dlgConfirm));
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click())`);
    await wait(600);

    /* ---------- 菜单 ---------- */
    await evalJS(`document.querySelector('[data-m-menu] [data-part="trigger"]').click()`);
    await wait(250);
    const menuOpen = await evalJS(`(() => { const m = document.querySelector('[data-m-menu]'); const c = m.querySelector('[data-part="content"]'); return { hidden: c.hidden, role: c.getAttribute('role'), expanded: m.querySelector('[data-part="trigger"]').getAttribute('aria-expanded'), firstHighlight: !!c.querySelector('[data-highlighted]') }; })()`);
    check('菜单：打开后 role=menu、aria-expanded=true', menuOpen.hidden === false && menuOpen.role === 'menu' && menuOpen.expanded === 'true', JSON.stringify(menuOpen));
    await pressKey('ArrowDown', 'ArrowDown', 40);
    await wait(150);
    const hi = await evalJS(`document.querySelector('[data-m-menu] [data-highlighted]')?.dataset.value || null`);
    check('菜单：方向键移动高亮项', hi === 'rename', `highlighted=${hi}`);
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/05-menu.png'));
    await pressKey('Enter', 'Enter', 13);
    await wait(450);
    const menuAfter = await evalJS(`({ hidden: document.querySelector('[data-m-menu] [data-part="content"]').hidden, toast: document.querySelector('.m-toast__title')?.textContent })`);
    check('菜单：Enter 选择后收起并派发 m-select → toast', menuAfter.hidden === true && menuAfter.toast === '已选择：重命名', JSON.stringify(menuAfter));

    /* ---------- 工具提示（键盘聚焦；先滚入视口，Zag 在滚动时会关闭提示） ---------- */
    await wait(250);
    await evalJS("document.documentElement.style.scrollBehavior = 'auto'; 'ok'");
    await pressTab();
    await wait(260);
    await evalJS("document.querySelector('[data-m-tooltip] [data-part=\"trigger\"]').scrollIntoView({ block: 'center' }); 'ok'");
    await wait(180);
    await evalJS("document.querySelector('[data-m-tooltip] [data-part=\"trigger\"]').focus(); 'ok'");
    await wait(320);
    const tipOpen = await evalJS(`(() => { const t = document.querySelector('[data-m-tooltip]'); const c = t.querySelector('[data-part="content"]'); const b = t.querySelector('[data-part="trigger"]'); return { hidden: c.hidden, role: c.getAttribute('role'), text: c.textContent.trim(), describedby: b.getAttribute('aria-describedby'), focused: document.activeElement === b }; })()`);
    check('工具提示：键盘聚焦后出现（role=tooltip + aria-describedby）', tipOpen.hidden === false && tipOpen.role === 'tooltip' && tipOpen.text.includes('复制') && !!tipOpen.describedby && tipOpen.focused, JSON.stringify(tipOpen));
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/06-tooltip.png'));
    await pressKey('Escape', 'Escape', 27);
    await wait(250);
    const tipClosed = await evalJS(`document.querySelector('[data-m-tooltip] [data-part="content"]').hidden`);
    check('工具提示：Esc 关闭', tipClosed === true);

    /* ---------- 标签页 ---------- */
    await evalJS(`document.querySelector('[data-m-tabs] [data-part="trigger"][data-value="tokens"]').click()`);
    await wait(250);
    const tabsState = await evalJS(`(() => { const t = document.querySelector('.m-demo-tabs, .m-tabs'); const trig = t.querySelector('[data-part="trigger"][data-value="tokens"]'); const panels = [...t.querySelectorAll('[data-part="content"]')].map(p => ({ v: p.dataset.value, hidden: p.hidden })); return { selected: trig.getAttribute('aria-selected'), panels }; })()`);
    check('标签页：点击切换 aria-selected 与面板显隐', tabsState.selected === 'true' && tabsState.panels.find(p => p.v === 'tokens').hidden === false && tabsState.panels.find(p => p.v === 'overview').hidden === true, JSON.stringify(tabsState));

    /* ---------- 对话框式自检面板 ---------- */
    await evalJS(`document.getElementById('btnAudit').click()`);
    await wait(350);
    const auditPanel = await evalJS(`(() => { const d = document.getElementById('dlg-audit'); return { open: d.dataset.state === 'open', summary: d.querySelector('[data-audit-summary]').textContent.replace(/\\s+/g, ' ').trim(), items: d.querySelectorAll('.audit__item').length, failed: d.querySelectorAll('.audit__item[data-pass="false"]').length }; })()`);
    check('契约自检面板：打开并显示全部断言', auditPanel.open === true && auditPanel.items === 28 && auditPanel.failed === 0, `${auditPanel.summary} | items=${auditPanel.items} failed=${auditPanel.failed}`);
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/07-audit.png'));
    await pressKey('Escape', 'Escape', 27);
    await wait(250);

    /* ---------- 角色表对话框 ---------- */
    await evalJS(`document.getElementById('btnRoles').click()`);
    await wait(350);
    const rolesPanel = await evalJS(`(() => { const d = document.getElementById('dlg-roles'); return { open: d.dataset.state === 'open', cells: d.querySelectorAll('.role').length, meta: d.querySelector('[data-roles-meta]').textContent }; })()`);
    check('角色表：49 个角色带色块与 hex', rolesPanel.open === true && rolesPanel.cells === 49, `${rolesPanel.cells} | ${rolesPanel.meta}`);
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/08-roles.png'));
    await pressKey('Escape', 'Escape', 27);
    await wait(250);

    /* ---------- M3：提示 / 状态块 / 字段 aria / 禁用原因 ---------- */
    const alerts = await evalJS(`(() => {
      const demo = document.querySelector('[data-demo-id="alert"]');
      const err = demo.querySelector('.m-alert[data-tone="error"]');
      const ok = demo.querySelector('.m-alert[data-tone="success"]');
      const info = demo.querySelector('.m-alert[data-tone="info"]');
      const icon = el => { const i = el.querySelector('.m-alert__icon'); return i ? i.dataset.mIcon + '|' + !!i.querySelector('svg') + '|' + i.getAttribute('aria-hidden') : ''; };
      return { n: demo.querySelectorAll('.m-alert').length, errRole: err.getAttribute('role'), okRole: ok.getAttribute('role'), infoRole: info.getAttribute('role'), errIcon: icon(err), okIcon: icon(ok), infoIcon: icon(info), layout: err.dataset.layout };
    })()`);
    check('提示 / 横幅：warning·error → role=alert，info·success → role=status；图标按 tone 注入且对读屏隐藏', alerts.n === 4 && alerts.errRole === 'alert' && alerts.okRole === 'status' && alerts.infoRole === 'status' && alerts.errIcon === 'circle-x|true|true' && alerts.okIcon === 'circle-check|true|true' && alerts.infoIcon === 'info|true|true' && alerts.layout === 'banner', JSON.stringify(alerts));

    const alertClose = await evalJS(`(() => {
      window.__m3 = { dismiss: 0, retry: null, saveRetry: 0, confirm: 0 };
      document.addEventListener('m-dismiss', () => window.__m3.dismiss++);
      const banner = document.querySelector('[data-demo-id="alert"] .m-alert[data-layout="banner"][data-tone="info"]');
      banner.querySelector('[data-m-alert-close]').click();
      return { hidden: banner.hidden, display: getComputedStyle(banner).display, dismissed: window.__m3.dismiss, after: window.__audit().failed.length };
    })()`);
    check('提示关闭：点 [data-m-alert-close] → 横幅隐藏、冒泡 m-dismiss，自检仍全绿', alertClose.hidden === true && alertClose.display === 'none' && alertClose.dismissed === 1 && alertClose.after === 0, JSON.stringify(alertClose));

    const blocks = await evalJS(`(() => {
      const empties = [...document.querySelectorAll('.m-empty')];
      const iconOf = el => { const i = el.querySelector('.m-empty__icon'); return i ? i.dataset.mIcon + '|' + !!i.querySelector('svg') : ''; };
      const skels = [...document.querySelectorAll('.m-skeleton')];
      const err = document.querySelector('.m-error');
      const title = err.querySelector('.m-error__title');
      const errIcon = err.querySelector('.m-error__icon');
      return {
        emptyKinds: empties.map(e => e.dataset.kind).sort().join(','),
        icons: iconOf(document.querySelector('.m-empty[data-kind="no-result"]')) + ',' + iconOf(document.querySelector('.m-empty[data-kind="forbidden"]')),
        cta: empties.every(e => !!e.querySelector('.m-empty__actions .m-btn')),
        skels: skels.length,
        skelHidden: skels.every(s => s.getAttribute('aria-hidden') === 'true'),
        skelBusy: skels.every(s => !!s.closest('[aria-busy="true"]')),
        srText: [...document.querySelectorAll('[aria-busy="true"] > .m-sr-only')].map(s => s.textContent).join('|'),
        errRole: err.getAttribute('role'),
        errLabelled: !!title.id && err.getAttribute('aria-labelledby') === title.id,
        errIcon: errIcon ? errIcon.dataset.mIcon + '|' + !!errIcon.querySelector('svg') : '',
        retry: err.querySelector('[data-m-retry]') ? err.querySelector('[data-m-retry]').textContent.trim() : '',
      };
    })()`);
    check('状态块：空态成对 kind（inbox / lock）+ CTA；骨架屏全部 aria-hidden 且在 aria-busy 容器内并带 .m-sr-only 文案；错误块 role=alert + labelledby', blocks.emptyKinds === 'first,forbidden,no-result' && blocks.icons === 'inbox|true,lock|true' && blocks.cta === true && blocks.skels >= 7 && blocks.skelHidden === true && blocks.skelBusy === true && blocks.srText.includes('正在加载') && blocks.errRole === 'alert' && blocks.errLabelled === true && blocks.errIcon === 'alert|true' && blocks.retry === '重试', JSON.stringify(blocks));

    await evalJS(`(() => { document.addEventListener('m-retry', e => { window.__m3.retry = e.detail; }); document.querySelector('.m-error [data-m-retry]').click(); })()`);
    await wait(160);
    const retryRes = await evalJS(`({ detail: window.__m3.retry, toast: document.querySelector('.m-toast__title')?.textContent })`);
    check('错误块重试：点 data-m-retry → 冒泡 m-retry（detail.kind=network）并触发演示 toast', !!retryRes.detail && retryRes.detail.kind === 'network' && retryRes.toast === '正在重试…', JSON.stringify(retryRes));

    const fieldAria = await evalJS(`(async () => {
      const f = document.querySelector('[data-demo-id="field"] .m-field[data-invalid]');
      const inp = f.querySelector('.m-field__input');
      const helper = f.querySelector('.m-field__helper');
      const ids = (inp.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
      const out = { linked: !!helper.id && ids.includes(helper.id), helperText: helper.textContent, invalid: inp.getAttribute('aria-invalid') };
      f.removeAttribute('data-invalid');
      await new Promise(r => setTimeout(r, 40));
      out.afterRemove = inp.getAttribute('aria-invalid');
      f.setAttribute('data-invalid', '');
      await new Promise(r => setTimeout(r, 40));
      out.afterReadd = inp.getAttribute('aria-invalid');
      return out;
    })()`);
    check('字段 aria：helper 自动进 aria-describedby；切 data-invalid 时 aria-invalid 自动同步（加 / 去 / 回）', fieldAria.linked === true && fieldAria.helperText.includes('端口必须') && fieldAria.invalid === 'true' && fieldAria.afterRemove === null && fieldAria.afterReadd === 'true', JSON.stringify(fieldAria));

    await evalJS(`(() => { const b = document.querySelector('[data-demo-id="button"] .m-btn[aria-disabled="true"]'); b.focus(); b.click(); })()`);
    await wait(160);
    const disRes = await evalJS(`(() => {
      const b = document.querySelector('[data-demo-id="button"] .m-btn[aria-disabled="true"]');
      const ids = (b.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
      return { reason: ids.some(id => (document.getElementById(id)?.textContent || '').trim().length > 0), focused: document.activeElement === b, toast: document.querySelector('.m-toast__title')?.textContent };
    })()`);
    check('禁用 + 原因：aria-disabled 保持可聚焦、原因可解析，点击不执行只说明原因（toast）', disRes.reason === true && disRes.focused === true && disRes.toast === '还不能发布', JSON.stringify(disRes));

    /* ---------- M3：保存四态 ---------- */
    const saveStatic = await evalJS(`(() => {
      const demo = document.querySelector('[data-demo-id="save"]');
      return [...demo.querySelectorAll('.m-save')].filter(el => !el.closest('[data-save-demo]')).map(el => ({
        s: el.dataset.state,
        t: el.querySelector('.m-save__text')?.textContent || '',
        retry: !!el.querySelector('[data-m-save-retry]'),
        role: el.getAttribute('role'), live: el.getAttribute('aria-live'), atomic: el.getAttribute('aria-atomic'),
      }));
    })()`);
    const saveByState = Object.fromEntries(saveStatic.map(x => [x.s, x]));
    check('保存四态（静态对照）：dirty / saving / saved / error 四态齐全，文案与图标对应，仅 error 带重试按钮，全部 role=status + aria-live', saveStatic.length === 4 && saveByState.dirty?.t === '未保存' && saveByState.saving?.t === '保存中…' && saveByState.saved?.t === '已保存于 12:03' && saveByState.error?.t === '保存失败' && saveByState.error?.retry === true && saveByState.error?.role === 'status' && saveByState.error?.live === 'polite' && saveByState.error?.atomic === 'true' && saveStatic.filter(x => x.retry).length === 1, JSON.stringify(saveStatic));

    await evalJS(`document.querySelector('[data-save-demo] [data-save-input]').scrollIntoView({ block: 'center' })`);
    await wait(150);
    const saveInit = await evalJS(`(() => { const s = document.querySelector('[data-save-demo] [data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent, rev: +s.dataset.saveRev }; })()`);
    await evalJS(`(() => { const inp = document.querySelector('[data-save-demo] [data-save-input]'); inp.value = 'Monet Lab 2'; inp.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await wait(120);
    const saveDirty = await evalJS(`(() => { const s = document.querySelector('[data-save-demo] [data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent, rev: +s.dataset.saveRev, dot: !!s.querySelector('.m-save__dot') }; })()`);
    check('保存四态：初始 saved（12:03）→ 改输入变 dirty（圆点 + 未保存），rev 自增作废在途结果', saveInit.state === 'saved' && saveInit.text === '已保存于 12:03' && saveDirty.state === 'dirty' && saveDirty.text === '未保存' && saveDirty.dot === true && saveDirty.rev === saveInit.rev + 1, JSON.stringify({ saveInit, saveDirty }));

    await evalJS(`document.querySelector('[data-save-demo] [data-save-action]').click()`);
    await wait(120);
    const saveSaving = await evalJS(`(() => { const d = document.querySelector('[data-save-demo]'); const s = d.querySelector('[data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent, spinner: !!s.querySelector('.m-save__spinner'), busy: d.querySelector('[data-save-action]').getAttribute('aria-busy') }; })()`);
    await wait(1000);
    const saveSaved = await evalJS(`(() => { const d = document.querySelector('[data-save-demo]'); const s = d.querySelector('[data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent, at: s.dataset.savedAt, busy: d.querySelector('[data-save-action]').getAttribute('aria-busy'), icon: s.querySelector('.m-save__icon')?.dataset.mIcon }; })()`);
    check('保存四态：保存中（转圈 + aria-busy 防重）→ 已保存于 HH:mm（时间戳与文案一致），按钮恢复可点', saveSaving.state === 'saving' && saveSaving.text === '保存中…' && saveSaving.spinner === true && saveSaving.busy === 'true' && saveSaved.state === 'saved' && /^\d{2}:\d{2}$/.test(saveSaved.at || '') && saveSaved.text === '已保存于 ' + saveSaved.at && saveSaved.busy === null && saveSaved.icon === 'check', JSON.stringify({ saveSaving, saveSaved }));

    await evalJS(`(() => { const d = document.querySelector('[data-save-demo]'); d.querySelector('[data-save-fail]').checked = true; d.querySelector('[data-save-action]').click(); })()`);
    await wait(120);
    const failSaving = await evalJS(`document.querySelector('[data-save-demo] [data-m-save]').dataset.state`);
    await wait(1000);
    const saveErr = await evalJS(`(() => { const d = document.querySelector('[data-save-demo]'); const s = d.querySelector('[data-m-save]'); const r = s.querySelector('[data-m-save-retry]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent, retry: r ? r.textContent.trim() : null, failChecked: d.querySelector('[data-save-fail]').checked, busy: d.querySelector('[data-save-action]').getAttribute('aria-busy'), icon: s.querySelector('.m-save__icon')?.dataset.mIcon }; })()`);
    check('保存四态：失败 → error（保存失败 + 内置「重试」按钮），失败开关自动复位', failSaving === 'saving' && saveErr.state === 'error' && saveErr.text === '保存失败' && saveErr.retry === '重试' && saveErr.failChecked === false && saveErr.busy === null && saveErr.icon === 'alert', JSON.stringify({ failSaving, saveErr }));

    await evalJS(`(() => { document.addEventListener('m-save-retry', () => window.__m3.saveRetry++); document.querySelector('[data-save-demo] [data-m-save-retry]').click(); })()`);
    await wait(120);
    const retrySaving = await evalJS(`({ state: document.querySelector('[data-save-demo] [data-m-save]').dataset.state, fired: window.__m3.saveRetry })`);
    await wait(1000);
    const retryDone = await evalJS(`(() => { const s = document.querySelector('[data-save-demo] [data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent }; })()`);
    check('保存四态：点「重试」冒泡 m-save-retry（不自动跳态）→ 重新 saving → saved', retrySaving.fired === 1 && retrySaving.state === 'saving' && retryDone.state === 'saved' && /^已保存于 \d{2}:\d{2}$/.test(retryDone.text), JSON.stringify({ retrySaving, retryDone }));

    const saveApi = await evalJS(`(() => {
      const host = document.createElement('div');
      host.style.position = 'absolute'; host.style.left = '-9999px';
      host.innerHTML = '<span class="m-save" data-m-save data-state="dirty"></span><span class="m-save" data-m-save data-state="dirty" data-label-saved="保存于 {time}"></span>';
      document.body.appendChild(host);
      MonetKit.hydrateSaves(host);
      const [a, b] = host.querySelectorAll('[data-m-save]');
      const r1 = MonetKit.setSaveState(a, 'saving');
      const r2 = MonetKit.setSaveState(a, 'dirty');
      const staleSaved = MonetKit.setSaveState(a, 'saved', { rev: r1.rev });
      const stateAfterStale = a.dataset.state;
      const r3 = MonetKit.setSaveState(a, 'saving');
      const staleErr = MonetKit.setSaveState(a, 'error', { rev: r2.rev });
      const freshSaved = MonetKit.setSaveState(a, 'saved', { rev: r3.rev, at: '09:05' });
      const bad = MonetKit.setSaveState(a, 'bogus');
      const custom = MonetKit.setSaveState(b, 'saved', { rev: 0, at: '09:05' });
      const out = { r1: r1.rev, r2: r2.rev, r3: r3.rev, staleSaved: staleSaved.applied, stateAfterStale, staleErr: staleErr.applied, freshSaved: freshSaved.applied, finalState: a.dataset.state, finalText: a.querySelector('.m-save__text').textContent, badApplied: bad.applied, customText: b.querySelector('.m-save__text').textContent };
      host.remove();
      return out;
    })()`);
    check('保存四态 API：saving / dirty 换 rev；旧 rev 的 saved / error 被丢弃；非法状态拒绝；新 rev 生效；data-label / at 可覆写', saveApi.r1 === 1 && saveApi.r2 === 2 && saveApi.r3 === 3 && saveApi.staleSaved === false && saveApi.stateAfterStale === 'dirty' && saveApi.staleErr === false && saveApi.freshSaved === true && saveApi.finalState === 'saved' && saveApi.finalText === '已保存于 09:05' && saveApi.badApplied === false && saveApi.customText === '保存于 09:05', JSON.stringify(saveApi));

    /* ---------- M3：轻确认气泡 ---------- */
    await evalJS(`document.querySelector('[data-demo-id="popover"]').scrollIntoView({ block: 'center' })`);
    await wait(200);
    await evalJS(`(() => { const root = document.querySelector('[data-demo-id="popover"] [data-m-popover]'); const t = root.querySelector('[data-part="trigger"]'); t.focus(); t.click(); })()`);
    await wait(350);
    const popOpen = await evalJS(`(() => {
      const root = document.querySelector('[data-demo-id="popover"] [data-m-popover]');
      const t = root.querySelector('[data-part="trigger"]'); const c = root.querySelector('[data-part="content"]'); const pos = root.querySelector('[data-part="positioner"]');
      const a = document.activeElement; const cr = c.getBoundingClientRect(); const tr = t.getBoundingClientRect();
      return { hidden: c.hidden, state: root.dataset.state, role: c.getAttribute('role'), modal: c.getAttribute('aria-modal'), expanded: t.getAttribute('aria-expanded'), focusInside: c.contains(a), activeText: a ? (a.textContent || '').trim() : '', below: cr.top >= tr.bottom - 2, inViewport: cr.left >= 0 && cr.right <= window.innerWidth + 1, arrow: !!root.querySelector('[data-part="arrow-tip"]'), z: getComputedStyle(pos).zIndex };
    })()`);
    check('轻确认气泡：点 trigger 打开（role=dialog、无 aria-modal、展开态）、焦点进入、定位在 trigger 下方且不出视口、箭头就位', popOpen.hidden === false && popOpen.state === 'open' && popOpen.role === 'dialog' && popOpen.modal === null && popOpen.expanded === 'true' && popOpen.focusInside === true && popOpen.below === true && popOpen.inViewport === true && popOpen.arrow === true && popOpen.z !== 'auto', JSON.stringify(popOpen));
    if (SHOTS) await cdp.screenshot(path.join(ROOT, 'shots/s23-popover.png'));

    await pressKey('Escape', 'Escape', 27);
    await wait(280);
    const popEsc = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="popover"] [data-m-popover]'); return { hidden: root.querySelector('[data-part="content"]').hidden, state: root.dataset.state, expanded: root.querySelector('[data-part="trigger"]').getAttribute('aria-expanded'), focusBack: document.activeElement === root.querySelector('[data-part="trigger"]') }; })()`);
    check('轻确认气泡：Esc 关闭并归还焦点到 trigger', popEsc.hidden === true && popEsc.state === 'closed' && popEsc.expanded === 'false' && popEsc.focusBack === true, JSON.stringify(popEsc));

    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="trigger"]').click()`);
    await wait(280);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 12, y: 500, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 12, y: 500, button: 'left', clickCount: 1 });
    await wait(320);
    const popOutside = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="popover"] [data-m-popover]'); return { hidden: root.querySelector('[data-part="content"]').hidden, state: root.dataset.state, expanded: root.querySelector('[data-part="trigger"]').getAttribute('aria-expanded') }; })()`);
    check('轻确认气泡：点外部关闭', popOutside.hidden === true && popOutside.state === 'closed' && popOutside.expanded === 'false', JSON.stringify(popOutside));

    await evalJS(`(() => { document.addEventListener('m-confirm', e => { if (e.target && e.target.closest && e.target.closest('[data-m-popover]')) window.__m3.confirm++; }); document.querySelector('[data-demo-id="popover"] [data-part="trigger"]').click(); })()`);
    await wait(280);
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-m-popover-confirm]').click()`);
    await wait(320);
    const popConfirm = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="popover"] [data-m-popover]'); return { state: root.dataset.state, hidden: root.querySelector('[data-part="content"]').hidden, confirm: window.__m3.confirm, toast: document.querySelector('.m-toast__title')?.textContent }; })()`);
    check('轻确认气泡：点确认 → 关闭、冒泡 m-confirm 并触发演示 toast', popConfirm.state === 'closed' && popConfirm.hidden === true && popConfirm.confirm === 1 && popConfirm.toast === '草稿已清空', JSON.stringify(popConfirm));

    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="trigger"]').click()`);
    await wait(280);
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="close-trigger"]').click()`);
    await wait(320);
    const popCancel = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="popover"] [data-m-popover]'); const close = root.querySelector('[data-part="close-trigger"]'); return { hidden: root.querySelector('[data-part="content"]').hidden, state: root.dataset.state, label: close.getAttribute('aria-label'), confirm: window.__m3.confirm }; })()`);
    check('轻确认气泡：点「取消」关闭，可访问名称跟可见文案一致（取消），不触发 m-confirm', popCancel.hidden === true && popCancel.state === 'closed' && popCancel.label === '取消' && popCancel.confirm === 1, JSON.stringify(popCancel));

    /* ---------- M3：错误 toast 重试 action ---------- */
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(500);
    await evalJS(`document.querySelector('[data-demo-toast-retry]').scrollIntoView({ block: 'center' }); 'ok'`);
    await wait(150);
    await evalJS(`document.querySelector('[data-demo-toast-retry]').click()`);
    await wait(260);
    const retryToast = await evalJS(`(() => { const t = document.querySelector('.m-toast'); const a = t && t.querySelector('[data-part="action-trigger"]'); return { tone: t && t.dataset.tone, title: t && t.querySelector('.m-toast__title').textContent, action: a && a.textContent.trim(), actionHidden: a && a.hidden }; })()`);
    check('错误 toast 重试：tone=error + action「重试」可见', retryToast.tone === 'error' && retryToast.title === '保存失败' && retryToast.action === '重试' && retryToast.actionHidden === false, JSON.stringify(retryToast));
    await evalJS(`document.querySelector('.m-toast [data-part="action-trigger"]').click()`);
    await wait(150);
    const retrying = await evalJS(`[...document.querySelectorAll('.m-toast__title')].map(e => e.textContent)`);
    await wait(700);
    const retried = await evalJS(`[...document.querySelectorAll('.m-toast__title')].map(e => e.textContent)`);
    check('错误 toast 重试：点 action → 先「正在重试…」再「重试成功」', retrying.includes('正在重试…') && retried.includes('重试成功'), JSON.stringify({ retrying, retried }));

    /* ---------- M3：6 条新断言都能抓错 ---------- */
    const m3Neg = await evalJS(`(() => {
      const failedIds = () => window.__audit().failed.map(f => f.id);
      const out = {};
      const edit = (el, attr, val) => { const old = el.getAttribute(attr); if (val === null) el.removeAttribute(attr); else el.setAttribute(attr, val); return () => { if (old === null) el.removeAttribute(attr); else el.setAttribute(attr, old); }; };

      const alertEl = document.querySelector('[data-demo-id="alert"] .m-alert[data-tone="error"]');
      edit(alertEl, 'role', 'status');
      out.alert = failedIds().includes('alert-a11y');
      edit(alertEl, 'role', 'alert');

      const sk = document.createElement('div'); sk.className = 'm-skeleton'; sk.setAttribute('aria-hidden', 'true'); document.body.appendChild(sk);
      out.stateBlocks = failedIds().includes('state-blocks');
      sk.remove();

      const saveEl = document.querySelector('[data-save-demo] [data-m-save]');
      const oldState = saveEl.dataset.state; saveEl.dataset.state = 'bogus';
      out.saveStates = failedIds().includes('save-states');
      saveEl.dataset.state = oldState;

      const inp = document.querySelector('[data-demo-id="field"] .m-field[data-invalid] .m-field__input');
      const desc = inp.getAttribute('aria-describedby'); inp.removeAttribute('aria-describedby');
      out.fieldAria = failedIds().includes('field-aria');
      inp.setAttribute('aria-describedby', desc);

      const descP = document.querySelector('[data-demo-id="popover"] [data-part="description"]');
      const oldDesc = descP.textContent; descP.textContent = '';
      out.popover = failedIds().includes('popover-structure');
      descP.textContent = oldDesc;

      const dis = document.querySelector('[data-demo-id="button"] .m-btn[aria-disabled="true"]');
      const disDesc = dis.getAttribute('aria-describedby'); dis.removeAttribute('aria-describedby');
      out.disabled = failedIds().includes('disabled-reason');
      dis.setAttribute('aria-describedby', disDesc);

      out.after = window.__audit().failed.length;
      return out;
    })()`);
    check('M3 新断言能抓错：注入 6 种坏样本分别触发 alert-a11y / state-blocks / save-states / field-aria / popover-structure / disabled-reason，恢复后全绿', m3Neg.alert && m3Neg.stateBlocks && m3Neg.saveStates && m3Neg.fieldAria && m3Neg.popover && m3Neg.disabled && m3Neg.after === 0, JSON.stringify(m3Neg));

    /* ---------- M3 第二批：状态实验室（B1 / B5） ---------- */
    await evalJS(`document.getElementById('sec-lab').scrollIntoView({ block: 'start' }); 'ok'`);
    await wait(280);
    const labBoot = await evalJS(`(() => {
      const lab = document.querySelector('[data-lab]');
      const trigs = [...lab.querySelectorAll('[data-lab-tabs] [data-part="trigger"]')];
      const panels = [...lab.querySelectorAll('[data-lab-tabs] [data-part="content"]')];
      const visible = panels.filter(p => !p.hidden).map(p => p.dataset.value);
      const notes = panels.every(p => { const t = p.querySelector('.lab__note')?.textContent || ''; return t.includes('适用') && t.includes('不适用'); });
      return { n: trigs.length, values: trigs.map(t => t.dataset.value).join(','), visible, notes, savePlay: !!lab.querySelector('[data-save-demo] [data-m-save]'), faults: lab.querySelectorAll('[data-fault]').length };
    })()`);
    check('状态实验室：8 个状态切页（含崩溃边界）+ 每页都有适用 / 不适用说明；保存 playground 与 4 个故障开关就位', labBoot.n === 8 && labBoot.values === 'content,empty,loading,error,readonly,validating,partial,boundary' && labBoot.visible.join(',') === 'content' && labBoot.notes === true && labBoot.savePlay === true && labBoot.faults === 4, JSON.stringify(labBoot));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="empty"]').click()`);
    await wait(220);
    const labEmpty = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="empty"]');
      const e = p.querySelector('.m-empty');
      return { sel: document.querySelector('[data-lab-tabs] [data-part="trigger"][aria-selected="true"]').dataset.value, hidden: p.hidden, kind: e && e.dataset.kind, icon: e && e.querySelector('.m-empty__icon')?.dataset.mIcon, cta: e ? e.querySelector('.m-empty__actions .m-btn')?.textContent.trim() : '' };
    })()`);
    check('实验室切「空」：选中空切页、面板可见，渲染 .m-empty（first · inbox 图标 · 邀请成员 CTA）', labEmpty.sel === 'empty' && labEmpty.hidden === false && labEmpty.kind === 'first' && labEmpty.icon === 'inbox' && labEmpty.cta.includes('邀请成员'), JSON.stringify(labEmpty));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="loading"]').click()`);
    await wait(220);
    const labLoading = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="loading"]');
      const slot = p.querySelector('[aria-busy="true"]');
      const sk = [...p.querySelectorAll('.m-skeleton')];
      return { hidden: p.hidden, busy: !!slot, skels: sk.length, hiddenOk: sk.every(s => s.getAttribute('aria-hidden') === 'true'), sr: slot ? (slot.querySelector('.m-sr-only')?.textContent || '') : '' };
    })()`);
    check('实验室切「载」：9 块骨架屏在 aria-busy 容器内、块级 aria-hidden、带 .m-sr-only 文案', labLoading.hidden === false && labLoading.busy === true && labLoading.skels === 9 && labLoading.hiddenOk === true && labLoading.sr.includes('正在加载'), JSON.stringify(labLoading));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="error"]').click()`);
    await wait(220);
    const labErr = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="error"]');
      const e = p.querySelector('.m-error');
      return { hidden: p.hidden, role: e?.getAttribute('role'), title: e?.querySelector('.m-error__title')?.textContent || '', retry: !!e?.querySelector('[data-m-retry]') };
    })()`);
    check('实验室切「错」：渲染 .m-error（role=alert + 标题 + 重试按钮）', labErr.hidden === false && labErr.role === 'alert' && labErr.title === '成员列表加载失败' && labErr.retry === true, JSON.stringify(labErr));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="content"][data-value="error"] [data-m-retry]').click()`);
    await wait(180);
    const labReloading = await evalJS(`(() => { const lab = document.querySelector('[data-lab]'); return { sel: lab.querySelector('[data-lab-tabs] [data-part="trigger"][aria-selected="true"]').dataset.value, hidden: lab.querySelector('[data-lab-tabs] [data-part="content"][data-value="loading"]').hidden }; })()`);
    await wait(1150);
    const labReloaded = await evalJS(`(() => { const lab = document.querySelector('[data-lab]'); return { sel: lab.querySelector('[data-lab-tabs] [data-part="trigger"][aria-selected="true"]').dataset.value, toast: document.querySelector('.m-toast__title')?.textContent || '' }; })()`);
    check('实验室「错」点重试 → 切到「载」→ 约 0.9 秒后回「内容」并提示「重新加载完成」', labReloading.sel === 'loading' && labReloading.hidden === false && labReloaded.sel === 'content' && labReloaded.toast === '重新加载完成', JSON.stringify({ labReloading, labReloaded }));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="readonly"]').click()`);
    await wait(220);
    const labReadonly = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="readonly"]');
      const inp = p.querySelector('.m-field__input');
      const al = p.querySelector('.m-alert');
      inp.focus();
      return { hidden: p.hidden, readonly: inp.hasAttribute('readonly'), disabled: inp.disabled, focused: document.activeElement === inp, alertRole: al?.getAttribute('role'), alertTone: al?.dataset.tone, icon: al?.querySelector('.m-alert__icon')?.dataset.mIcon };
    })()`);
    check('实验室切「只读」：输入框用原生 readonly（可聚焦、不是 disabled），配 .m-alert info 说明原因与申请入口', labReadonly.hidden === false && labReadonly.readonly === true && labReadonly.disabled === false && labReadonly.focused === true && labReadonly.alertRole === 'status' && labReadonly.alertTone === 'info' && labReadonly.icon === 'info', JSON.stringify(labReadonly));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="validating"]').click()`);
    await wait(180);
    const labChecking = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="validating"]');
      return { hidden: p.hidden, helper: p.querySelector('[data-lab-check-helper]').textContent, spinner: !p.querySelector('[data-lab-spinner]').hidden, live: p.querySelector('[data-lab-check-live]').textContent, invalid: p.querySelector('[data-lab-check-field]').hasAttribute('data-invalid') };
    })()`);
    await wait(950);
    const labCheckedOk = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="validating"]');
      const f = p.querySelector('[data-lab-check-field]');
      return { helper: p.querySelector('[data-lab-check-helper]').textContent, spinnerHidden: p.querySelector('[data-lab-spinner]').hidden, live: p.querySelector('[data-lab-check-live]').textContent, invalid: f.hasAttribute('data-invalid'), ariaInvalid: p.querySelector('.m-field__input').getAttribute('aria-invalid') };
    })()`);
    check('实验室切「异步校验」：先「正在检查…」（转圈、不标红），约 0.9 秒后「可用」（live 播报、无 aria-invalid）', labChecking.hidden === false && labChecking.helper.includes('正在检查') && labChecking.spinner === true && labChecking.live === '正在检查…' && labChecking.invalid === false && labCheckedOk.helper.includes('可用') && labCheckedOk.spinnerHidden === true && labCheckedOk.live === '检查完成：可用' && labCheckedOk.invalid === false && labCheckedOk.ariaInvalid === null, JSON.stringify({ labChecking, labCheckedOk }));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="partial"]').click()`);
    await wait(220);
    const labPartial = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="partial"]');
      const al = p.querySelector('.m-alert');
      const rows = [...p.querySelectorAll('.lab__list-row')];
      return { hidden: p.hidden, tone: al?.dataset.tone, title: al?.querySelector('.m-alert__title')?.textContent || '', rows: rows.length, retry: !!p.querySelector('[data-lab-action="retry-failed"]'), allBadges: rows.every(r => !!r.querySelector('.m-badge[data-tone="error"]')) };
    })()`);
    check('实验室切「部分成功」：warning 提示「成功 18 · 失败 2」+ 逐项失败原因 + 只重试失败项入口', labPartial.hidden === false && labPartial.tone === 'warning' && labPartial.title.includes('成功 18') && labPartial.title.includes('失败 2') && labPartial.rows === 2 && labPartial.retry === true && labPartial.allBadges === true, JSON.stringify(labPartial));

    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(380);
    await evalJS(`document.querySelector('[data-lab-action="retry-failed"]').click()`);
    await wait(180);
    const partialA = await evalJS(`[...document.querySelectorAll('.m-toast__title')].map(e => e.textContent)`);
    await wait(750);
    const partialB = await evalJS(`[...document.querySelectorAll('.m-toast__title')].map(e => e.textContent)`);
    check('部分成功「重试失败项」：先 info「正在重试 2 个失败项…」，约 0.7 秒后出结果 toast「重试完成：成功 1 · 仍失败 1」', partialA.includes('正在重试 2 个失败项…') && partialB.includes('重试完成：成功 1 · 仍失败 1'), JSON.stringify({ partialA, partialB }));

    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="boundary"]').click()`);
    await wait(220);
    await evalJS(`document.querySelector('[data-lab] [data-lab-action="crash"]').click()`);
    await wait(200);
    const labCrash = await evalJS(`(() => {
      const slot = document.querySelector('[data-boundary-slot]');
      const e = slot.querySelector('.m-error');
      const title = e?.querySelector('.m-error__title');
      return { slotHasError: !!e, role: e?.getAttribute('role'), labelled: !!(e && title && e.getAttribute('aria-labelledby') === title.id), title: title?.textContent || '', icon: !!e?.querySelector('.m-error__icon svg'), outsideOk: !!document.querySelector('[data-lab-tabs] [data-part="content"][data-value="content"]') };
    })()`);
    check('崩溃边界：小部件崩溃后边界内换成 .m-error 占位（role=alert、labelledby、图标已注入），页面其余部分不受影响', labCrash.slotHasError === true && labCrash.role === 'alert' && labCrash.labelled === true && labCrash.title === '这个小部件崩溃了' && labCrash.icon === true && labCrash.outsideOk === true, JSON.stringify(labCrash));
    await evalJS(`document.querySelector('[data-boundary-slot] [data-m-retry]').click()`);
    await wait(260);
    const labHealed = await evalJS(`(() => {
      const slot = document.querySelector('[data-boundary-slot]');
      const btn = slot.querySelector('[data-lab-action="crash"]');
      return { healed: !!slot.querySelector('.lab__row') && !slot.querySelector('.m-error'), crashBtn: !!btn && !!btn.querySelector('svg'), toast: document.querySelector('.m-toast__title')?.textContent || '' };
    })()`);
    check('崩溃边界：点「重试」→ 重建小部件、占位消失、按钮图标重新水合，并提示「小部件已恢复」', labHealed.healed === true && labHealed.crashBtn === true && labHealed.toast === '小部件已恢复', JSON.stringify(labHealed));

    /* ---------- M3 第二批：故障注入（B2，每个开关一条） ---------- */
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(380);

    await evalJS(`(() => { const f = document.querySelector('[data-fault="save-fail"]'); f.checked = true; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(120);
    await evalJS(`document.querySelector('[data-lab] [data-save-demo] [data-save-action]').click()`);
    await wait(1000);
    const sf1 = await evalJS(`(() => { const d = document.querySelector('[data-lab] [data-save-demo]'); const s = d.querySelector('[data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent, retry: !!s.querySelector('[data-m-save-retry]'), faultReset: document.querySelector('[data-fault="save-fail"]').checked }; })()`);
    await evalJS(`document.querySelector('[data-lab] [data-save-demo] [data-m-save-retry]').click()`);
    await wait(1000);
    const sf2 = await evalJS(`(() => { const s = document.querySelector('[data-lab] [data-save-demo] [data-m-save]'); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent }; })()`);
    check('故障开关「下一次保存失败」：playground 保存 → error（失败 + 重试），开关自动复位；点重试 → 约 0.85 秒后 saved', sf1.state === 'error' && sf1.text === '保存失败' && sf1.retry === true && sf1.faultReset === false && sf2.state === 'saved' && /^已保存于 \d{2}:\d{2}$/.test(sf2.text), JSON.stringify({ sf1, sf2 }));

    await evalJS(`(() => { const f = document.querySelector('[data-fault="field-fail"]'); f.checked = true; f.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="validating"]').click(); })()`);
    await wait(1000);
    const ff1 = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="validating"]');
      const f = p.querySelector('[data-lab-check-field]');
      const inp = p.querySelector('.m-field__input');
      return { invalid: f.hasAttribute('data-invalid'), ariaInvalid: inp.getAttribute('aria-invalid'), helper: p.querySelector('[data-lab-check-helper]').textContent, live: p.querySelector('[data-lab-check-live]').textContent, linked: (inp.getAttribute('aria-describedby') || '').includes(p.querySelector('[data-lab-check-helper]').id) };
    })()`);
    await evalJS(`(() => { const f = document.querySelector('[data-fault="field-fail"]'); f.checked = false; f.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('[data-lab] [data-lab-action="recheck"]').click(); })()`);
    await wait(1000);
    const ff2 = await evalJS(`(() => {
      const p = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="validating"]');
      const f = p.querySelector('[data-lab-check-field]');
      const inp = p.querySelector('.m-field__input');
      return { invalid: f.hasAttribute('data-invalid'), ariaInvalid: inp.getAttribute('aria-invalid'), helper: p.querySelector('[data-lab-check-helper]').textContent, live: p.querySelector('[data-lab-check-live]').textContent };
    })()`);
    check('故障开关「字段异步校验失败」：检查结束 → data-invalid + aria-invalid=true + 「已被占用」（helper 已在 aria-describedby）；关掉开关再检查 → 恢复可用并清掉 aria-invalid', ff1.invalid === true && ff1.ariaInvalid === 'true' && ff1.helper.includes('已被占用') && ff1.live === '检查完成：已被占用' && ff1.linked === true && ff2.invalid === false && ff2.ariaInvalid === null && ff2.helper.includes('可用') && ff2.live === '检查完成：可用', JSON.stringify({ ff1, ff2 }));

    await evalJS(`(() => { const f = document.querySelector('[data-fault="slow"]'); f.checked = true; f.dispatchEvent(new Event('change', { bubbles: true })); const inp = document.querySelector('[data-lab] [data-save-demo] [data-save-input]'); inp.value = 'Monet Lab Slow'; inp.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-lab] [data-save-demo] [data-save-action]').click(); })()`);
    await wait(1000);
    const slowMid = await evalJS(`document.querySelector('[data-lab] [data-save-demo] [data-m-save]').dataset.state`);
    await wait(450);
    const slowEnd = await evalJS(`(() => { const s = document.querySelector('[data-lab] [data-save-demo] [data-m-save]'); const f = document.querySelector('[data-fault="slow"]'); f.checked = false; f.dispatchEvent(new Event('change', { bubbles: true })); return { state: s.dataset.state, text: s.querySelector('.m-save__text').textContent }; })()`);
    check('故障开关「慢网 1.2s」：保存 1.0 秒时仍是 saving（正常 0.85 秒已结束），约 1.2 秒后才 saved', slowMid === 'saving' && slowEnd.state === 'saved' && /^已保存于 \d{2}:\d{2}$/.test(slowEnd.text), JSON.stringify({ slowMid, slowEnd }));

    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(400);
    const histBefore = await evalJS(`MonetKit.toastHistory().pending`);
    const mutedBefore = await evalJS(`MonetKit.toastHistory().entries.filter(e => e.outcome === 'muted').length`);
    await evalJS(`(() => { const f = document.querySelector('[data-fault="mute-flood"]'); f.checked = true; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(220);
    const flood = await evalJS(`(() => {
      const btn = document.getElementById('btnToastMute');
      const h = MonetKit.toastHistory();
      return { muted: MonetKit.toastsMuted(), cards: document.querySelectorAll('.m-toast').length, label: btn.querySelector('[data-mute-label]')?.textContent || '', pending: h.pending, mutedCount: h.entries.filter(e => e.outcome === 'muted').length, switchOn: document.querySelector('[data-fault="mute-flood"]').checked };
    })()`);
    await evalJS(`(() => { const f = document.querySelector('[data-fault="mute-flood"]'); f.checked = false; f.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await wait(350);
    const unflood = await evalJS(`(() => {
      const btn = document.getElementById('btnToastMute');
      return { muted: MonetKit.toastsMuted(), label: btn.querySelector('[data-mute-label]')?.textContent || '', titles: [...document.querySelectorAll('.m-toast__title')].map(e => e.textContent), summary: [...document.querySelectorAll('.m-toast__desc')].map(e => e.textContent).join('|'), switchOn: document.querySelector('[data-fault="mute-flood"]').checked };
    })()`);
    check('故障开关「静音期间连发 5 条」：开 → 已静音、0 张卡片、顶栏「已静音 · 未显示 5」、历史 +5 条 muted 待销项；关 → 解除静音并汇总「静音结束 · 静音期间有 5 条通知未显示」', flood.muted === true && flood.cards === 0 && flood.label === '已静音 · 未显示 5' && flood.pending === histBefore + 5 && flood.mutedCount === mutedBefore + 5 && flood.switchOn === true && unflood.muted === false && unflood.switchOn === false && unflood.label === '静音通知' && unflood.titles.includes('静音结束') && unflood.summary.includes('静音期间有 5 条通知未显示'), JSON.stringify({ histBefore, mutedBefore, flood, unflood }));

    /* ---------- B4：标签页方向键 + roving tabindex ---------- */
    await evalJS(`(() => { const t = document.querySelector('#sec-nav [data-m-tabs]'); t.scrollIntoView({ block: 'center' }); t.__kit.setValue('overview'); })()`);
    await wait(260);
    await evalJS(`document.querySelector('#sec-nav [data-m-tabs] [data-part="trigger"][data-value="overview"]').focus()`);
    await wait(90);
    const tabsSnap = () => evalJS(`(() => { const t = document.querySelector('#sec-nav [data-m-tabs]'); const trigs = [...t.querySelectorAll('[data-part="trigger"]')]; const sel = trigs.find(x => x.getAttribute('aria-selected') === 'true'); const a = document.activeElement; return { selected: sel?.dataset.value, focused: (a && a.dataset && a.dataset.value) || '', tabindex: trigs.map(x => x.dataset.value + ':' + x.getAttribute('tabindex')).join(' ') }; })()`);
    await pressKey('ArrowRight', 'ArrowRight', 39);
    await wait(170);
    const tabsRight = await tabsSnap();
    await pressKey('ArrowRight', 'ArrowRight', 39);
    await wait(170);
    const tabsRight2 = await tabsSnap();
    await pressKey('Home', 'Home', 36);
    await wait(170);
    const tabsHome = await tabsSnap();
    await pressKey('End', 'End', 35);
    await wait(170);
    const tabsEnd = await tabsSnap();
    await pressKey('ArrowLeft', 'ArrowLeft', 37);
    await wait(170);
    const tabsLeft = await tabsSnap();
    check('标签页键盘：→ 逐个切到 tokens / activity，Home / End 跳首 / 尾，← 回退；roving tabindex 只有选中项为 0', tabsRight.selected === 'tokens' && tabsRight.focused === 'tokens' && tabsRight2.selected === 'activity' && tabsRight2.focused === 'activity' && tabsHome.selected === 'overview' && tabsHome.focused === 'overview' && tabsEnd.selected === 'activity' && tabsEnd.focused === 'activity' && tabsLeft.selected === 'tokens' && tabsLeft.focused === 'tokens' && tabsLeft.tabindex === 'overview:-1 tokens:0 activity:-1', JSON.stringify({ tabsRight, tabsRight2, tabsHome, tabsEnd, tabsLeft }));

    const labNeg = await evalJS(`(() => {
      const note = document.querySelector('[data-lab-tabs] [data-part="content"][data-value="partial"] .lab__note');
      const old = note.innerHTML; note.innerHTML = '';
      const r = window.__audit().failed.map(f => f.id);
      note.innerHTML = old;
      return { hit: r.includes('state-lab'), after: window.__audit().failed.length };
    })()`);
    check('状态实验室断言能抓错：清空某切页的说明 → state-lab 报错，恢复后全绿', labNeg.hit === true && labNeg.after === 0, JSON.stringify(labNeg));

    /* ---------- M3 第三批 C1：浮层求解（对话框 / 菜单 / 选择器 / 气泡 / 工具提示 / 通知） ---------- */
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(380);

    await evalJS(`document.querySelector('[data-demo-id="popover"]').scrollIntoView({ block: 'center' })`);
    await wait(220);
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="trigger"]').click()`);
    await wait(340);
    const ovPop = await evalJS(`(() => {
      const el = document.querySelector('[data-demo-id="popover"] [data-m-popover] [data-part="content"]');
      const cs = getComputedStyle(el);
      const it = window.__skin.report().items.find(i => i.kind === 'popover');
      return { solved: el.dataset.mSolved, kind: el.dataset.mSkinKind, ratio: parseFloat(el.dataset.mSkinRatio), bgVar: el.style.getPropertyValue('--m-skin-bg'), fgVar: el.style.getPropertyValue('--m-skin-fg'), bg: cs.backgroundColor, color: cs.color, c: el.dataset.mSkinC, b: el.dataset.mSkinB, item: it ? { kind: it.kind, ratio: +it.ratio.toFixed(2), under: it.under, name: it.name } : null };
    })()`);
    check('浮层求解 · 气泡：打开后已求解（kind=popover、ratio ≥ 4.5、--m-skin-bg / --m-skin-fg 写回并生效），报告含浮层行', ['ok', 'lifted'].includes(ovPop.solved) && ovPop.kind === 'popover' && ovPop.ratio >= 4.5 && /^rgba?\(/.test(ovPop.bgVar) && /^#[0-9a-f]{6}$/i.test(ovPop.fgVar) && ovPop.bg !== 'rgba(0, 0, 0, 0)' && /^#[0-9a-f]{6}$/i.test(ovPop.c) && /^#[0-9a-f]{6}$/i.test(ovPop.b) && !!ovPop.item && ovPop.item.kind === 'popover' && ovPop.item.ratio >= 4.5 && (ovPop.item.under === 'card' || ovPop.item.under === 'page'), JSON.stringify(ovPop));
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="close-trigger"]').click()`);
    await wait(240);

    await evalJS(`(() => { const t = document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]'); t.scrollIntoView({ block: 'center' }); t.click(); })()`);
    await wait(320);
    const ovSel = await evalJS(`(() => {
      const el = document.querySelector('.m-select[data-demo="freq"] [data-part="content"]');
      const cs = getComputedStyle(el);
      const it = window.__skin.report().items.find(i => i.kind === 'select');
      return { hidden: el.hidden, kind: el.dataset.mSkinKind, solved: el.dataset.mSolved, ratio: parseFloat(el.dataset.mSkinRatio), bgVar: el.style.getPropertyValue('--m-skin-bg'), borderVar: el.style.getPropertyValue('--m-skin-border'), bg: cs.backgroundColor, under: it && it.under, itemRatio: it && +it.ratio.toFixed(2) };
    })()`);
    check('浮层求解 · 选择器：打开后已求解（kind=select、ratio ≥ 4.5、背景与边框走 --m-skin-bg / --m-skin-border）', ovSel.hidden === false && ovSel.kind === 'select' && ['ok', 'lifted'].includes(ovSel.solved) && ovSel.ratio >= 4.5 && /^rgba?\(/.test(ovSel.bgVar) && /^rgba?\(/.test(ovSel.borderVar) && ovSel.bg !== 'rgba(0, 0, 0, 0)' && ovSel.itemRatio >= 4.5, JSON.stringify(ovSel));
    await evalJS(`document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]').click()`);
    await wait(240);

    await evalJS(`(() => { const t = document.querySelector('[data-m-menu] [data-part="trigger"]'); t.scrollIntoView({ block: 'center' }); t.click(); })()`);
    await wait(320);
    const ovMenu = await evalJS(`(() => {
      const el = document.querySelector('[data-m-menu] [data-part="content"]');
      const cs = getComputedStyle(el);
      const it = window.__skin.report().items.find(i => i.kind === 'menu');
      return { hidden: el.hidden, kind: el.dataset.mSkinKind, solved: el.dataset.mSolved, ratio: parseFloat(el.dataset.mSkinRatio), bgVar: el.style.getPropertyValue('--m-skin-bg'), bg: cs.backgroundColor, under: it && it.under, itemRatio: it && +it.ratio.toFixed(2), name: it && it.name };
    })()`);
    check('浮层求解 · 菜单：打开后已求解（kind=menu、ratio ≥ 4.5、背景走 --m-skin-bg）', ovMenu.hidden === false && ovMenu.kind === 'menu' && ['ok', 'lifted'].includes(ovMenu.solved) && ovMenu.ratio >= 4.5 && /^rgba?\(/.test(ovMenu.bgVar) && ovMenu.bg !== 'rgba(0, 0, 0, 0)' && ovMenu.itemRatio >= 4.5, JSON.stringify(ovMenu));
    await evalJS(`document.querySelector('[data-m-menu] [data-part="trigger"]').click()`);
    await wait(240);

    await evalJS(`(() => { const t = document.querySelector('[data-m-tooltip] [data-part="trigger"]'); t.scrollIntoView({ block: 'center' }); const r = t.getBoundingClientRect(); window.__tipPt = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await wait(240);
    const tipPt = await evalJS(`window.__tipPt`);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: tipPt.x, y: tipPt.y, button: 'none' });
    await wait(560);
    const ovTip = await evalJS(`(() => {
      const el = document.querySelector('[data-m-tooltip] [data-part="content"]');
      const cs = getComputedStyle(el);
      const it = window.__skin.report().items.find(i => i.kind === 'tooltip');
      return { hidden: el.hidden, kind: el.dataset.mSkinKind, solved: el.dataset.mSolved, ratio: parseFloat(el.dataset.mSkinRatio), bgVar: el.style.getPropertyValue('--m-skin-bg'), fgVar: el.style.getPropertyValue('--m-skin-fg'), fg: cs.color, bg: cs.backgroundColor, inverted: it && it.inverted, itemRatio: it && +it.ratio.toFixed(2), under: it && it.under };
    })()`);
    check('浮层求解 · 工具提示：悬停打开后已求解（kind=tooltip、反相、ratio ≥ 4.5、文字走 --m-skin-fg）', ovTip.hidden === false && ovTip.kind === 'tooltip' && ['ok', 'lifted'].includes(ovTip.solved) && ovTip.ratio >= 4.5 && /^rgba?\(/.test(ovTip.bgVar) && /^#[0-9a-f]{6}$/i.test(ovTip.fgVar) && /^rgb/.test(ovTip.fg) && ovTip.bg !== 'rgba(0, 0, 0, 0)' && ovTip.inverted === true && ovTip.itemRatio >= 4.5, JSON.stringify(ovTip));
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 400, button: 'none' });
    await wait(280);

    await evalJS(`document.querySelector('[data-demo-id="toast"] [data-demo-toast]').scrollIntoView({ block: 'center' })`);
    await wait(220);
    await evalJS(`document.querySelector('[data-demo-id="toast"] [data-demo-toast]').click()`);
    await wait(420);
    const ovToast = await evalJS(`(() => {
      const el = document.querySelector('.m-toast__inner');
      if (!el) return null;
      const cs = getComputedStyle(el);
      const it = window.__skin.report().items.find(i => i.kind === 'toast');
      return { kind: el.dataset.mSkinKind, solved: el.dataset.mSolved, ratio: parseFloat(el.dataset.mSkinRatio), bgVar: el.style.getPropertyValue('--m-skin-bg'), bg: cs.backgroundColor, itemRatio: it && +it.ratio.toFixed(2), under: it && it.under, name: it && it.name };
    })()`);
    check('浮层求解 · 通知：卡片出现后已求解（kind=toast、ratio ≥ 4.5、背景走 --m-skin-bg）', !!ovToast && ovToast.kind === 'toast' && ['ok', 'lifted'].includes(ovToast.solved) && ovToast.ratio >= 4.5 && /^rgba?\(/.test(ovToast.bgVar) && ovToast.bg !== 'rgba(0, 0, 0, 0)' && ovToast.itemRatio >= 4.5, JSON.stringify(ovToast));
    await evalJS(`[...document.querySelectorAll('.m-toast [data-part="close-trigger"]')].forEach(b => b.click()); 'ok'`);
    await wait(380);

    await evalJS(`(() => { const t = document.querySelector('[data-m-dialog-open="dlg-demo"]'); t.scrollIntoView({ block: 'center' }); t.click(); })()`);
    await wait(380);
    const ovDlg = await evalJS(`(() => {
      const el = document.querySelector('#dlg-demo [data-part="content"]');
      const cs = getComputedStyle(el);
      const it = window.__skin.report().items.find(i => i.kind === 'dialog');
      return { kind: el.dataset.mSkinKind, solved: el.dataset.mSolved, ratio: parseFloat(el.dataset.mSkinRatio), bgVar: el.style.getPropertyValue('--m-skin-bg'), alpha: el.dataset.mSkinAlpha, bg: cs.backgroundColor, color: cs.color, fgVar: el.style.getPropertyValue('--m-skin-fg'), item: it ? { ratio: +it.ratio.toFixed(2), under: it.under, scrim: it.scrim, name: it.name, alphaReq: it.alphaReq } : null };
    })()`);
    check('浮层求解 · 对话框：打开后已求解（kind=dialog、α 0.92、背板叠 44% 遮罩、ratio ≥ 4.5、文字走局部令牌）', ovDlg.kind === 'dialog' && ['ok', 'lifted'].includes(ovDlg.solved) && ovDlg.ratio >= 4.5 && /^rgba?\(/.test(ovDlg.bgVar) && String(ovDlg.alpha).startsWith('0.92') && ovDlg.bg !== 'rgba(0, 0, 0, 0)' && /^#[0-9a-f]{6}$/i.test(ovDlg.fgVar) && !!ovDlg.item && ovDlg.item.scrim === 0.44 && ovDlg.item.alphaReq === 0.92 && (ovDlg.item.under === 'card' || ovDlg.item.under === 'page'), JSON.stringify(ovDlg));

    const ovAudit = await evalJS(`(() => {
      const a = window.__audit();
      const it = a.items.find(i => i.id === 'overlay-contrast');
      const c = document.querySelector('#dlg-demo [data-part="content"]');
      const old = c.dataset.mSkinRatio;
      c.dataset.mSkinRatio = '4.10';
      const b = window.__audit();
      const hit = b.failed.some(f => f.id === 'overlay-contrast');
      c.dataset.mSkinRatio = old;
      return { pass: it.pass, detail: it.detail, total: a.total, failed: a.failed.length, hit, after: window.__audit().failed.length };
    })()`);
    check('浮层断言 overlay-contrast：对话框打开时可见浮层 ≥1 且全过；把 ratio 改成 4.10 必须报错，恢复后全绿', ovAudit.pass === true && /[1-9]\d* 个可见浮层/.test(ovAudit.detail) && ovAudit.total === 28 && ovAudit.failed === 0 && ovAudit.hit === true && ovAudit.after === 0, JSON.stringify(ovAudit));

    const ovTheme = await evalJS(`(async () => {
      const c = document.querySelector('#dlg-demo [data-part="content"]');
      const grab = () => ({ bg: c.style.getPropertyValue('--m-skin-bg'), fg: c.style.getPropertyValue('--m-skin-fg'), ratio: parseFloat(c.dataset.mSkinRatio), kind: c.dataset.mSkinKind, solved: c.dataset.mSolved });
      const before = grab();
      window.__theme.set({ dark: false });
      await new Promise(r => setTimeout(r, 380));
      const light = Object.assign(grab(), { reportLight: window.__skin.report().light, itemKind: window.__skin.report().items.some(i => i.kind === 'dialog') });
      window.__theme.set({ dark: true });
      await new Promise(r => setTimeout(r, 380));
      const back = grab();
      return { before, light, back };
    })()`);
    check('浮层求解 · 主题切换：对话框开着时切浅色会重解（--m-skin-bg / --m-skin-fg 变化、ratio 仍 ≥ 4.5），切回深色还原', ovTheme.before.bg !== ovTheme.light.bg && ovTheme.before.fg !== ovTheme.light.fg && ovTheme.light.ratio >= 4.5 && ovTheme.light.kind === 'dialog' && ovTheme.light.reportLight === true && ovTheme.light.itemKind === true && ovTheme.back.bg === ovTheme.before.bg && ovTheme.back.fg === ovTheme.before.fg && ovTheme.back.ratio >= 4.5, JSON.stringify(ovTheme));

    await pressKey('Escape', 'Escape', 27);
    await wait(320);

    /* ---------- R12：密度令牌与动效偏好 ---------- */
    console.log('\n[R12] 密度与动效偏好');
    // A. 三档密度实测：--m-density 响应 + 按钮高随档缩放 + 44px 热区不缩
    const probeD = () => evalJS(`(() => { const cs = getComputedStyle(document.documentElement); const btn = document.querySelector('.m-btn'); return { d: cs.getPropertyValue('--m-density').trim(), h: Math.round(btn.getBoundingClientRect().height * 10) / 10, touch: cs.getPropertyValue('--m-touch-min').trim() }; })()`);
    const d0 = await probeD();
    await evalJS(`document.documentElement.dataset.density = 'compact'`);
    await sleep(120);
    const d1 = await probeD();
    await evalJS(`document.documentElement.dataset.density = 'spacious'`);
    await sleep(120);
    const d2 = await probeD();
    await evalJS(`delete document.documentElement.dataset.density`);
    await sleep(120);
    const dBack = await probeD();
    check(d0.d === '1' && d1.d === '0.85' && d2.d === '1.15' && dBack.d === '1', 'R12：data-density 三档驱动 --m-density', JSON.stringify({ d0: d0.d, d1: d1.d, d2: d2.d, back: dBack.d }));
    check(d0.h === 28 && d1.h < d0.h && d2.h > d0.h, 'R12：按钮高随密度缩放（标准 28 / 紧凑更矮 / 宽松更高）', JSON.stringify({ normal: d0.h, compact: d1.h, spacious: d2.h }));
    check(d0.touch === '44px' && d1.touch === '44px' && d2.touch === '44px', 'R12：44px 热区不随密度缩放（无障碍不变量）');
    // B. 动效三态：pulse 正常 / data-motion=reduce 强制停 / 还原
    await evalJS(`(() => { const el = document.createElement('div'); el.className = 'm-skeleton'; el.id = 'skR12'; document.body.appendChild(el); })()`);
    const a0 = await evalJS(`getComputedStyle(document.getElementById('skR12')).animationName`);
    await evalJS(`document.documentElement.dataset.motion = 'reduce'`);
    await sleep(100);
    const a1 = await evalJS(`getComputedStyle(document.getElementById('skR12')).animationName`);
    await evalJS(`delete document.documentElement.dataset.motion`);
    await sleep(100);
    const a2 = await evalJS(`getComputedStyle(document.getElementById('skR12')).animationName`);
    check(a0 === 'm-skeleton-pulse' && a1 === 'none' && a2 === 'm-skeleton-pulse', 'R12：data-motion=reduce 强制停脉冲、还原后恢复', JSON.stringify({ a0, a1, a2 }));
    // C. OS 减少偏好生效；data-motion=full 可豁免
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const e0 = await evalJS(`getComputedStyle(document.getElementById('skR12')).animationName`);
    await evalJS(`document.documentElement.dataset.motion = 'full'`);
    await sleep(100);
    const e1 = await evalJS(`getComputedStyle(document.getElementById('skR12')).animationName`);
    await evalJS(`delete document.documentElement.dataset.motion`);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: '' }] });
    await evalJS(`document.getElementById('skR12').remove()`);
    check(e0 === 'none' && e1 === 'm-skeleton-pulse', 'R12：OS 减少偏好生效；data-motion=full 可豁免', JSON.stringify({ e0, e1 }));
    // D. prefers-contrast 消费 + audit 密度扩展
    const contrastRule = await evalJS(`[...document.styleSheets].some(ss => { try { return [...ss.cssRules].some(r => r.media && (r.media.mediaText || '').indexOf('prefers-contrast') >= 0); } catch (e) { return false; } })`);
    check(contrastRule === true, 'R12：prefers-contrast: more 消费规则存在');
    const auditR12 = await evalJS(`(() => { const r = window.__audit(); const it = (r.items || []).find(i => i.id === 'tokens-scale'); return { pass: it ? it.pass : null, detail: it ? it.detail : '' }; })()`);
    check(auditR12.pass === true && auditR12.detail.indexOf('0.85') >= 0 && auditR12.detail.indexOf('44px') >= 0, 'R12：tokens-scale 扩展（密度三档 + 热区）纳入契约自检', auditR12.detail);

    /* ---------- M6：原生控件与导航件 ---------- */
    console.log('\n[M6] checkbox / radio / textarea / segmented / pagination / progress / steps');
    await evalJS(`document.querySelectorAll('body > .m6probe').forEach(el => el.remove()); 'ok'`);
    // A. checkbox：点击切换 + 视觉层随 :checked
    const c0 = await evalJS(`(() => { const l = document.createElement('label'); l.className = 'm-checkbox m6probe'; l.innerHTML = '<input type="checkbox"><span class="m-box" aria-hidden="true"></span><span>探针</span>'; document.body.appendChild(l); const i = l.querySelector('input'); return { bg0: getComputedStyle(i.nextElementSibling).backgroundColor }; })()`);
    await evalJS(`document.querySelector('.m6probe input').click()`);
    const c1 = await evalJS(`(() => { const l = document.querySelector('.m6probe'); const i = l.querySelector('input'); const bg = getComputedStyle(i.nextElementSibling).backgroundColor; l.remove(); return { checked: i.checked, bg }; })()`);
    check(c0.bg0 !== c1.bg && c1.checked === true, 'M6：checkbox 点击切换且 :checked 视觉生效', JSON.stringify({ bg0: c0.bg0, bg1: c1.bg, checked: c1.checked }));
    // B. radio：同 name 互斥
    const r0 = await evalJS(`(() => { const g = document.createElement('div'); g.className = 'm6probe'; g.innerHTML = '<label class="m-radio"><input type="radio" name="m6r" checked><span class="m-dot" aria-hidden="true"></span></label><label class="m-radio"><input type="radio" name="m6r"><span class="m-dot" aria-hidden="true"></span></label>'; document.body.appendChild(g); return [...g.querySelectorAll('input')].map(i => i.checked); })()`);
    await evalJS(`document.querySelectorAll('.m6probe input')[1].click()`);
    const r1 = await evalJS(`(() => { const ins = [...document.querySelectorAll('.m6probe input')]; const out = ins.map(i => i.checked); ins[1].closest('.m6probe').remove(); return out; })()`);
    check(JSON.stringify(r0) === '[true,false]' && JSON.stringify(r1) === '[false,true]', 'M6：radio 同 name 互斥', JSON.stringify({ r0, r1 }));
    // C. textarea 计数器
    const t0 = await evalJS(`(() => { const f = document.createElement('label'); f.className = 'm-field m6probe'; f.innerHTML = '<textarea class="m-field__input" maxlength="120" data-m-textarea-count="120"></textarea><span class="m-field__helper m-textarea-count">0 / 120</span>'; document.body.appendChild(f); return f.querySelector('.m-textarea-count').textContent; })()`);
    const t1 = await evalJS(`(() => { const f = document.querySelector('.m6probe'); const ta = f.querySelector('textarea'); ta.value = 'abc'; ta.dispatchEvent(new Event('input', { bubbles: true })); const c = f.querySelector('.m-textarea-count').textContent; f.remove(); return c; })()`);
    check(t0 === '0 / 120' && t1 === '3 / 120', 'M6：textarea 计数器随输入更新（0 / 120 → 3 / 120）', JSON.stringify({ t0, t1 }));
    // D. segmented：单选 + 禁用语义
    const s0 = await evalJS(`(() => { const g = document.createElement('div'); g.className = 'm-segmented m6probe'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', '探针'); g.innerHTML = '<label><input type="radio" name="m6s" checked><span>甲</span></label><label><input type="radio" name="m6s"><span>乙</span></label>'; document.body.appendChild(g); return [...g.querySelectorAll('input')].map(i => i.checked); })()`);
    await evalJS(`document.querySelectorAll('.m6probe input')[1].click()`);
    const s1 = await evalJS(`(() => { const g = document.querySelector('.m6probe'); const out = [...g.querySelectorAll('input')].map(i => i.checked); g.remove(); return out; })()`);
    check(JSON.stringify(s0) === '[true,false]' && JSON.stringify(s1) === '[false,true]', 'M6：segmented radio 单选切换', JSON.stringify({ s0, s1 }));
    // E. pagination：next/prev 维护 aria-current + m-change + 首末禁用
    const p0 = await evalJS(`(() => { const n = document.createElement('nav'); n.className = 'm-pagination m6probe'; n.dataset.mPagination = ''; n.dataset.maxPages = '3'; n.setAttribute('aria-label', '探针'); n.innerHTML = '<button type="button" class="m-btn" data-page-prev aria-label="上一页">‹</button><button type="button" class="m-btn" data-page="1" aria-current="page">1</button><button type="button" class="m-btn" data-page="2">2</button><button type="button" class="m-btn" data-page-next aria-label="下一页">›</button>'; document.body.appendChild(n); window.__m6 = []; n.addEventListener('m-change', ev => __m6.push(ev.detail.page)); const prev = n.querySelector('[data-page-prev]'); return { cur: n.querySelector('[aria-current]').dataset.page, prevDisabled: prev.disabled }; })()`);
    await evalJS(`document.querySelector('.m6probe[data-m-pagination] [data-page-next]').click()`);
    const p1 = await evalJS(`(() => { const n = document.querySelector('.m6probe[data-m-pagination]'); return { cur: n.querySelector('[aria-current]').dataset.page, events: __m6.slice(), prevDisabled: n.querySelector('[data-page-prev]').disabled }; })()`);
    await evalJS(`document.querySelector('.m6probe[data-m-pagination] [data-page-next]').click()`);
    const p2 = await evalJS(`(() => { const n = document.querySelector('.m6probe[data-m-pagination]'); return { cur: n.querySelector('[aria-current]').dataset.page, nextDisabled: n.querySelector('[data-page-next]').disabled, events: __m6.slice() }; })()`);
    await evalJS(`document.querySelector('.m6probe[data-m-pagination] [data-page-prev]').click()`);
    const p3 = await evalJS(`(() => { const n = document.querySelector('.m6probe[data-m-pagination]'); const out = { cur: n.querySelector('[aria-current]').dataset.page, events: __m6.slice() }; n.remove(); delete window.__m6; return out; })()`);
    check(p0.cur === '1' && p0.prevDisabled === true, 'M6：分页初始 aria-current=1 且 prev 禁用', JSON.stringify(p0));
    check(p1.cur === '2' && p1.prevDisabled === false && JSON.stringify(p1.events) === '[2]', 'M6：next → 页 2 + m-change { page: 2 }', JSON.stringify(p1));
    check(p2.cur === '2' && p2.nextDisabled === true, 'M6：钳到可见末页（next 禁用）', JSON.stringify(p2));
    check(p3.cur === '1' && JSON.stringify(p3.events) === '[2,1]', 'M6：prev → 页 1 + m-change { page: 1 }', JSON.stringify(p3));
    // F. progress：indeterminate 动画 + data-motion=reduce 停
    const g0 = await evalJS(`(() => { const el = document.createElement('div'); el.className = 'm-progress m6probe'; el.dataset.indeterminate = ''; el.innerHTML = '<div class="m-progress__bar"></div>'; document.body.appendChild(el); return getComputedStyle(el.querySelector('.m-progress__bar')).animationName; })()`);
    await evalJS(`document.documentElement.dataset.motion = 'reduce'`);
    await sleep(100);
    const g1 = await evalJS(`(() => { const el = document.querySelector('.m6probe'); const a = getComputedStyle(el.querySelector('.m-progress__bar')).animationName; el.remove(); delete document.documentElement.dataset.motion; return a; })()`);
    check(g0 === 'm-progress-indet' && g1 === 'none', 'M6：indeterminate 动画跑 / data-motion=reduce 停', JSON.stringify({ g0, g1 }));
    // G. steps：aria-current=step
    const st0 = await evalJS(`(() => { const ol = document.createElement('ol'); ol.className = 'm-steps m6probe'; ol.innerHTML = '<li data-state="done"><span class="m-steps__dot">✓</span></li><li data-state="current" aria-current="step"><span class="m-steps__dot">2</span></li>'; document.body.appendChild(ol); const cur = ol.querySelector('[data-state="current"]'); const out = { current: cur.getAttribute('aria-current'), dot: !!cur.querySelector('.m-steps__dot') }; ol.remove(); return out; })()`);
    check(st0.current === 'step' && st0.dot === true, 'M6：步骤条当前步 aria-current=step', JSON.stringify(st0));
    // H. native-controls 反例：勾选无文本 → audit 必须报错，恢复后全绿
    const neg = await evalJS(`(() => { const l = document.createElement('label'); l.className = 'm-checkbox m6probe'; l.innerHTML = '<input type="checkbox"><span class="m-box"></span>'; document.body.appendChild(l); const r = window.__audit(); const hit = r.failed.map(f => f.id).indexOf('native-controls') >= 0; l.remove(); return { hit, after: window.__audit().failed.length }; })()`);
    check(neg.hit === true && neg.after === 0, 'M6：native-controls 反例（勾选无可访问名称）必须报错，恢复后全绿', JSON.stringify({ hit: neg.hit, after: neg.after }));

    /* ---------- M7：combobox / accordion / drawer / upload / errorSummary / batch ---------- */
    console.log('\n[M7] 组件六件');
    const tmpFiles = [];   // M7 段自用临时文件清单
    // A. combobox：过滤 + 选择 + m-change
    await evalJS(`(() => { const root = document.querySelector('[data-demo-id="combobox"] [data-m-combobox]'); window.__m7 = []; root.addEventListener('m-change', ev => __m7.push(ev.detail.value)); const input = root.querySelector('[data-part="input"]'); input.click(); input.focus(); return 'ok'; })()`);
    await evalJS(`(() => { const root = document.querySelector('[data-demo-id="combobox"] [data-m-combobox]'); const input = root.querySelector('[data-part="input"]'); input.value = '数据'; input.dispatchEvent(new Event('input', { bubbles: true })); return 'ok'; })()`);
    await sleep(150);
    const cB = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="combobox"] [data-m-combobox]'); const vis = [...root.querySelectorAll('.m-combobox__item')].filter(i => !i.hidden); return vis.map(i => i.dataset.value); })()`);
    check('M7：combobox 输入过滤（数据 → 只剩数据看板）', JSON.stringify(cB) === '["数据看板"]', JSON.stringify(cB));
    await evalJS(`(() => { const root = document.querySelector('[data-demo-id="combobox"] [data-m-combobox]'); const it = root.querySelector('.m-combobox__item:not([hidden])'); it.click(); return 'ok'; })()`);
    await sleep(150);
    const cC = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="combobox"] [data-m-combobox]'); return { value: root.querySelector('[data-part="input"]').value, events: __m7.slice() }; })()`);
    check('M7：combobox 点击选项 → input 值 + m-change', cC.value === '数据看板' && JSON.stringify(cC.events) === '["数据看板"]', JSON.stringify(cC));
    await evalJS(`(() => { const root = document.querySelector('[data-demo-id="combobox"] [data-m-combobox]'); const input = root.querySelector('[data-part="input"]'); input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); return 'ok'; })()`);
    await sleep(120);
    const cD = await evalJS(`(() => ({ n: document.querySelectorAll('[data-demo-id="combobox"] .m-combobox__item').length }))()`);
    check('M7：清空输入 → 全部选项恢复', cD.n === 3, 'count=' + cD.n);
    // B. accordion：单开模式
    const acc = await evalJS(`(() => { const root = document.querySelector('[data-demo-id="accordion"] [data-m-accordion]'); const trig = [...root.querySelectorAll('[data-part="item-trigger"]')]; trig[1].focus(); trig[1].click(); return [...root.querySelectorAll('.m-acc-item')].map(i => i.dataset.state); })()`);
    await sleep(200);
    const accLate = await evalJS(`[...document.querySelectorAll('[data-demo-id="accordion"] .m-acc-item')].map(i => i.dataset.state)`);
    check('M7：accordion 单开（点第二项 → 第一项收）', JSON.stringify(accLate) === '["closed","open"]', 'sync=' + JSON.stringify(acc) + ' late=' + JSON.stringify(accLate));
    // C. drawer：开启 + 关闭
    await evalJS(`(() => { document.querySelector('[data-demo-id="drawer"] [data-m-drawer-open]').click(); return 'ok'; })()`);
    await sleep(300);
    const dr1 = await evalJS(`(() => { const dr = document.querySelector('[data-demo-id="drawer"] [data-m-drawer]'); return { state: dr.dataset.state, anchor: dr.dataset.anchor }; })()`);
    check('M7：drawer 开启（data-state=open + 右锚）', dr1.state === 'open' && dr1.anchor === 'right', JSON.stringify(dr1));
    await evalJS(`(() => { document.querySelector('[data-demo-id="drawer"] [data-m-drawer] [data-part="close-trigger"]').click(); return 'ok'; })()`);
    await sleep(250);
    const dr2 = await evalJS(`document.querySelector('[data-demo-id="drawer"] [data-m-drawer]').dataset.state`);
    check('M7：drawer 关闭按钮生效', dr2 === 'closed', 'state=' + dr2);
    // D. upload：CDP 塞文件 → 行出现 → 移除
    const packFile = path.join(os.tmpdir(), 'm7-kit-upload-' + process.pid + '.pack');
    tmpFiles.push(packFile);
    fs.writeFileSync(packFile, JSON.stringify({ name: 'm7' }));
    const doc = await cdp.send('DOM.getDocument', { depth: 0 });
    await evalJS(`(() => { const input = document.querySelector('[data-demo-id="upload"] [data-m-upload] input[type="file"]'); const dt = new DataTransfer(); dt.items.add(new File(['m7'], 'm7-kit-upload.pack', { type: 'application/octet-stream' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; })()`);
    await sleep(400);
    const up1 = await evalJS(`(() => { const up = document.querySelector('[data-demo-id="upload"] [data-m-upload]'); const row = up.querySelector('.m-upload__row'); return { rows: up.querySelectorAll('.m-upload__row').length, name: row && row.querySelector('.m-upload__name').textContent }; })()`);
    check('M7：upload 文件入清单（名称）', up1.rows === 1 && up1.name === 'm7-kit-upload.pack', JSON.stringify(up1));
    await evalJS(`(() => { document.querySelector('[data-demo-id="upload"] [data-m-upload-remove]').click(); return 'ok'; })()`);
    await sleep(200);
    const up2 = await evalJS(`(() => ({ n: document.querySelectorAll('[data-demo-id="upload"] .m-upload__row').length }))()`);
    check('M7：upload 行移除生效', up2.n === 0, 'rows=' + up2.n);
    // E. errorSummary：自动列 data-invalid 字段 + 点击聚焦
    const es1 = await evalJS(`(() => { const sum = document.querySelector('[data-demo-id="errorSummary"] [data-m-error-summary]'); return { items: [...sum.querySelectorAll('li')].map(li => li.textContent.trim()), hidden: sum.hidden }; })()`);
    check('M7：错误汇总自动列出 data-invalid 字段', es1.items.length === 1 && es1.items[0].indexOf('端口') === 0 && es1.hidden === false, JSON.stringify(es1));
    await evalJS(`(() => { document.querySelector('[data-demo-id="errorSummary"] [data-m-error-summary] li button').click(); return 'ok'; })()`);
    await sleep(150);
    const es2 = await evalJS(`(() => ({ focused: document.activeElement && document.activeElement.id }))()`);
    check('M7：点击汇总项聚焦对应输入框', es2.focused === 'm6-sum-port', JSON.stringify(es2));
    // F. batch：自动计数 + m-retry-failed
    const bt1 = await evalJS(`(() => { const b = document.querySelector('[data-demo-id="batch"] [data-m-batch]'); const retry = b.querySelector('[data-m-retry-failed]'); return { ok: b.querySelector('.m-batch__ok-count').textContent, failed: b.querySelector('.m-batch__failed-count').textContent, disabled: retry.disabled }; })()`);
    check('M7：批量面板自动计数（ok 2 / failed 1，重试可用）', bt1.ok === '2' && bt1.failed === '1' && bt1.disabled === false, JSON.stringify(bt1));
    await evalJS(`(() => { const b = document.querySelector('[data-demo-id="batch"] [data-m-batch]'); window.__m7b = []; b.addEventListener('m-retry-failed', ev => __m7b.push(ev.detail.failed)); b.querySelector('[data-m-retry-failed]').click(); return 'ok'; })()`);
    const bt2 = await evalJS(`(() => { const out = window.__m7b.slice(); delete window.__m7b; return out; })()`);
    check('M7：重试按钮冒泡 m-retry-failed { failed: [名称] }', JSON.stringify(bt2) === '[["b.pack"]]', JSON.stringify(bt2));
    // G. audit m7-structures + 反例
    const m7a = await evalJS(`(() => { const r = window.__audit(); const it = (r.items || []).find(i => i.id === 'm7-structures'); return { pass: it ? it.pass : null, detail: it ? it.detail : '', total: r.total }; })()`);
    check('M7：audit m7-structures 纳入契约（第 28 条）', m7a.pass === true && m7a.total === 28, m7a.detail);
    const neg7 = await evalJS(`(() => { const ac = document.querySelector('[data-demo-id="accordion"] .m-acc-item'); const c = ac.querySelector('[data-part="item-content"]'); c.remove(); const r = window.__audit(); const hit = r.failed.map(f => f.id).indexOf('m7-structures') >= 0; return { hit }; })()`);
    check('M7：accordion content 缺失 → m7-structures 必须报错', neg7.hit === true, 'hit=' + neg7.hit);
    await evalJS(`location.reload()`);
    await sleep(900);
    /* ---------- R12-A7：壁纸面纱滑杆 ---------- */
    console.log('\n[A7] 壁纸面纱');
    await evalJS(`(() => { const s = document.querySelector('[data-theme-param="scrim"]'); if (!s) return 'no'; s.value = '0.1'; s.dispatchEvent(new Event('input', { bubbles: true })); return 'ok'; })()`);
    await sleep(150);
    const sc1 = await evalJS(`(() => ({ pct: getComputedStyle(document.documentElement).getPropertyValue('--m-scrim-pct').trim(), user: window.__theme.state.scrim }))()`);
    check('A7：面纱滑杆调节 --m-scrim-pct（32% → 10%）', sc1.user === 0.1 && sc1.pct === '10%', JSON.stringify(sc1));
    await evalJS(`(() => { const s = document.querySelector('[data-theme-param="scrim"]'); s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); return 'ok'; })()`);
    await sleep(150);
    const sc2 = await evalJS(`(() => ({ pct: getComputedStyle(document.documentElement).getPropertyValue('--m-scrim-pct').trim(), user: window.__theme.state.scrim }))()`);
    check(await evalJS(`window.__theme.state.scrim`) === null, 'A7：空值回自适应（state.scrim=null）');
    check(sc2.pct.indexOf('%') > 0 && sc2.user === null, 'A7：回自适应后 --m-scrim-pct 恢复计算值', JSON.stringify(sc2));

    /* ---------- 布局与溢出 ---------- */
    const layout = await evalJS(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, h: document.body.scrollHeight })`);
    check('桌面 1440 宽无横向溢出', layout.sw <= layout.iw + 1, JSON.stringify(layout));

    /* ---------- 控制台错误 ---------- */
    check('全程无 console / runtime 错误', errors.length === 0, errors.slice(0, 3).join(' || ').slice(0, 300));

  } catch (e) {
    failed++;
    console.error('FATAL', e && e.stack || e);
    results.push({ name: 'FATAL', ok: false, detail: String(e && e.message || e) });
  } finally {
    console.log(`\n${results.filter(r => r.ok).length}/${results.length} 通过，${failed} 失败`);
    try { cdp.close(); } catch (e) {}
    try { child.kill(); } catch (e) {}
    try { srv.close(); } catch (e) {}
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (e) {}
    process.exit(failed ? 1 : 0);
  }
})();
