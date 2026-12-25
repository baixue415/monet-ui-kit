/* 构建 kit.bundle.js，并在构建期做两件事：
   1) 生成 styles/tokens.css 基线令牌；
   2) 扫描 styles/kit.css 与 styles/page.css 的颜色字面量，把数量注入页面里的「契约自检」。 */
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const NAMED = ['white', 'black', 'red', 'green', 'blue', 'yellow', 'orange', 'purple', 'pink', 'gray', 'grey',
  'silver', 'navy', 'teal', 'cyan', 'magenta', 'maroon', 'olive', 'lime', 'aqua', 'fuchsia', 'gold',
  'brown', 'indigo', 'violet', 'tomato', 'coral', 'salmon', 'beige', 'ivory', 'khaki', 'lavender', 'crimson'];
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const FN = /\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab|color)\(/gi;
const NAMED_RE = new RegExp('\\b(?:' + NAMED.join('|') + ')\\b', 'gi');

export function scanCssColors(rel) {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, '');
  const hits = [];
  const declRe = /([a-zA-Z-]+)\s*:\s*([^;{}]+);/g;
  let m;
  while ((m = declRe.exec(css))) {
    const prop = m[1];
    const value = m[2];
    if (prop.startsWith('--')) continue;
    for (const re of [HEX, FN, NAMED_RE]) {
      re.lastIndex = 0;
      const found = value.match(re);
      if (found) hits.push({ prop, value: value.trim().slice(0, 80), found });
    }
  }
  return hits;
}

const t0 = Date.now();
/* 给 index.html 的静态资源写 ?v=<package.version>：预览 WebView / 浏览器缓存不会继续用旧 CSS/JS */
{
  const pkg = JSON.parse(read('package.json'));
  let html = read('index.html');
  const before = html;
  for (const asset of ['styles/tokens.css', 'styles/kit.css', 'styles/page.css', 'kit.bundle.js']) {
    const esc = asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(new RegExp('("' + esc + ')(?:\\?v=[^"]*)?(")', 'g'), '$1?v=' + pkg.version + '$2');
  }
  if (html !== before) fs.writeFileSync(path.join(root, 'index.html'), html);
}
const tok = spawnSync(process.execPath, [path.join(root, 'scripts/gen-tokens.mjs')], { cwd: root, encoding: 'utf8' });
if (tok.status !== 0) {
  console.error(tok.stderr || tok.stdout);
  process.exit(1);
}
process.stdout.write(tok.stdout);

/* 令牌纪律扫描（只强制 kit.css）：字号不得出现原始 px、z-index 不得出现数字字面量、coarse 块必须存在 */
function scanTokenDiscipline(rel) {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, '');
  const rawFonts = [];
  const fontRe = /(?:font-size|font)\s*:\s*([^;{}]+)/g;
  let m;
  while ((m = fontRe.exec(css))) if (/\d(?:\.\d+)?px/.test(m[1])) rawFonts.push(m[0].trim().slice(0, 70));
  const rawZ = css.match(/z-index\s*:\s*-?\d|--z-index\s*:\s*-?\d/g) || [];
  const coarse = (css.match(/@media\s*\(\s*pointer:\s*coarse\s*\)/g) || []).length;
  return { rawFonts, rawZ, coarse };
}

const kitHits = scanCssColors('styles/kit.css');
const pageHits = scanCssColors('styles/page.css');
const discipline = scanTokenDiscipline('styles/kit.css');
const audit = {
  kitColorLiterals: kitHits.length,
  pageColorLiterals: pageHits.length,
  kitRawFontSizes: discipline.rawFonts.length,
  kitRawZIndex: discipline.rawZ.length,
  coarseRules: discipline.coarse,
};
if (kitHits.length || pageHits.length) {
  console.warn('颜色字面量扫描：');
  console.warn(JSON.stringify({ kit: kitHits, page: pageHits }, null, 2));
} else {
  console.log('颜色扫描：kit.css 0 处 · page.css 0 处');
}
console.log(`令牌扫描（kit.css）：原始字号 ${discipline.rawFonts.length} 处 · 数字 z-index ${discipline.rawZ.length} 处 · coarse 块 ${discipline.coarse} 个`);
if (discipline.rawFonts.length) console.warn('  原始字号：', discipline.rawFonts.slice(0, 6));
if (discipline.rawZ.length) console.warn('  数字 z-index：', discipline.rawZ.slice(0, 6));

await esbuild.build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  outfile: path.join(root, 'kit.bundle.js'),
  minify: !process.argv.includes('--dev'),
  legalComments: 'none',
  define: { __KIT_AUDIT__: JSON.stringify(audit) },
});

const size = fs.statSync(path.join(root, 'kit.bundle.js')).size;
console.log(`kit.bundle.js 已生成：${(size / 1024).toFixed(1)} KB（${Date.now() - t0} ms）`);

/* 纯净库入口：给新壳直接引用的 monet-kit.js（不含图鉴/审计） */
await esbuild.build({
  entryPoints: [path.join(root, 'src/lib.js')],
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  outfile: path.join(root, 'monet-kit.js'),
  minify: !process.argv.includes('--dev'),
  legalComments: 'none',
});
const libSize = fs.statSync(path.join(root, 'monet-kit.js')).size;
console.log(`monet-kit.js 已生成：${(libSize / 1024).toFixed(1)} KB`);
