/* 极简 CDP 驱动（零依赖：只用 Node 内置模块 + 本机 Chrome / Edge）
   给 test/smoke.js 用：起静态服务器、开无头浏览器、发命令、取结果。 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const sleep = ms => new Promise(r => setTimeout(r, ms));

function findBrowser() {
  const cands = [
    process.env.CHROME_PATH, process.env.BROWSER_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  // Playwright 缓存里的 chromium 兜底
  const pw = path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright');
  if (fs.existsSync(pw)) {
    for (const d of fs.readdirSync(pw)) {
      if (!/^chromium-\d+$/.test(d)) continue;
      for (const sub of ['chrome-win64', 'chrome-win']) {
        const p = path.join(pw, d, sub, 'chrome.exe');
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return null;
}

// 静态文件服务器，端口 0 = 自动挑空闲端口
function startServer(root) {
  return new Promise((res, rej) => {
    const srv = http.createServer((req, resp) => {
      const u = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]);
      const f = path.join(root, u === '/' ? 'shell.html' : u);
      if (!path.resolve(f).startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        resp.writeHead(404); resp.end('nf'); return;
      }
      const ext = path.extname(f);
      const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' }[ext] || 'application/octet-stream';
      resp.writeHead(200, { 'Content-Type': mime });
      fs.createReadStream(f).pipe(resp);
    });
    srv.on('error', rej);
    srv.listen(0, '127.0.0.1', () => res({ srv, port: srv.address().port }));
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = [];
    this.events = [];
  }
  async open() {
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      } else if (m.method) {
        this.events.push(m);
        for (const l of this.listeners) l(m);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(fn) { this.listeners.push(fn); }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) {
      const e = r.exceptionDetails;
      throw new Error('页面脚本异常: ' + (e.exception && e.exception.description || e.text));
    }
    if (r.result && r.result.subtype === 'error') throw new Error('页面脚本异常: ' + r.result.description);
    return r.result.value;
  }
  async waitEvent(method, timeout = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const i = this.events.findIndex(e => e.method === method);
      if (i >= 0) return this.events.splice(i, 1)[0];
      await sleep(25);
    }
    throw new Error('等待事件超时: ' + method);
  }
  once(method, timeout = 10000) {
    return new Promise((res, rej) => {
      const t = setTimeout(() => { off(); rej(new Error('等待事件超时: ' + method)); }, timeout);
      const fn = m => { if (m.method === method) { clearTimeout(t); off(); res(m); } };
      const off = () => { const i = this.listeners.indexOf(fn); if (i >= 0) this.listeners.splice(i, 1); };
      this.listeners.push(fn);
    });
  }
  async screenshot(file) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
  }
  close() { try { this.ws.close(); } catch (e) {} }
}

async function launch(port, userDir, win = { w: 1440, h: 900 }) {
  const browser = findBrowser();
  if (!browser) throw new Error('找不到 Chrome/Edge：请安装 Chrome，或设置环境变量 CHROME_PATH 指向可执行文件');
  fs.mkdirSync(userDir, { recursive: true });
  const child = spawn(browser, [
    '--headless=new',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + userDir,
    '--no-first-run', '--no-default-browser-check',
    '--disable-gpu', '--hide-scrollbars',
    '--window-size=' + win.w + ',' + win.h,
    '--force-device-scale-factor=1',
    'about:blank'
  ], { stdio: 'ignore' });
  let list = null;
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const arr = await r.json();
      if (arr.some(t => t.type === 'page')) { list = arr; break; }
    } catch (e) { /* 还没起来 */ }
    await sleep(150);
  }
  if (!list) { child.kill(); throw new Error('无头浏览器未能启动'); }
  const page = list.find(t => t.type === 'page');
  const cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: win.w, height: win.h, deviceScaleFactor: 1, mobile: false });
  return { child, cdp, browser };
}

module.exports = { CDP, launch, sleep, startServer, findBrowser };
