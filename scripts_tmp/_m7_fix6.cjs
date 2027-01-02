/* M7 修复六：accordion 点击改走 api.setValue + bindDrawers 补 start + upload smoke 用 DataTransfer */
const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const write = (f, s) => fs.writeFileSync(f, s);
const must = (s, a, b, tag) => {
  if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90));
  return s.split(a).join(b);
};

/* 1) kit.js bindAccordions：trigger 挂自己的 click（api.setValue toggle） */
{
  let s = read('src/kit.js');
  const anchor = `      items.forEach(el => {
        const value = el.dataset.value || String(items.indexOf(el));
        spreadProps(el, api.getItemProps({ value }));
        const trigger = el.querySelector('[data-part="item-trigger"]');
        if (trigger) spreadProps(trigger, api.getItemTriggerProps({ value }));`;
  if (!s.includes(anchor)) throw new Error('MISS: acc items anchor');
  const nw = `      items.forEach(el => {
        const value = el.dataset.value || String(items.indexOf(el));
        spreadProps(el, api.getItemProps({ value }));
        const trigger = el.querySelector('[data-part="item-trigger"]');
        if (trigger) {
          spreadProps(trigger, api.getItemTriggerProps({ value }));
          // zag connect 的 onClick 闭包快照 value 会与 connect 时机错位（实测 CLICK 事件 value=[] 导致永不展开），
          // 故点击改走 api.setValue（实测可靠），键盘 Enter/Space 走原生 button click 同样进此路径
          trigger.addEventListener('click', () => {
            const openNow = items.filter(it => it.dataset.state === 'open').map(it => it.dataset.value || String(items.indexOf(it)));
            const multiple = root.hasAttribute('data-multiple');
            let next;
            if (multiple) next = openNow.indexOf(value) >= 0 ? openNow.filter(v => v !== value) : openNow.concat(value);
            else next = openNow.indexOf(value) >= 0 ? [] : [value];
            api.setValue(next);
          });
        }`;
  s = s.replace(anchor, nw);
  write('src/kit.js', s);
}

/* 2) bindDrawers machine.start 兜底确认（fix2 已加；此处校验） */
{
  const s = read('src/kit.js');
  const i = s.indexOf('function bindDrawers');
  if (s.slice(i, i + 700).indexOf('machine.start()') < 0) throw new Error('bindDrawers still missing start');
}

/* 3) shell 无关；kit smoke upload 改 DataTransfer 注入 */
{
  let s = read('test/smoke.js');
  const old = `    const upNode = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '[data-demo-id="upload"] [data-m-upload] input[type="file"]' });
    await cdp.send('DOM.setFileInputFiles', { files: [packFile], nodeId: upNode.nodeId });`;
  if (!s.includes(old)) throw new Error('MISS: upload CDP anchor');
  const nw = `    await evalJS(\`(() => { const input = document.querySelector('[data-demo-id="upload"] [data-m-upload] input[type="file"]'); const dt = new DataTransfer(); dt.items.add(new File(['m7'], 'm7-kit-upload.pack', { type: 'application/octet-stream' })); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; })()\`);`;
  s = s.replace(old, nw);
  write('test/smoke.js', s);
}

console.log('M7 fix6 ok');
