/* 视觉巡检截图：node test/shots.js（输出到 shots/ 下）
   依次截取：顶部（深色/浅色）、按钮与表单区、浮层区（真实打开菜单/选择器/对话框）、导航与反馈区、窄屏。 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { launch, startServer, sleep } = require('./cdp.js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'shots');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const { srv, port } = await startServer(ROOT);
  const userDir = path.join(os.tmpdir(), 'monet-kit-shots-' + Date.now());
  const { child, cdp } = await launch(9460 + Math.floor(Math.random() * 200), userDir, { w: 1440, h: 1000 });
  const evalJS = expr => cdp.eval(expr);
  const shot = async name => { await sleep(350); await cdp.screenshot(path.join(OUT, name)); console.log('shot', name); };
  const scrollToSec = async id => {
    await evalJS(`(() => { document.documentElement.style.scrollBehavior = 'auto'; const el = document.getElementById('${id}'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 64); return 'ok'; })()`);
    await sleep(250);
  };

  try {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` });
    await cdp.waitEvent('Page.loadEventFired', 15000);
    await sleep(900);

    await shot('s01-top-dark.png');

    /* 求解报告弹窗 */
    await evalJS("document.getElementById('btnSkinReport').click(); 'ok'");
    await shot('s19-skin-report.png');
    await evalJS("window.MonetKit.dialog('dlg-skin').close(); 'ok'");
    await sleep(250);

    await evalJS(`window.__theme.set({ dark: false, seed: '#2563EB' }); 'ok'`);
    await scrollToSec('sec-theme');
    await shot('s02-top-light.png');
    await evalJS(`window.__theme.set({ dark: true, seed: '#6750A4' }); 'ok'`);

    await scrollToSec('sec-form');
    await shot('s03-form-dark.png');

    await evalJS(`window.__theme.set({ dark: false, seed: '#6750A4' }); 'ok'`);
    await sleep(250);
    await shot('s04-form-light.png');
    await evalJS(`window.__theme.set({ dark: true }); 'ok'`);

    /* 打开演示选择器（真实滚动到视口内再点） */
    await evalJS(`document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]').scrollIntoView({ block: 'center' }); 'ok'`);
    await sleep(200);
    await evalJS(`document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]').click(); 'ok'`);
    await shot('s05-select-open.png');
    await evalJS(`document.querySelector('.m-select[data-demo="freq"] [data-part="trigger"]').click(); 'ok'`);
    await sleep(200);

    /* 菜单 */
    await evalJS(`document.querySelector('[data-m-menu] [data-part="trigger"]').scrollIntoView({ block: 'center' }); 'ok'`);
    await sleep(200);
    await evalJS(`document.querySelector('[data-m-menu] [data-part="trigger"]').click(); 'ok'`);
    await shot('s06-menu-open.png');
    await evalJS(`window.MonetKit.menu().close(); 'ok'`);
    await sleep(200);

    /* 对话框（深色 + 浅色） */
    await evalJS(`document.querySelector('[data-m-dialog-open="dlg-demo"]').scrollIntoView({ block: 'center' }); 'ok'`);
    await sleep(200);
    await evalJS(`document.querySelector('[data-m-dialog-open="dlg-demo"]').click(); 'ok'`);
    await shot('s07-dialog-dark.png');
    await evalJS(`window.__theme.set({ dark: false, seed: '#C2410C' }); 'ok'`);
    await shot('s08-dialog-light.png');
    await evalJS(`window.MonetKit.dialog('dlg-demo').close(); window.__theme.set({ dark: true, seed: '#6750A4' }); 'ok'`);
    await sleep(250);

    /* M3：提示 / 保存四态（失败态）/ 状态块 / 轻确认气泡 */
    await scrollToSec('sec-feedback');
    await shot('s23-alerts-dark.png');

    await evalJS(`document.querySelector('[data-save-demo]').scrollIntoView({ block: 'center' }); 'ok'`);
    await sleep(250);
    await evalJS(`(() => { const d = document.querySelector('[data-save-demo]'); d.querySelector('[data-save-fail]').checked = true; d.querySelector('[data-save-action]').click(); return 'ok'; })()`);
    await sleep(1150);
    await shot('s24-save-error.png');

    await scrollToSec('sec-states');
    await shot('s25-state-blocks.png');

    await evalJS(`document.querySelector('[data-demo-id="popover"]').scrollIntoView({ block: 'center' }); 'ok'`);
    await sleep(250);
    await evalJS(`document.querySelector('[data-demo-id="popover"] [data-part="trigger"]').click(); 'ok'`);
    await shot('s26-popover-dark.png');
    await evalJS(`window.__theme.set({ dark: false, seed: '#C2410C' }); 'ok'`);
    await shot('s27-popover-light.png');
    await evalJS(`window.MonetKit.popover('[data-demo-id="popover"] [data-m-popover]').close(); window.__theme.set({ dark: true, seed: '#6750A4' }); 'ok'`);
    await sleep(250);

    /* M3 第二批：状态实验室（内容态 / 部分成功态 / 故障注入 + 保存 playground） */
    await scrollToSec('sec-lab');
    await shot('s28-lab-content.png');
    await evalJS(`document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="partial"]').click(); 'ok'`);
    await shot('s29-lab-partial.png');
    await evalJS(`(() => { document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="content"]').click(); const f = document.querySelector('[data-fault="save-fail"]'); f.checked = true; f.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('[data-lab] [data-save-demo]').scrollIntoView({ block: 'center' }); return 'ok'; })()`);
    await shot('s30-lab-faults.png');
    await evalJS(`(() => { const f = document.querySelector('[data-fault="save-fail"]'); f.checked = false; f.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('[data-lab-tabs] [data-part="trigger"][data-value="content"]').click(); return 'ok'; })()`);

    await scrollToSec('sec-nav');
    await shot('s09-tabs-toast-dark.png');

    await scrollToSec('sec-contract');
    await shot('s10-contract.png');

    /* 窄屏 */
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 760, height: 1000, deviceScaleFactor: 1, mobile: false });
    await evalJS(`window.scrollTo(0, 0); 'ok'`);
    await shot('s11-narrow-760.png');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await evalJS(`window.scrollTo(0, document.body.scrollHeight); 'ok'`);
    await shot('s12-bottom.png');
  } catch (e) {
    console.error('SHOTS ERROR', e && e.stack || e);
    process.exitCode = 1;
  } finally {
    cdp.close(); child.kill(); srv.close();
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch (e) {}
    process.exit(process.exitCode || 0);
  }
})();
