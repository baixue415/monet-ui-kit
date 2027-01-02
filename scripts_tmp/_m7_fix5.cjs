/* M7 修复五：accordion 受控循环 + errorSummary demo 补 form */
const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const write = (f, s) => fs.writeFileSync(f, s);
const must = (s, a, b, tag) => {
  if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90));
  return s.split(a).join(b);
};

/* 1) kit.js：accordion 受控循环（zag vanilla 正确姿势） */
{
  let s = read('src/kit.js');
  s = must(s, `    const machine = new VanillaMachine(accordion.machine, {
      id: root.id || uid('accordion'),
      multiple: root.hasAttribute('data-multiple'),
      defaultValue: [],   // 非受控：zag 的 value prop 是受控模式，宿主不更新会吞掉所有内部状态变更

    });`,
  `    const machine = new VanillaMachine(accordion.machine, {
      id: root.id || uid('accordion'),
      multiple: root.hasAttribute('data-multiple'),
      value: [],
      // zag bindable 受控模式：内部 set 会经 onValueChange 通知宿主，宿主回写 props 才生效
      // （vanilla 循环 = zag-react 的 setState 等价物；实测受控 value 不回写会吞掉全部状态变更）
      onValueChange(e) {
        machine.updateProps({ value: e.value });
      },
    });`, 'acc.loop');
  // 顺带把 combobox 也改成受控循环（其 machine 的 collection 是 props，updateProps 已用 ✓ 无需改）
  write('src/kit.js', s);
}

/* 2) gallery.js：errorSummary demo 补 #m6-form 包裹 */
{
  let s = read('src/gallery.js');
  s = must(s, `      <div class="m-error-summary" role="alert" data-m-error-summary="#m6-form">
        <h3 class="m-error-summary__title">提交前需要修正</h3>
        <ul class="m-error-summary__list"></ul>
      </div>
      <label class="m-field" data-invalid>
        <span class="m-field__label">端口</span>
        <span class="m-field__box"><input class="m-field__input" id="m6-sum-port" value="70000"></span>
        <span class="m-field__helper">端口必须在 1–65535 之间。</span>
      </label>`,
  `      <form id="m6-form" onsubmit="return false">
        <div class="m-error-summary" role="alert" data-m-error-summary="#m6-form">
          <h3 class="m-error-summary__title">提交前需要修正</h3>
          <ul class="m-error-summary__list"></ul>
        </div>
        <label class="m-field" data-invalid>
          <span class="m-field__label">端口</span>
          <span class="m-field__box"><input class="m-field__input" id="m6-sum-port" value="70000"></span>
          <span class="m-field__helper">端口必须在 1–65535 之间。</span>
        </label>
      </form>`, 'g.errsum.form');
  write('src/gallery.js', s);
}

/* 3) snippets.js：errorSummary 片段同步补 form */
{
  let s = read('src/snippets.js');
  s = must(s, `  errorSummary: \`<!-- 提交错误汇总：data-m-error-summary="#formId" → Kit 自动列出表单内全部 data-invalid 字段；点击项聚焦对应输入框 -->\n` +
    `      <div class="m-error-summary" role="alert" data-m-error-summary="#demo-form">\n` +
    `        <h3 class="m-error-summary__title">2 项需要修正</h3>\n` +
    `        <ul class="m-error-summary__list"></ul>\n` +
    `      </div>\n` +
    `      <label class="m-field" data-invalid>\n` +
    `        <span class="m-field__label">端口</span>\n` +
    `        <span class="m-field__box"><input class="m-field__input" id="sum-port" value="70000"></span>\n` +
    `        <span class="m-field__helper">端口必须在 1–65535 之间。</span>\n` +
    `      </label>\``,
  `  errorSummary: \`<!-- 提交错误汇总：summary 与字段必须包在同一个 <form> 里；data-m-error-summary="#formId" → Kit 自动列出全部 data-invalid 字段；点击项聚焦对应输入框 -->\n` +
    '<form id="demo-form">\n' +
    '  <div class="m-error-summary" role="alert" data-m-error-summary="#demo-form">\n' +
    '    <h3 class="m-error-summary__title">2 项需要修正</h3>\n' +
    '    <ul class="m-error-summary__list"></ul>\n' +
    '  </div>\n' +
    '  <label class="m-field" data-invalid>\n' +
    '    <span class="m-field__label">端口</span>\n' +
    '    <span class="m-field__box"><input class="m-field__input" id="sum-port" value="70000"></span>\n' +
    '    <span class="m-field__helper">端口必须在 1–65535 之间。</span>\n' +
    '  </label>\n' +
    '</form>\`,',
    'sn.errsum.form');
  write('src/snippets.js', s);
}

console.log('M7 fix5 ok');
