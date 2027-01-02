/* M7 修复七：batch 委托局部化（防重复注册）+ upload 断言对齐 DataTransfer 文件名 */
const fs = require('fs');
const write = (f, s) => fs.writeFileSync(f, s);
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const must = (s, a, b, tag) => {
  if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90));
  return s.split(a).join(b);
};

/* 1) kit.js：bindBatch 的 document 委托 → 改到每个 batch 容器上（start 多次调用不会叠加） */
{
  let s = read('src/kit.js');
  s = must(s, `    new MutationObserver(recount).observe(list, { subtree: true, attributes: true, attributeFilter: ['data-status'], childList: true });
    recount();
  });
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-m-retry-failed]');
    if (!btn) return;
    const b = btn.closest('[data-m-batch]');
    const failed = Array.from((b && b.querySelectorAll('.m-batch__list li[data-status="failed"]')) || []).map(li => (li.querySelector('.m-batch__name') || {}).textContent || '');
    btn.dispatchEvent(new CustomEvent('m-retry-failed', { bubbles: true, detail: { failed } }));
  });
}`,
  `    new MutationObserver(recount).observe(list, { subtree: true, attributes: true, attributeFilter: ['data-status'], childList: true });
    b.addEventListener('click', e => {
      const btn = e.target.closest('[data-m-retry-failed]');
      if (!btn) return;
      const failed = Array.from(list.querySelectorAll('li[data-status="failed"]')).map(li => (li.querySelector('.m-batch__name') || {}).textContent || '');
      btn.dispatchEvent(new CustomEvent('m-retry-failed', { bubbles: true, detail: { failed } }));
    });
    recount();
  });
}`, 'batch.local');
  fs.writeFileSync('src/kit.js', s);
}

/* 2) smoke：upload 文件名断言对齐 DataTransfer 版 */
{
  let s = read('test/smoke.js');
  s = must(s, `up1.name === 'm7-kit-upload-' + process.pid + '.pack'`, `up1.name === 'm7-kit-upload.pack'`, 'sm.upname');
  fs.writeFileSync('test/smoke.js', s);
}

console.log('M7 fix7 ok');
