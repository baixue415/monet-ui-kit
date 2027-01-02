/* M7 修复二：drawer start + smoke focus/cD/tmpFiles */
const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const write = (f, s) => fs.writeFileSync(f, s);
const must = (s, a, b, tag) => {
  if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90));
  return s.split(a).join(b);
};

/* 1) bindDrawers 补 machine.start() */
{
  let s = read('src/kit.js');
  s = must(s, `function bindDrawers(scope) {
  (scope || document).querySelectorAll('[data-m-drawer]').forEach(root => {
    if (root.__kit) return;
    root.__kit = true;
    const machine = new VanillaMachine(dialog.machine, { id: root.id || uid('drawer') });
    let api;`,
  `function bindDrawers(scope) {
  (scope || document).querySelectorAll('[data-m-drawer]').forEach(root => {
    if (root.__kit) return;
    root.__kit = true;
    const machine = new VanillaMachine(dialog.machine, { id: root.id || uid('drawer') });
    machine.start();
    let api;`, 'drawer.start');
  write('src/kit.js', s);
}

/* 2) smoke：accordion 先 focus 再 click；cD/up2 对象包装；tmpFiles 声明 */
{
  let s = read('test/smoke.js');
  s = must(s, `const trig = [...root.querySelectorAll('[data-part="item-trigger"]')]; trig[1].click();`,
    `const trig = [...root.querySelectorAll('[data-part="item-trigger"]')]; trig[1].focus(); trig[1].click();`, 'sm.focus');
  s = must(s, `    const cD = await evalJS(\`(() => document.querySelectorAll('[data-demo-id="combobox"] .m-combobox__item').length)\`);`,
    `    const cD = await evalJS(\`(() => ({ n: document.querySelectorAll('[data-demo-id="combobox"] .m-combobox__item').length }))()\`);`, 'sm.cD');
  s = must(s, `    check('M7：清空输入 → 全部选项恢复', cD === 3, 'count=' + cD);`,
    `    check('M7：清空输入 → 全部选项恢复', cD.n === 3, 'count=' + cD.n);`, 'sm.cD2');
  s = must(s, `    const up2 = await evalJS(\`document.querySelectorAll('[data-demo-id="upload"] .m-upload__row').length\`);`,
    `    const up2 = await evalJS(\`(() => ({ n: document.querySelectorAll('[data-demo-id="upload"] .m-upload__row').length }))()\`);`, 'sm.up2');
  s = must(s, `    check('M7：upload 行移除生效', up2 === 0, 'rows=' + up2);`,
    `    check('M7：upload 行移除生效', up2.n === 0, 'rows=' + up2.n);`, 'sm.up22');
  // tmpFiles 声明（kit smoke 没有这个数组——在 M7 段内自带）
  if (s.indexOf('    const tmpFiles = [];') < 0) {
    s = must(s, `    console.log('\\n[M7] 组件六件');`,
      `    console.log('\\n[M7] 组件六件');\n    const tmpFiles = [];   // M7 段自用临时文件清单`, 'sm.tmpFiles');
  }
  write('test/smoke.js', s);
}

console.log('M7 fix2 ok');
