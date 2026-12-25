// 生成 styles/tokens.css 的基线令牌（默认种子 / 深色 / tonalSpot）。
// 运行期 theme.js 会用同一套 MCU 角色重新写入 <html> 的内联变量。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mcuSrc = fs.readFileSync(path.join(root, 'vendor/mcu.iife.js'), 'utf8');
const ctx = { }; vm.createContext(ctx); vm.runInContext(mcuSrc, ctx);
const M = ctx.MCU;

export const DEFAULTS = { seed: '#6750A4', style: 'tonalSpot', dark: true, contrast: 0 };

const kebab = s => s.replace(/[A-Z]/g, m => '-' + m.toLowerCase());

export function roleList() {
  return Object.keys(M.MaterialDynamicColors).filter(k => {
    const v = M.MaterialDynamicColors[k];
    return v && typeof v.getArgb === 'function' && !/PaletteKeyColor$/.test(k);
  });
}

const SCHEMES = { tonalSpot: 'SchemeTonalSpot', vibrant: 'SchemeVibrant', expressive: 'SchemeExpressive', content: 'SchemeContent', neutral: 'SchemeNeutral', monochrome: 'SchemeMonochrome' };

export function schemeRoles({ seed, style, dark, contrast }) {
  const Scheme = M[SCHEMES[style] || 'SchemeTonalSpot'];
  const scheme = new Scheme(M.Hct.fromInt(M.argbFromHex(seed)), !!dark, contrast);
  const out = {};
  for (const key of roleList()) out[kebab(key)] = M.hexFromArgb(M.MaterialDynamicColors[key].getArgb(scheme));
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const roles = schemeRoles(DEFAULTS);
  const names = Object.keys(roles);
  const lines = [];
  lines.push('/* 自动生成：node scripts/gen-tokens.mjs（基线 = 种子 ' + DEFAULTS.seed + ' / 深色 / tonalSpot）');
  lines.push('   颜色字面量只允许出现在本文件；运行期由 theme.js 覆写为当前主题。 */');
  lines.push(':root {');
  lines.push('  color-scheme: dark;');
  for (const n of names) lines.push(`  --md-sys-color-${n}: ${roles[n]};`);
  lines.push('}');
  lines.push('');
  fs.writeFileSync(path.join(root, 'styles/tokens.css'), lines.join('\n'));
  console.log(`styles/tokens.css 已生成：${names.length} 个角色`);
}
