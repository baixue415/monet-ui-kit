const must = (s, a, b, tag) => { if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90)); return s.split(a).join(b); };
/* M7 修复四：kit.js 加 esc 助手 + accordion value 初值 */
const fs = require('fs');
let s = fs.readFileSync('src/kit.js', 'utf8').replace(/\r\n/g, '\n');
if (s.indexOf('const esc =') < 0) {
  const escLine = [
    "const esc = s => String(s).replace(/[&<>\\\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));",
    "",
  ].join('\n');
  s = must(s, "function ensureDelegation() {", escLine + "function ensureDelegation() {", 'esc');
  console.log('esc added');
} else console.log('esc exists');
s = must(s, "      multiple: root.hasAttribute('data-multiple'),",
  "      multiple: root.hasAttribute('data-multiple'),\n      value: [],", 'acc.value');
fs.writeFileSync('src/kit.js', s);
console.log('M7 fix4 ok');
